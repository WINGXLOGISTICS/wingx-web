import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// SPEC R3: trang Kho. Dữ liệu từ tests/fixtures/home.json (WINGX_FIXTURE=home).

test.beforeEach(async ({ page }) => {
  // Diện tích trống trong fixture kiểm tra 18/12/2026: cố định giờ để số còn hiện.
  await page.clock.setFixedTime(new Date('2026-12-20T09:00:00+07:00'));
  await page.goto('/warehouse/');
  await page.waitForLoadState('networkidle');
});

test('đủ khối, số liệu lấy từ dữ liệu kho, không có chữ giữ chỗ', async ({ page }) => {
  const text = await page.locator('body').innerText();
  expect(text).not.toMatch(/\[[A-Z ]+\]|\{\{/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Space for your goods, sized to what you store.',
  );
  await expect(
    page.getByText('6 warehouses, each with about 1,000 m² free (checked 18 Dec 2026)'),
  ).toBeVisible();
  await expect(page.getByText('Storage in 1 of 6 warehouses')).toBeVisible();
  await expect(page.getByRole('region', { name: 'All warehouses' }).locator('article')).toHaveCount(
    6,
  );
  await expect(page.getByRole('link', { name: 'View warehouse Long Duc' })).toHaveAttribute(
    'href',
    '/warehouse/long-duc/',
  );
});

test('"What do you store?" lọc kho theo loại hàng', async ({ page }) => {
  const count = page.getByText(/WAREHOUSES? FITS?$/);
  await expect(count).toHaveText('5 WAREHOUSES FIT');

  await page.getByRole('button', { name: 'Chemicals' }).click();
  await expect(page.getByRole('button', { name: 'Chemicals' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(count).toHaveText('1 WAREHOUSE FITS');
  await expect(page.getByRole('link', { name: /Dangerous goods/ }).first()).toHaveAttribute(
    'href',
    '/warehouse/dangerous-goods/',
  );

  await page.getByRole('button', { name: 'Bonded or cross-border' }).click();
  await expect(count).toHaveText('1 WAREHOUSE FITS');
  await expect(page.getByRole('link', { name: /Long Duc\s+Dong Nai/ })).toBeVisible();
});

test('không có lỗi axe serious hoặc critical', async ({ page }) => {
  const { violations } = await new AxeBuilder({ page }).analyze();
  const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
});
