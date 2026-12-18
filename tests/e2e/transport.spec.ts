import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// SPEC R4: Transport & Express. Dữ liệu từ tests/fixtures/home.json (WINGX_FIXTURE=home).

test.beforeEach(async ({ page }) => {
  await page.goto('/transport/');
  await page.waitForLoadState('networkidle');
});

test('đủ khối, số liệu từ Sanity, không có chữ giữ chỗ', async ({ page }) => {
  expect(await page.locator('body').innerText()).not.toMatch(/\[[A-Z ]+\]|\{\{/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Priced before you book.');
  await expect(page.getByText('largest truck (sample data)')).toBeVisible();
  for (const h of [
    'Pick a service to see the details',
    'From request to delivery in 4 steps.',
    'Clear rules on cargo, so there are no surprises at pickup.',
    'Moving goods next week?',
  ]) {
    await expect(page.getByRole('heading', { name: h })).toBeVisible();
  }
});

test('chọn dịch vụ bằng chuột và bàn phím', async ({ page }) => {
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
  await page.goto('/transport/');
  await expect(page.getByRole('tabpanel').filter({ visible: true })).toHaveCount(6);
  await context.close();
});

test('không có lỗi axe serious hoặc critical', async ({ page }) => {
  const { violations } = await new AxeBuilder({ page }).analyze();
  const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
});
