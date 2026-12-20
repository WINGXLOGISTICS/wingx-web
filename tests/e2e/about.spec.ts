import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// SPEC R4: About us. Dữ liệu từ tests/fixtures/home.json (WINGX_FIXTURE=home).

test.beforeEach(async ({ page }) => {
  await page.goto('/en/about/');
  await page.waitForLoadState('networkidle');
});

test('đủ khối, số kho và số liệu lấy từ Sanity', async ({ page }) => {
  expect(await page.locator('body').innerText()).not.toMatch(/\[[A-Z ]+\]|\{\{/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Every SME sees the price');
  await expect(page.getByText('partner warehouses (sample data)')).toBeVisible();
  await expect(page.getByText('6 sites we picked and work in every day.')).toBeVisible();
  for (const h of [
    'Strategic partners, one service run end to end.',
    'We commit to what we do best.',
    'Talk to us directly.',
  ]) {
    await expect(page.getByRole('heading', { name: h })).toBeVisible();
  }
  await expect(page.getByRole('heading', { level: 3 })).toHaveCount(8);
});

test('tối đa 1 Ghost X, không hứa thời gian phản hồi', async ({ page }) => {
  // Chân trang có Ghost X riêng, ở màn hình khác; trong nội dung trang chỉ được 1.
  expect(await page.locator('main [class*="ghost"]').count()).toBeLessThanOrEqual(1);
  expect(await page.locator('body').innerText()).not.toMatch(/within \d|\d+ ?h(ours?)?\b/i);
});

test('không có lỗi axe serious hoặc critical', async ({ page }) => {
  const { violations } = await new AxeBuilder({ page }).analyze();
  const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
});

// SPEC R8 Đợt 4, mục 8: chưa có người thật thì không hứa gặp "the team behind".
test('không hứa gặp người khi chưa có người', async ({ page }) => {
  await expect(page.locator('main')).not.toContainText(/team behind/i);
});
