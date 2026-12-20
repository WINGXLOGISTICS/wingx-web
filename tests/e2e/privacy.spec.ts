import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// SPEC R8 Đợt 3, mục 3. Fixture: bản nháp chưa duyệt, dựng ở máy (SITE_ENV=local) nên hiện "bản nháp".

test('/en/privacy/ có đủ các mục, dòng bản nháp, không index', async ({ page }) => {
  await page.goto('/en/privacy/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Privacy policy');
  await expect(page.getByText('Last updated 18 Dec 2026')).toBeVisible();
  await expect(page.getByRole('note')).toContainText('Draft for review');
  for (const h of [
    'What we collect',
    'Why we use it',
    'Where it is kept',
    'How long we keep it',
    'Your choices',
    'Cookies',
    'Who handles your data',
  ]) {
    await expect(page.getByRole('heading', { level: 2, name: h })).toBeVisible();
  }
  await expect(
    page.locator('main').getByRole('link', { name: 'info@wingx-logistics.vn' }).first(),
  ).toHaveAttribute('href', 'mailto:info@wingx-logistics.vn');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
});

test('form báo giá và chân trang có link Privacy', async ({ page }) => {
  await page.goto('/en/quote/');
  // Phần liên hệ ẩn tới khi chọn dịch vụ, nên tìm theo thẻ thay vì vai trò.
  const link = page.locator('form a', { hasText: 'Read how we handle your data' });
  await expect(link).toHaveAttribute('href', '/en/privacy/');
  await expect(link).toHaveAttribute('target', '_blank');
  await expect(
    page
      .locator('footer')
      .getByRole('navigation', { name: 'Footer' })
      .getByRole('link', { name: 'Privacy policy' }),
  ).toHaveAttribute('href', '/en/privacy/');
});

test('bản nháp không vào sitemap', async ({ request }) => {
  const xml = await (await request.get('/sitemap.xml')).text();
  expect(xml).not.toContain('/en/privacy/');
});
