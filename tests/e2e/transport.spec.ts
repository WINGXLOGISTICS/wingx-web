import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// SPEC R4: Transport & Express. Dữ liệu từ tests/fixtures/home.json (WINGX_FIXTURE=home).

test.beforeEach(async ({ page }) => {
  await page.goto('/en/transport/');
  await page.waitForLoadState('networkidle');
});

test('đủ khối, số liệu từ Sanity, không có chữ giữ chỗ', async ({ page }) => {
  expect(await page.locator('body').innerText()).not.toMatch(/\[[A-Z ]+\]|\{\{/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'Freight transport from Ho Chi Minh City',
  );
  await expect(page.getByText('largest truck (sample data)')).toBeVisible();
  for (const h of [
    'Pick a service to see the details',
    'From request to delivery in 4 steps.',
    'Clear rules on cargo, so there are no surprises at pickup.',
    'Delivering goods next week?',
  ]) {
    await expect(page.getByRole('heading', { name: h })).toBeVisible();
  }
});

// Tab chỉ ở màn rộng; điện thoại là dạng xổ xuống (service-accordion.spec.ts, SPEC R18 mục 27).
test('chọn dịch vụ bằng chuột và bàn phím', async ({ page, isMobile }) => {
  test.skip(isMobile, 'điện thoại dùng dạng xổ xuống');
  const tabs = page.getByRole('tab');
  await expect(tabs).toHaveCount(6);
  const panel = page.getByRole('tabpanel').filter({ visible: true });
  await expect(panel).toHaveCount(1);
  await expect(panel).toContainText('Get a full container quote');

  await page.getByRole('tab', { name: /Less than container \(LCL\)/ }).click();
  await expect(panel).toContainText('Per m³ (CBM)');
  await expect(panel).not.toContainText('Coverage');

  await page.keyboard.press('End');
  await expect(page.getByRole('tab', { name: /Express/ })).toBeFocused();
  await expect(panel).toContainText('Join the waiting list');
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('tab', { name: /Full container/ })).toHaveAttribute(
    'aria-selected',
    'true',
  );
});

test('không có JavaScript vẫn đọc được đủ 6 dịch vụ', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/en/transport/');
  await expect(page.getByRole('tabpanel').filter({ visible: true })).toHaveCount(6);
  await context.close();
});

test('không có lỗi axe serious hoặc critical', async ({ page }) => {
  const { violations } = await new AxeBuilder({ page }).analyze();
  const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
});

// SPEC R8 Đợt 4, mục 6: thẻ tóm tắt 4 kiểu vận chuyển bên phải phần đầu trang.
test('đầu trang có thẻ tóm tắt FCL, LCL, FTL, LTL với icon handoff, nền thường', async ({
  page,
  isMobile,
}) => {
  const card = page.getByRole('complementary', { name: 'Transport at a glance' });
  await expect(card).toBeVisible();
  const rows = card.getByRole('listitem');
  await expect(rows).toHaveCount(4);
  await expect(rows.nth(0)).toContainText('FCL');
  await expect(rows.nth(0)).toContainText('A whole 20ft or 40ft container for your goods.');
  for (const code of ['LCL', 'FTL', 'LTL']) await expect(card).toContainText(code);
  await expect(card).not.toContainText('EXPRESS');
  const icons = await card
    .locator('img')
    .evaluateAll((imgs) => imgs.map((i) => i.getAttribute('src')));
  expect(icons).toHaveLength(4);
  for (const src of icons) expect(src).toMatch(/^\/icons\/wingx-[a-z0-9-]+-light\.svg$/);
  await expect(card).toHaveCSS('backdrop-filter', 'none');
  if (!isMobile) {
    const h1 = await page.getByRole('heading', { level: 1 }).boundingBox();
    const box = await card.boundingBox();
    expect(box!.x).toBeGreaterThan(h1!.x + h1!.width - 1);
  }
});
