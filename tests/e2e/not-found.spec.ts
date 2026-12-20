import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// SPEC R8 Đợt 4, mục 2: trang 404 theo giao diện web. SPEC R18 mục 2: 404 mặc định là tiếng Việt;
// hosting trả /en/404/ cho địa chỉ /en/... không có (máy test chỉ có 404.html nên mở thẳng trang này).
test('đường dẫn sai: trang 404 tiếng Việt có tiêu đề, 3 nút, đầu và chân trang', async ({
  page,
}) => {
  const res = await page.goto('/khong-co-trang-nay/');
  expect(res?.status()).toBe(404);
  await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
  const main = page.locator('main');
  await expect(main.getByRole('link', { name: 'Trang chủ' })).toHaveAttribute('href', '/');
  await expect(main.getByRole('link', { name: 'Xem các kho' })).toHaveAttribute(
    'href',
    '/kho-bai/',
  );
  await expect(main.getByRole('link', { name: 'Nhận báo giá' })).toHaveAttribute(
    'href',
    '/bao-gia/',
  );
  await expect(page.locator('header')).toBeVisible();
  await expect(page.locator('footer')).toBeVisible();
});

test('trang 404 tiếng Anh dưới /en/', async ({ page }) => {
  await page.goto('/en/404/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page).toHaveTitle('Page not found | WingX Logistics');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText("We can't find that page.");
  const main = page.locator('main');
  await expect(main.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/en/');
  await expect(main.getByRole('link', { name: 'View warehouses' })).toHaveAttribute(
    'href',
    '/en/warehouse/',
  );
  await expect(main.getByRole('link', { name: 'Get a quote' })).toHaveAttribute(
    'href',
    '/en/quote/',
  );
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
