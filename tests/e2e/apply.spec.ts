import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// SPEC R15 mục 4, 5: form ứng tuyển trong popup trên trang vị trí (địa chỉ có #apply mở sẵn popup). /api/apply.php được giả lập (máy chủ e2e chỉ có file tĩnh).

const JOB = '/en/careers/marketing-intern/#apply';
const pdf = (size = 2048) => {
  const b = Buffer.alloc(size, 0x20);
  b.write('%PDF-1.7\n');
  return { name: 'cv.pdf', mimeType: 'application/pdf', buffer: b };
};

async function mockApi(page: Page, body: object = { ok: true, ref: 'UV-2612-0418' }) {
  const posted: string[] = [];
  await page.route('**/api/apply.php', async (route) => {
    posted.push(route.request().postDataBuffer()?.toString('latin1') ?? '');
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(body),
    });
  });
  return posted;
}

async function fill(page: Page, file = pdf()) {
  await page.getByLabel('Full name').fill('Nguyen Minh Anh');
  await page.getByLabel('Phone', { exact: true }).fill('0901 234 567');
  await page.getByLabel('Email', { exact: true }).fill('minhanh@example.com');
  await page.locator('input[name="cv"]').setInputFiles(file);
  await page.getByLabel('Where did you hear about this role?').selectOption('LinkedIn');
  await page.getByLabel(/I agree that WingX Logistics may keep/).check();
}

const axe = async (page: Page) => {
  const { violations } = await new AxeBuilder({ page }).analyze();
  const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
};

test.beforeEach(async ({ page }) => {
  // Form chặn gửi quá nhanh (dưới 3 giây) ở máy chủ; ở đây máy chủ là giả nên không cần chờ.
  await page.goto(JOB);
});

test('gửi hồ sơ: hiện mã, nhắc xem spam, gửi kèm vị trí và CV', async ({ page }) => {
  const posted = await mockApi(page);
  await fill(page);
  await page.getByRole('button', { name: 'Send application' }).click();
  await expect(page.getByRole('heading', { name: 'We have your application' })).toBeFocused();
  await expect(page.getByText('UV-2612-0418')).toBeVisible();
  await expect(page.getByText(/on its way to minhanh@example\.com\. .*spam folder/)).toBeVisible();
  expect(posted[0]).toContain('name="job"\r\n\r\nmarketing-intern');
  expect(posted[0]).toContain('filename="cv.pdf"');
  expect(posted[0]).toContain('%PDF-1.7');
  await axe(page);
});

test('thiếu ô: báo lỗi từng ô, focus ô đầu, không gửi', async ({ page }) => {
  const posted = await mockApi(page);
  await page.getByRole('button', { name: 'Send application' }).click();
  await expect(page.getByText('Please check the highlighted fields.')).toBeVisible();
  await expect(page.getByLabel('Full name')).toBeFocused();
  await expect(page.getByText('Attach your CV as a PDF.')).toBeVisible();
  await expect(page.getByText('Tick the box so we can keep your application.')).toBeVisible();
  expect(posted).toEqual([]);
  await axe(page);
});

test('file đổi đuôi .pdf nhưng không phải PDF bị từ chối', async ({ page }) => {
  const posted = await mockApi(page);
  await fill(page, {
    name: 'cv.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from('PK\u0003\u0004zip'),
  });
  await page.getByRole('button', { name: 'Send application' }).click();
  await expect(page.getByText('Your CV must be a PDF file.')).toBeVisible();
  expect(posted).toEqual([]);
});

test('CV trên 5 MB bị từ chối', async ({ page }) => {
  const posted = await mockApi(page);
  await fill(page, pdf(5 * 1024 * 1024 + 1));
  await page.getByRole('button', { name: 'Send application' }).click();
  await expect(page.getByText(/larger than 5 MB/)).toBeVisible();
  expect(posted).toEqual([]);
});

test('máy chủ lỗi: hiện khung lỗi kèm email info@', async ({ page }) => {
  await mockApi(page, { ok: false, error: 'server' });
  await fill(page);
  await page.getByRole('button', { name: 'Send application' }).click();
  const box = page.getByRole('alert').filter({ hasText: 'If something goes wrong' });
  await expect(box).toContainText('Please try again, or email your CV to info@wingx-logistics.vn');
});

test('trang /careers/sent/ đọc mã trên địa chỉ, bỏ mã lạ', async ({ page }) => {
  await page.goto('/en/careers/sent/?id=UV-2612-0418');
  await expect(page.getByRole('heading', { name: 'We have your application' })).toBeVisible();
  await expect(page.getByText('UV-2612-0418')).toBeVisible();
  await page.goto('/en/careers/sent/?id=%3Cb%3Ex');
  await expect(page.getByText('Application ID')).toHaveCount(0);
  await axe(page);
});

test('trang /careers/error/ mời thử lại hoặc gửi CV qua info@', async ({ page }) => {
  await page.goto('/en/careers/error/');
  await expect(page.getByRole('heading', { name: 'If something goes wrong' })).toBeVisible();
  await expect(
    page.locator('#main').getByRole('link', { name: 'info@wingx-logistics.vn' }),
  ).toBeVisible();
  await axe(page);
});

test.describe('popup', () => {
  const dialog = (page: Page) => page.getByRole('dialog', { name: 'Apply for Marketing Intern' });

  test('địa chỉ có #apply mở sẵn popup', async ({ page }) => {
    await expect(dialog(page)).toBeVisible();
    await expect(dialog(page).getByLabel('Full name')).toBeVisible();
  });

  test('form ẩn tới khi bấm Apply; Close, Esc và bấm ra ngoài đều đóng', async ({
    page,
    isMobile,
  }) => {
    await page.goto('/en/careers/marketing-intern/');
    await expect(dialog(page)).toBeHidden();
    const open = page.getByRole('link', { name: 'Apply for this role' });
    await open.click();
    await expect(dialog(page)).toBeVisible();
    await expect(dialog(page).getByLabel('Full name')).toBeVisible();
    await dialog(page).getByRole('button', { name: 'Close' }).click();
    await expect(dialog(page)).toBeHidden();
    await expect(open).toBeFocused();
    await open.click();
    await page.keyboard.press('Escape');
    await expect(dialog(page)).toBeHidden();
    // Mobile: popup chiếm cả màn hình, không có nền để bấm ra ngoài.
    if (isMobile) return;
    await open.click();
    await page.mouse.click(3, 3);
    await expect(dialog(page)).toBeHidden();
  });
});
