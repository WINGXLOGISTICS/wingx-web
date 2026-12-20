import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// SPEC R16 mục 6, 7, 8, 9, 10 trên trang bài. Dữ liệu: tests/fixtures/blog-extra.ts
// (bài 03 có ngày cập nhật, bài 03 và 05 là loạt customs-rules-2027).

test('bài trước, bài sau theo ngày đăng, có rel; bài mới nhất không có bài sau', async ({
  page,
}) => {
  await page.goto('/en/blog/fixture-post-03/');
  const nav = page.getByRole('navigation', { name: 'Previous and next post' });
  await expect(nav.locator('a[rel="prev"]')).toHaveAttribute('href', '/en/blog/fixture-post-04/');
  await expect(nav.locator('a[rel="prev"]')).toContainText('Previous post');
  await expect(nav.locator('a[rel="next"]')).toHaveAttribute('href', '/en/blog/fixture-post-02/');
  await expect(nav.locator('a[rel="next"]')).toContainText('Fixture post 02');

  await page.goto('/en/blog/sample-post-for-tests/');
  const newest = page.getByRole('navigation', { name: 'Previous and next post' });
  await expect(newest.locator('a[rel="next"]')).toHaveCount(0);
  await expect(newest.locator('a[rel="prev"]')).toHaveAttribute(
    'href',
    '/en/blog/fixture-post-02/',
  );
});

test('ngày cập nhật: dòng thông tin có "Updated", JSON-LD có dateModified', async ({ page }) => {
  await page.goto('/en/blog/fixture-post-03/');
  await expect(page.getByText('Updated 19 Dec 2026')).toBeVisible();
  const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(ld.join()).toContain('"dateModified":"2026-12-19"');
  await page.goto('/en/blog/fixture-post-02/');
  await expect(page.getByText(/^Updated /)).toHaveCount(0);
});

test('khung loạt bài: "Part 1 of 2 · Customs rules 2027", bài đang đọc không phải link', async ({
  page,
}) => {
  await page.goto('/en/blog/fixture-post-03/');
  const box = page.getByRole('navigation', { name: 'Part 1 of 2 · Customs rules 2027' });
  await expect(box).toBeVisible();
  await expect(box.locator('[aria-current="page"]')).toHaveText(
    'Fixture post 03: pallet sizes in Vietnam',
  );
  await expect(box.getByRole('link')).toHaveCount(1);
  await expect(box.getByRole('link')).toHaveAttribute('href', '/en/blog/fixture-post-05/');
  // Hàng chia sẻ đầu bài nằm trước khung loạt bài.
  const share = await page.getByRole('region', { name: 'Share this article (top)' }).boundingBox();
  const series = await box.boundingBox();
  expect(share && series && series.y > share.y).toBe(true);
  await page.goto('/en/blog/fixture-post-02/');
  await expect(page.getByRole('navigation', { name: /^Part / })).toHaveCount(0);
});

test('khung Follow ở cột phải trang bài', async ({ page }) => {
  await page.goto('/en/blog/sample-post-for-tests/');
  const box = page.getByRole('region', { name: 'Follow WingX Logistics' });
  await expect(box.getByRole('link', { name: 'LinkedIn' })).toBeVisible();
});

test('thanh tiến độ: chưa đầy ở đầu trang, đầy khi đọc hết mục Nguồn, aria-hidden', async ({
  page,
}) => {
  await page.goto('/en/blog/sample-post-for-tests/');
  const bar = page.locator('[class*="progress"][aria-hidden="true"] span');
  const scale = async () =>
    Number((await bar.getAttribute('style'))?.match(/scaleX\(([\d.]+)\)/)?.[1]);
  await expect(bar).toHaveCount(1);
  expect(await scale()).toBeLessThan(0.5);
  await page.getByRole('heading', { name: 'Share this article' }).scrollIntoViewIfNeeded();
  await expect(bar).toHaveAttribute('style', /scaleX\(1\)/);
});

test.describe('tắt JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('không có thanh tiến độ', async ({ page }) => {
    await page.goto('/en/blog/sample-post-for-tests/');
    await expect(page.locator('[class*="progress"]')).toHaveCount(0);
  });
});

test('/: chữ tiếng Việt, axe không có lỗi serious', async ({ page }) => {
  await page.goto('/blog/bai-mau-de-test/');
  await expect(page.getByRole('region', { name: 'Theo dõi WingX Logistics' })).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).analyze();
  const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(bad.map((v) => v.id)).toEqual([]);
});
