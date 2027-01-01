import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// SPEC R9: trang bài theo mẫu T2-v6. Dữ liệu: bài mẫu trong tests/fixtures/home.json.

const URL = '/en/blog/sample-post-for-tests/';

test.beforeEach(async ({ page }) => {
  await page.goto(URL);
  await page.waitForLoadState('networkidle');
});

test('phần đầu: đường dẫn, tiêu đề, mô tả, ngày, thời gian đọc', async ({ page }) => {
  const crumbs = page.getByRole('navigation', { name: 'Breadcrumb' });
  await expect(crumbs.getByRole('link', { name: 'Blog' })).toHaveAttribute('href', '/en/blog/');
  await expect(crumbs.getByRole('link', { name: 'Costs and tips' })).toHaveAttribute(
    'href',
    '/en/blog/topic/costs-and-tips/',
  );
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Sample post for tests: preparing warehouse space before Tet',
  );
  await expect(page.locator('main')).toContainText('18 Dec 2026 · 6 min read · WingX Logistics');
});

test('mục lục lấy từ H2, có mục Sources, link nhảy đúng neo', async ({ page }) => {
  const toc = page.getByRole('navigation', { name: 'Contents' });
  await expect(toc.getByRole('link')).toHaveText([
    'First sample section',
    'Second sample section',
    'Third sample section',
    'Sources',
  ]);
  await toc.getByRole('link', { name: 'Third sample section' }).click();
  await expect(page).toHaveURL(/#third-sample-section$/);
  await expect(page.locator('#third-sample-section')).toBeInViewport();
});

test('đủ các khối nội dung', async ({ page }) => {
  const article = page.locator('article').first();
  await expect(
    article.getByRole('heading', { level: 2, name: 'First sample section' }),
  ).toBeVisible();
  await expect(
    article.getByRole('heading', { level: 3, name: 'A smaller sample heading' }),
  ).toBeVisible();
  await expect(article.locator('strong', { hasText: 'automated tests' })).toBeVisible();
  await expect(article.getByRole('link', { name: 'link to the quote page' })).toHaveAttribute(
    'href',
    '/en/quote/',
  );
  // Link dạng số trong bài đổi sang link ở Thông tin chung (SPEC R24 mục 3).
  const follow = article.locator('p', { hasText: 'Follow the sample company' });
  await expect(follow.getByRole('link', { name: 'Facebook' })).toHaveAttribute(
    'href',
    'https://www.facebook.com/wingxlogistics/',
  );
  await expect(follow.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute(
    'href',
    'https://www.linkedin.com/company/wingx-logistics/',
  );
  await expect(article.locator('ul:not(section ul) > li')).toHaveCount(2);
  await expect(article.locator('ol:not(section ol) > li')).toHaveCount(2);
  // Hình: số thứ tự tự động, chú thích và nguồn.
  await expect(article.getByRole('img', { name: 'Sample figure image' })).toBeVisible();
  await expect(article.getByText('Figure 1. Sample figure caption')).toBeVisible();
  await expect(article.getByText('Source: WingX')).toBeVisible();
  await expect(article.locator('blockquote')).toHaveText('A sample quote used only in tests.');
  await expect(article.getByText('Sample source', { exact: true })).toBeVisible();
  await expect(article.locator('aside')).toContainText('Sample note');
});

test('mục Nguồn: đủ mục, link mở tab mới, ngày nếu có', async ({ page }) => {
  const items = page.locator('section[aria-labelledby="sources"] li');
  await expect(items).toHaveCount(3);
  await expect(items.nth(0)).toHaveText('Sample publisher, “Sample source one”, 25 Nov 2026.');
  await expect(items.nth(0).getByRole('link')).toHaveAttribute('target', '_blank');
  await expect(items.nth(1)).toHaveText('Sample publisher, “Sample source two”.');
});

test('khung báo giá dẫn tới /quote/; Related posts tối đa 3 bài cùng chủ đề', async ({ page }) => {
  await expect(
    page.getByRole('heading', { name: 'Need a warehouse or truck for your next shipment?' }),
  ).toBeVisible();
  await expect(page.locator('aside').getByRole('link', { name: 'Get a quote' })).toHaveAttribute(
    'href',
    '/en/quote/',
  );
  // Dữ liệu mẫu có 5 bài Costs and tips khác (tests/fixtures/blog-extra.ts).
  const related = page.getByRole('heading', { name: 'Related posts' });
  await expect(related).toHaveCount(1);
  const links = page
    .getByRole('region', { name: 'Related posts' })
    .locator('h3 a[href^="/en/blog/fixture-post-"]');
  expect(await links.count()).toBeGreaterThan(0);
  expect(await links.count()).toBeLessThanOrEqual(3);
});

test('SEO: tiêu đề, mô tả, canonical', async ({ page }) => {
  // Ghép đuôi thì quá 65 ký tự nên tiêu đề không có "| WingX Logistics" (SPEC R20 mục 4).
  await expect(page).toHaveTitle('Sample post for tests: preparing warehouse space before Tet');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    /^Fixture post used only/,
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    /\/en\/blog\/sample-post-for-tests\/$/,
  );
});

test('tối đa 1 Ghost X, không có lỗi axe serious hoặc critical', async ({ page }) => {
  expect(await page.locator('main [class*="ghost"]').count()).toBeLessThanOrEqual(1);
  const { violations } = await new AxeBuilder({ page }).analyze();
  const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
});

test('bài không có thì không có trang', async ({ page }) => {
  const res = await page.goto('/en/blog/no-such-post/');
  expect(res?.status()).toBe(404);
});

test('schema Article hợp lệ, trỏ về Organization (SPEC R11)', async ({ page }) => {
  const raws = await page.locator('script[type="application/ld+json"]').allTextContents();
  const all = raws.map((r) => JSON.parse(r));
  const ld = all.find((x) => x['@type'] === 'Article');
  // SPEC R13: Organization kiêm LocalBusiness nên @type là mảng.
  const org = all.find((x) => [x['@type']].flat().includes('Organization'));
  expect(org?.name).toBe('WingX Logistics');
  expect(ld.author['@id']).toBe(org['@id']);
  expect(ld.publisher['@id']).toBe(org['@id']);
  expect(ld.headline).toBe('Sample post for tests: preparing warehouse space before Tet');
  expect(ld.datePublished).toBe('2026-12-18');
  expect(ld.mainEntityOfPage).toMatch(/\/en\/blog\/sample-post-for-tests\/$/);
  expect(ld.image[0]).toMatch(/^https?:\/\//);
});

test('tiêu đề chia dòng đều, đoạn văn không để một chữ lẻ ở dòng cuối (Nhi, 19/12/2026)', async ({
  page,
}) => {
  await page.goto('/en/blog/sample-post-for-tests/');
  const wrap = (sel: string) =>
    page
      .locator(sel)
      .first()
      .evaluate((el) => getComputedStyle(el).textWrap);
  expect(await wrap('h1')).toBe('balance');
  expect(await wrap('article h2')).toBe('balance');
  expect(await wrap('article p')).toBe('pretty');
});
