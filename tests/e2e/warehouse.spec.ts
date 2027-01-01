import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// SPEC R3: trang Kho. Dữ liệu từ tests/fixtures/home.json (WINGX_FIXTURE=home).

test.beforeEach(async ({ page }) => {
  // Diện tích trống trong fixture kiểm tra 18/12/2026: cố định giờ để số còn hiện.
  await page.clock.setFixedTime(new Date('2026-12-20T09:00:00+07:00'));
  await page.goto('/en/warehouse/');
  await page.waitForLoadState('networkidle');
});

test('đủ khối, số liệu lấy từ dữ liệu kho, không có chữ giữ chỗ', async ({ page }) => {
  const text = await page.locator('body').innerText();
  expect(text).not.toMatch(/\[[A-Z ]+\]|\{\{/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Warehouses for rent in Ho Chi Minh City and Dong Nai, sized to what you store',
  );
  await expect(
    page.getByText('6 warehouses for rent in Ho Chi Minh City and Dong Nai, sized to your needs.'),
  ).toBeVisible();
  await expect(page.getByText('Storage in 1 of 6 warehouses')).toBeVisible();
  await expect(page.getByRole('region', { name: 'All warehouses' }).locator('article')).toHaveCount(
    6,
  );
  await expect(page.getByRole('link', { name: 'Long Duc Warehouse' })).toHaveAttribute(
    'href',
    '/en/warehouse/long-duc/',
  );
});

test('không có lỗi axe serious hoặc critical', async ({ page }) => {
  const { violations } = await new AxeBuilder({ page }).analyze();
  const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
});
