import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// SPEC R8 Đợt 4, mục 2: trang 404 theo giao diện web.
test('đường dẫn sai: trang 404 có tiêu đề, 3 nút, đầu và chân trang', async ({ page }) => {
  const res = await page.goto('/khong-co-trang-nay/');
  expect(res?.status()).toBe(404);
  await expect(page).toHaveTitle('Page not found | WingX Logistics');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText("We can't find that page.");
  const main = page.locator('main');
  await expect(main.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
  await expect(main.getByRole('link', { name: 'View warehouses' })).toHaveAttribute(
    'href',
    '/warehouse/',
  );
  await expect(main.getByRole('link', { name: 'Get a quote' })).toHaveAttribute('href', '/quote/');
  await expect(page.locator('header')).toBeVisible();
  await expect(page.locator('footer')).toBeVisible();
  await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute('content', /noindex/);
});

test('trang 404: không có lỗi axe serious hoặc critical', async ({ page }) => {
  await page.goto('/khong-co-trang-nay/');
  const { violations } = await new AxeBuilder({ page }).analyze();
  const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
});
