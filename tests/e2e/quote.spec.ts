import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// SPEC R5: trang Báo giá. /api/lead.php được giả lập (máy chủ e2e chỉ phục vụ file tĩnh).

async function mockApi(page: Page, body: object = { ok: true, ref: 'WX-2026-0007' }) {
  const posted: string[] = [];
  await page.route('**/api/lead.php', async (route) => {
    posted.push(route.request().postData() ?? '');
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(body),
    });
  });
  return posted;
}

/** Tiêu đề các bước đang hiện, theo thứ tự (số bước do CSS đánh). */
const visibleSteps = (page: Page) =>
  page
    .locator('form h2:visible')
    .evaluateAll((hs) => hs.map((h) => (h as HTMLElement).innerText.trim()));

async function fillContact(page: Page) {
  await page.getByLabel('Full name').fill('Tran Thi B');
  await page.getByLabel('Company').fill('B Trading');
  await page.getByLabel('Phone').fill('0903 456 218');
  await page.getByLabel('Work email').fill('b@btrading.vn');
  await page.getByLabel(/I agree that WingX Logistics stores/).check();
}

test.beforeEach(async ({ page }) => {
  await page.goto('/en/quote/');
  await page.waitForLoadState('networkidle');
  // Đợi trang sẵn sàng (form đã gắn JavaScript).
  await expect(page.locator('form')).toHaveAttribute('novalidate', '');
});

test('chưa chọn dịch vụ thì chỉ hiện phần chọn', async ({ page }) => {
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Tell us what you need. We reply by email.',
  );
  await expect(page.getByLabel('Full name')).toBeHidden();
  await expect(page.getByRole('button', { name: /Send/ })).toBeHidden();
});

test('kho: gửi được, hiện mã yêu cầu', async ({ page }) => {
  const posted = await mockApi(page);
  await page.getByLabel(/Warehouse only/).check();
  expect(await visibleSteps(page)).toEqual(['Space and cargo', 'Contact']);
  await expect(page.getByLabel(/Transport service/)).toHaveCount(0);
  await page.getByLabel('Area (m²)').fill('200');
  await page.getByLabel('Duration (months)').fill('6');
  await fillContact(page);
  // Mở form chưa tới 3 giây thì máy chủ từ chối; ở đây máy chủ giả nên không cần đợi.
  await page.getByRole('button', { name: 'Send request' }).click();
  await expect(page.getByText('REFERENCE WX-2026-0007')).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Thanks, Tran Thi B. We have your request.' }),
  ).toBeFocused();
  expect(posted[0]).toContain('name="wh_qty"\r\n\r\n200');
  expect(posted[0]).toMatch(/name="started_at"\r\n\r\n\d{13}/);
  // Ô không bắt buộc, mặc định trống (SPEC R10, mục 5).
  expect(posted[0]).toContain('name="found_via"\r\n\r\n\r\n');
});

test('ô "How did you find WingX?": không bắt buộc, đủ lựa chọn', async ({ page }) => {
  const posted = await mockApi(page);
  await page.getByLabel(/Warehouse only/).check();
  const found = page.getByLabel('How did you find WingX?');
  await expect(found).toBeVisible();
  await expect(found).not.toHaveAttribute('required', '');
  expect(await found.locator('option').allInnerTexts()).toEqual([
    'Choose',
    'Google search',
    'ChatGPT or another AI assistant',
    'LinkedIn',
    'Facebook',
    'Zalo',
    'Someone recommended us',
    'Other',
  ]);
  await page.getByLabel('Area (m²)').fill('200');
  await page.getByLabel('Duration (months)').fill('6');
  await fillContact(page);
  await found.selectOption('ChatGPT or another AI assistant');
  await page.getByRole('button', { name: 'Send request' }).click();
  await expect(page.getByText('REFERENCE WX-2026-0007')).toBeVisible();
  expect(posted[0]).toContain('name="found_via"\r\n\r\nChatGPT or another AI assistant');
});

test('vận tải: báo lỗi và đưa con trỏ tới ô sai đầu tiên', async ({ page }) => {
  await mockApi(page);
  await page.getByLabel(/Transport only/).check();
  await page.getByRole('button', { name: 'Send transport request' }).click();
  await expect(
    page.getByText('Some answers need a fix. They are marked in red above.'),
  ).toBeVisible();
  await expect(page.locator('#q-cargo-0')).toBeFocused();
  await expect(page.getByText('Pick at least one service.')).toBeVisible();

  await page.getByLabel(/^FCL/).check();
  await expect(page.getByText('FULL CONTAINER (FCL)', { exact: true })).toBeVisible();
  await page.locator('#q-fcl_to').selectOption('Ho Chi Minh City');
  await expect(page.getByText('From and To must be different cities.')).toBeVisible();
  await expect(page.getByLabel(/^Express/)).toBeDisabled();
});

test('all in one: thứ tự bước và lỗi từ máy chủ', async ({ page }) => {
  await mockApi(page, { ok: false, error: 'invalid', fields: ['phone'] });
  await page.getByLabel(/All in one/).check();
  expect(await visibleSteps(page)).toEqual([
    'Cargo',
    'Warehouse space',
    'Transport service',
    'Customs and port haulage',
    'Shipment details',
    'Contact',
  ]);
  await page.getByLabel('Dry food or F&B').check();
  await page.getByLabel('Area (m²)').fill('300');
  await page.getByLabel('Duration (months)').fill('12');
  await page.getByLabel(/^LTL/).check();
  await page.getByLabel(/Weight \(kg\) or volume/).fill('800 kg');
  await page.getByLabel('Describe your shipment').fill('Dry food, two trucks a week to Can Tho.');
  await fillContact(page);
  await page.getByRole('button', { name: 'Send warehouse and transport request' }).click();
  await expect(page.getByText('Use a Vietnamese mobile number, e.g. 0901 234 567.')).toBeVisible();
  await expect(page.getByLabel('Phone')).toBeFocused();
  const { violations } = await new AxeBuilder({ page }).analyze();
  const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
});

test('link từ trang kho chọn sẵn dịch vụ và kho', async ({ page }) => {
  await page.goto('/en/quote/?service=warehouse&warehouse=song-than-3');
  await expect(page.getByLabel(/Warehouse only/)).toBeChecked();
  await expect(page.getByLabel('Preferred warehouse')).toHaveValue('song-than-3');
});

test('tắt JavaScript: chọn dịch vụ vẫn hiện đúng phần', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/en/quote/');
  await page.getByLabel(/Transport only/).check();
  await expect(page.getByRole('heading', { name: 'Cargo', exact: true })).toBeVisible();
  await expect(page.getByLabel('Area (m²)')).toBeHidden();
  await page.getByLabel(/^FTL/).check();
  await expect(
    page.getByText('FULL TRUCKLOAD, FROM HO CHI MINH CITY', { exact: true }),
  ).toBeVisible();
  await expect(page.locator('form')).toHaveAttribute('action', '/api/lead.php');
  await context.close();
});

test('không có lỗi axe serious hoặc critical', async ({ page }) => {
  const { violations } = await new AxeBuilder({ page }).analyze();
  const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
});

// SPEC R8 Đợt 4, mục 7 và 10.
test('ô chọn kho: không có mã nội bộ, ghi tên kho và khu vực ngắn', async ({ page }) => {
  await page.getByLabel(/Warehouse only/).check();
  const options = await page
    .locator('#q-wh_warehouse option')
    .evaluateAll((os) => os.map((o) => o.textContent ?? ''));
  // SPEC R18 mục 17: tên đầy đủ "<địa danh> Warehouse".
  expect(options).toContain('Song Than 3 Warehouse (Di An)');
  for (const o of options) expect(o).not.toMatch(/^(AS|DG|HP|ST1|ST3|LD) /);
});

test('báo lỗi: các ô cùng hàng vẫn thẳng nhau', async ({ page, isMobile }) => {
  test.skip(isMobile, 'mobile một cột, mỗi ô một hàng');
  await page.getByLabel(/Warehouse only/).check();
  await page.getByRole('button', { name: 'Send request' }).click();
  await expect(page.locator('#q-wh_qty')).toHaveAttribute('aria-invalid', 'true');
  const top = async (sel: string) => (await page.locator(sel).boundingBox())?.y ?? -1;
  expect(await top('#q-wh_unit')).toBe(await top('#q-wh_qty'));
});
