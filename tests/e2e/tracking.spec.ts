import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// SPEC R4 + R8 Đợt 1 mục 4 + R18 mục 23: tra cứu theo số vận đơn sắp ra mắt. Mã đúng định dạng:
// báo chưa mở, mời email; mã sai: nhắc kiểm tra. Không gửi mã đi đâu.

test.beforeEach(async ({ page }) => {
  await page.goto('/en/tracking/');
  await page.waitForLoadState('networkidle');
});

test('mã đúng định dạng: chưa mở, nút email có sẵn mã; mã sai: nhắc kiểm tra', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (r) => requests.push(r.url()));
  const alert = page.getByRole('alert').filter({ hasText: /./ }).first();
  const input = page.getByLabel('Bill or container number');
  const trackBtn = page.getByRole('button', { name: 'Track' });

  await input.fill('WX-2026-0001');
  await trackBtn.click();
  await expect(alert).toContainText('Online tracking by bill number is coming soon.');
  await expect(page.getByRole('link', { name: 'Email about WX-2026-0001' })).toHaveAttribute(
    'href',
    /^mailto:[^?]+\?subject=Where%20is%20my%20shipment%20WX-2026-0001%3F$/,
  );

  await input.fill('msku1234567');
  await trackBtn.click();
  await expect(page.getByRole('link', { name: 'Email about MSKU1234567' })).toBeVisible();

  await input.fill('WX/2026/0001');
  await trackBtn.click();
  await expect(alert).toHaveText(
    'This does not look like a bill or container number. Check it against your confirmation email.',
  );
  expect(requests.filter((u) => /WX-|MSKU/i.test(u))).toEqual([]);
});

// Rà sau phát hành R18 (mục 23): câu báo lỗi gắn với ô nhập (aria-invalid, aria-describedby).
test('mã sai: ô nhập báo aria-invalid và trỏ tới câu báo lỗi; sửa đúng thì bỏ', async ({
  page,
}) => {
  const input = page.getByLabel('Bill or container number');
  await expect(input).not.toHaveAttribute('aria-invalid', 'true');
  await input.fill('AB12');
  await page.getByRole('button', { name: 'Track' }).click();
  await expect(input).toHaveAttribute('aria-invalid', 'true');
  await expect(input).toHaveAccessibleDescription(
    /This does not look like a bill or container number\./,
  );
  // Gợi ý định dạng vẫn nằm trong phần mô tả.
  await expect(input).toHaveAccessibleDescription(/6–20 letters, digits or hyphens/);

  await input.fill('WX-2026-0142');
  await page.getByRole('button', { name: 'Track' }).click();
  await expect(input).not.toHaveAttribute('aria-invalid', 'true');
  await expect(input).not.toHaveAccessibleDescription(/does not look like/);
});

test('bản Việt: mã sai thì ô nhập báo lỗi cho trình đọc màn hình', async ({ page }) => {
  await page.goto('/tra-cuu/');
  await page.waitForLoadState('networkidle');
  const input = page.locator('input[name="code"]');
  await input.fill('AB12');
  await input.press('Enter');
  await expect(input).toHaveAttribute('aria-invalid', 'true');
  const alert = await page.getByRole('alert').filter({ hasText: /./ }).first().innerText();
  await expect(input).toHaveAccessibleDescription(new RegExp(alert.trim().slice(0, 20)));
});

test('không còn hứa xem hành trình trực tuyến', async ({ page }) => {
  const text = await page.locator('main').innerText();
  expect(text).toContain('Online tracking by bill number is coming soon.');
  expect(text).not.toMatch(/see where your goods are|What will tracking show me|8 digits/);
});

test('đổi loại booking thì đổi nhãn và gợi ý', async ({ page }) => {
  await page.getByLabel('Booking type').selectOption('warehouse');
  await expect(page.getByLabel('Bill number', { exact: true })).toBeVisible();
  await expect(
    page.getByText(
      'Bill numbers have 6–20 letters, digits or hyphens, like WX-2026-0142. They are on your confirmation email.',
    ),
  ).toBeVisible();
});

test('câu hỏi mở được, thẻ cuối trang dẫn đúng chỗ, không có chữ giữ chỗ', async ({ page }) => {
  await page.getByText('How do I find out where my goods are?').click();
  await expect(page.getByText(/with your bill number. Your coordinator replies/)).toBeVisible();
  await expect(page.getByRole('link', { name: 'Contact us' })).toHaveAttribute(
    'href',
    '/en/quote/',
  );
  await expect(page.locator('main').getByRole('link', { name: 'Get a quote' })).toHaveAttribute(
    'href',
    '/en/quote/',
  );
  expect(await page.locator('body').innerText()).not.toMatch(/\[[A-Za-z0-9 ]+\]|\{\{/);
});

test('không có lỗi axe serious hoặc critical', async ({ page }) => {
  const { violations } = await new AxeBuilder({ page }).analyze();
  const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
});

// SPEC R8 Đợt 3, mục 6 và R18 mục 7: thẻ giá không hứa bảng giá, không mở máy tính giá.
test('thẻ "Prices and quotes" dẫn tới báo giá', async ({ page }) => {
  await page.goto('/en/tracking/');
  await expect(page.getByText('Warehouse rates for all')).toHaveCount(0);
  await expect(
    page.getByText('Tell us what you need and we send a quote with every fee written out.'),
  ).toBeVisible();
  await expect(page.getByRole('link', { name: 'Estimate a price' })).toHaveCount(0);
});
