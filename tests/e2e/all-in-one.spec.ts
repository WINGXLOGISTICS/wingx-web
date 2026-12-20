import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// SPEC R4: All in one. Dữ liệu từ tests/fixtures/home.json (WINGX_FIXTURE=home).

test.beforeEach(async ({ page }) => {
  await page.goto('/en/all-in-one/');
  await page.waitForLoadState('networkidle');
});

test('đủ khối, không có giá hay chữ giữ chỗ', async ({ page }) => {
  const text = await page.locator('body').innerText();
  expect(text).not.toMatch(/\[[A-Z ]+\]|\{\{|₫|VND|WX-INV/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('All services – One invoice');
  for (const h of [
    'Store close to where you sell.',
    'Deliver it with the same team.',
    'Pick how much you want us to handle.',
  ]) {
    await expect(page.getByRole('heading', { name: h })).toBeVisible();
  }
});

test('6 thẻ kho dẫn tới trang chi tiết, gói nói đúng số kho', async ({ page }) => {
  const cards = page
    .locator('a[href^="/en/warehouse/"][href$="/"]')
    .filter({ has: page.locator('b') });
  await expect(cards).toHaveCount(6);
  await cards.first().click();
  await expect(page).toHaveURL(/\/en\/warehouse\/[a-z0-9-]+\/$/);
  await page.goBack();
  await expect(page.getByText('Storage in 1 of 6 warehouses')).toBeVisible();
});

test('khối chọn dịch vụ dùng chữ nút của trang All in one', async ({ page, isMobile }) => {
  test.skip(isMobile, 'điện thoại dùng dạng xổ xuống (service-accordion.spec.ts)');
  const panel = page.getByRole('tabpanel').filter({ visible: true });
  await expect(panel.getByRole('link', { name: 'Get a quote' })).toBeVisible();
  await page.getByRole('tab', { name: /Last mile/ }).click();
  await expect(panel.getByRole('link', { name: 'Tell me when it opens' })).toBeVisible();
});

test('không có lỗi axe serious hoặc critical', async ({ page }) => {
  const { violations } = await new AxeBuilder({ page }).analyze();
  const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
});
