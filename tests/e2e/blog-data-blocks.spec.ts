import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// SPEC R17: khối số liệu dạng chữ. Bài mẫu: fixture-post-02 (tests/fixtures/blog-extra.ts),
// có 1 hình ảnh rồi các khối stats, checklist, timeline, table.

const PAGE = '/blog/fixture-post-02/';

test.beforeEach(async ({ page }) => {
  await page.goto(PAGE);
});

test('hình đánh số liên tục: ảnh rồi các khối chữ, có dòng Source', async ({ page }) => {
  const captions = page.locator('article figure figcaption b');
  await expect(captions).toHaveText([
    'Figure 1. Sample figure',
    // Người viết gõ sẵn "Figure 9:" thì web bỏ đi, tự đánh số.
    'Figure 2. Sample stats caption',
    'Figure 3. Sample caption',
    'Figure 4. Sample caption',
    'Figure 5. Sample caption',
  ]);
  await expect(page.locator('article figure figcaption').nth(1)).toContainText(
    'Source: Sample publisher',
  );
});

test('stats: số là chữ HTML trong danh sách định nghĩa, có nhãn ngày', async ({ page }) => {
  const stats = page.locator('figure').filter({ hasText: 'Sample stats title' });
  await expect(stats.locator('dl dt').first()).toContainText('Sample project');
  await expect(stats.locator('dl dd').first()).toHaveText(
    'about VND 128,873 billion (about USD 4.99 billion)',
  );
  await expect(stats.getByText('Approved 29 Apr 2026')).toBeVisible();
  await expect(stats.getByText('Sample subtitle')).toBeVisible();
  await expect(stats.locator('img')).toHaveCount(0);
});

test('checklist: danh sách đánh số kiểu 01, 02', async ({ page }) => {
  const list = page
    .locator('figure')
    .filter({ hasText: 'Sample checklist title' })
    .locator('ol > li');
  await expect(list).toHaveCount(3);
  await expect(list.first()).toContainText('01');
  await expect(list.first()).toContainText('Book warehouse space');
});

test('timeline: ngày đúng chuẩn dùng <time datetime>, nhãn thì giữ chữ', async ({ page }) => {
  const tl = page.locator('figure').filter({ hasText: 'Sample timeline title' });
  await expect(tl.locator('ol > li')).toHaveCount(2);
  await expect(tl.locator('time[datetime="2027-03-01"]')).toHaveText('1 Mar 2027');
  await expect(tl.getByText('Before Tet')).toBeVisible();
});

test('table: tiêu đề cột và tiêu đề dòng có scope, có caption cho trình đọc màn hình', async ({
  page,
}) => {
  const table = page.locator('figure table');
  await expect(table.locator('thead th[scope="col"]')).toHaveCount(3);
  await expect(table.locator('tbody th[scope="row"]')).toHaveCount(2);
  await expect(table.locator('caption')).toHaveText('Sample caption');
});

test('ở 390 px trang không cuộn ngang; bảng cuộn trong khung riêng', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(PAGE);
  const wide = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(wide).toBeLessThanOrEqual(0);
});

test('axe không có lỗi serious, critical', async ({ page }) => {
  const { violations } = await new AxeBuilder({ page }).include('article').analyze();
  const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(bad.map((v) => v.id)).toEqual([]);
});

test.describe('tắt JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('vẫn đủ số và chữ', async ({ page }) => {
    await page.goto(PAGE);
    await expect(page.getByText('99.1%')).toBeVisible();
    await expect(page.getByText('Sample rule takes effect')).toBeVisible();
  });
});
