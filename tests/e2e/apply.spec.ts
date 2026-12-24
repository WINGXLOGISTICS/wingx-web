import AxeBuilder from '@axe-core/playwright';
import { expect, test as base, type Page } from '@playwright/test';
import { holdScripts } from './hold-scripts';

// SPEC R15 mục 4, 5: form ứng tuyển trong popup trên trang vị trí (địa chỉ có #apply mở sẵn popup). /api/apply.php được giả lập (máy chủ e2e chỉ có file tĩnh).

const JOB = '/en/careers/marketing-intern/#apply';

/** openForm: mở trang và chờ popup trước mỗi test; tắt ở test mạng chậm và test không có JavaScript. */
const test = base.extend<{ openForm: boolean }>({ openForm: [true, { option: true }] });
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

/** Giờ mở trang gửi kèm hồ sơ: máy chủ dựa vào đây để chặn bot gửi trong 3 giây đầu. */
const startedAt = (body = '') => Number(/name="started_at"\r\n\r\n(\d{13})\r\n/.exec(body)?.[1]);

const dialog = (page: Page) => page.getByRole('dialog', { name: 'Apply for Marketing Intern' });
/** Popup đã mở (JavaScript đã chạy). Không có JavaScript thì form cũng là <dialog> nhưng không phải :modal. */
const popup = (page: Page) => page.locator('dialog#apply:modal');

const axe = async (page: Page) => {
  const { violations } = await new AxeBuilder({ page }).analyze();
  const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
};

test.beforeEach(async ({ page, openForm }) => {
  if (!openForm) return;
  // Form chặn gửi quá nhanh (dưới 3 giây) ở máy chủ; ở đây máy chủ là giả nên không cần chờ.
  await page.goto(JOB);
  // Chờ popup mở rồi mới điền; điền trước khi JavaScript chạy có test riêng ở cuối file.
  await expect(popup(page)).toBeVisible();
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
  // Chọn CV làm form vẽ lại; giờ mở trang không được mất theo.
  expect(startedAt(posted[0])).toBeGreaterThan(0);
  await axe(page);
});

test('gửi quá nhanh: nhắc đợi vài giây, chữ đã điền còn nguyên', async ({ page }) => {
  await mockApi(page, { ok: false, error: 'too_fast' });
  await fill(page);
  await page.getByRole('button', { name: 'Send application' }).click();
  await expect(
    page.getByText('That was quick. Wait a few seconds, then send again.'),
  ).toBeVisible();
  await expect(page.getByText('If something goes wrong')).toHaveCount(0);
  await expect(page.getByLabel('Full name')).toHaveValue('Nguyen Minh Anh');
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
  test('địa chỉ có #apply mở sẵn popup', async ({ page }) => {
    await expect(dialog(page)).toBeVisible();
    await expect(dialog(page).getByLabel('Full name')).toBeVisible();
    await expect(dialog(page).getByRole('button', { name: 'Close' })).toBeFocused();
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

// Mạng chậm: ứng viên điền ngay trên form trong HTML, trước khi JavaScript chạy.
test.describe('mã trang tải chậm', () => {
  test.use({ openForm: false });

  test('chữ, lựa chọn và CV đã điền còn nguyên khi popup mở, gửi được', async ({ page }) => {
    const posted = await mockApi(page);
    const release = await holdScripts(page);
    await page.goto(JOB, { waitUntil: 'commit' });
    await fill(page);
    await page.getByLabel(/Why are you a good fit/).fill('I like logistics');
    await expect(popup(page)).toHaveCount(0);
    const released = Date.now();
    release();

    await expect(popup(page)).toBeVisible();
    const form = popup(page);
    await expect(form.getByLabel('Full name')).toHaveValue('Nguyen Minh Anh');
    await expect(form.getByLabel('Phone', { exact: true })).toHaveValue('0901 234 567');
    await expect(form.getByLabel('Email', { exact: true })).toHaveValue('minhanh@example.com');
    await expect(form.getByLabel(/Why are you a good fit/)).toHaveValue('I like logistics');
    await expect(form.getByLabel('Where did you hear about this role?')).toHaveValue('LinkedIn');
    await expect(form.getByLabel(/I agree that WingX Logistics may keep/)).toBeChecked();
    await expect(form.locator('label[for="apply-cv"]')).toContainText('cv.pdf');

    await form.getByRole('button', { name: 'Send application' }).click();
    await expect(page.getByRole('heading', { name: 'We have your application' })).toBeFocused();
    expect(posted[0]).toContain('Nguyen Minh Anh');
    expect(posted[0]).toContain('filename="cv.pdf"');
    expect(posted[0]).toContain('%PDF-1.7');
    // Tính từ lúc mở trang, không phải lúc JavaScript chạy: điền xong rồi gửi ngay không bị coi là bot.
    expect(startedAt(posted[0])).toBeGreaterThan(0);
    expect(startedAt(posted[0])).toBeLessThan(released);
  });

  test('đang gõ dở: popup mở ra, con trỏ vẫn ở ô đó, gõ tiếp được', async ({ page }) => {
    const release = await holdScripts(page);
    // Không có #apply: ứng viên tự cuộn xuống form cuối trang.
    await page.goto('/en/careers/marketing-intern/', { waitUntil: 'commit' });
    const name = page.getByLabel('Full name');
    await name.click();
    await page.keyboard.type('Nguyen ');
    release();
    await expect(popup(page)).toBeVisible();
    await expect(name).toBeFocused();
    await page.keyboard.type('Minh Anh');
    await expect(name).toHaveValue('Nguyen Minh Anh');
  });
});

test.describe('không có JavaScript', () => {
  test.use({ openForm: false, javaScriptEnabled: false });

  test('form nằm cuối trang, gửi thẳng tới /api/apply.php', async ({ page }) => {
    await page.goto('/en/careers/marketing-intern/');
    const form = page.locator('#apply form');
    await expect(form).toBeVisible();
    await expect(form).toHaveAttribute('action', '/api/apply.php');
    await expect(form).toHaveAttribute('method', 'post');
    await expect(form).toHaveAttribute('enctype', 'multipart/form-data');
    await expect(page.locator('#apply').getByRole('button', { name: 'Close' })).toHaveCount(0);
    // Nằm trong luồng trang, dưới phần mô tả vị trí, không đè lên nội dung.
    const top = (await page.locator('#apply').boundingBox())!.y;
    const facts = (await page.getByRole('complementary', { name: 'Role details' }).boundingBox())!;
    expect(top).toBeGreaterThanOrEqual(facts.y + facts.height);
  });
});
