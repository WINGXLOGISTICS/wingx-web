import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// SPEC R9: /blog/ và trang chủ đề theo mẫu B2. Dữ liệu: bài mẫu trong tests/fixtures/home.json
// (mới nhất) và 11 bài thêm trong tests/fixtures/blog-extra.ts (SPEC R16).

const TITLE = 'Sample post for tests: preparing warehouse space before Tet';

test.describe('/blog/', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/blog/');
    await page.waitForLoadState('networkidle');
  });

  test('phần đầu, bài mới nhất làm thẻ lớn, thời gian đọc và ngày', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Real numbers and hands-on tips on warehousing and transport.',
    );
    await expect(page.getByRole('searchbox', { name: 'Search posts' })).toHaveAttribute(
      'placeholder',
      'Search posts, e.g. container storage fees',
    );
    const card = page.locator('article').first();
    await expect(card.getByRole('link', { name: TITLE })).toHaveAttribute(
      'href',
      '/blog/sample-post-for-tests/',
    );
    await expect(card).toContainText('Costs and tips');
    // 1.150 chữ / 200 chữ mỗi phút, làm tròn lên.
    await expect(card).toContainText('18 Dec 2026 · 6 min read');
  });

  test('cột phải: chỉ chủ đề có bài, khung báo giá dẫn tới /quote/', async ({ page }) => {
    const topics = page.getByRole('navigation', { name: 'Topics' });
    await expect(topics.getByRole('link', { name: /Market news/ })).toHaveAttribute(
      'href',
      '/blog/topic/market-news/',
    );
    await expect(topics.getByRole('link', { name: /Glossary/ })).toHaveCount(0);
    await expect(topics.getByRole('link', { name: /Costs and tips/ })).toHaveAttribute(
      'href',
      '/blog/topic/costs-and-tips/',
    );
    await expect(
      page.getByRole('heading', { name: 'Need a warehouse or truck for your next shipment?' }),
    ).toBeVisible();
    // Bài mẫu không chọn bài gợi ý nào: không có khối Recommended.
    await expect(page.getByRole('heading', { name: 'Recommended' })).toHaveCount(0);
    await expect(page.locator('aside').getByRole('link', { name: 'Get a quote' })).toHaveAttribute(
      'href',
      '/quote/',
    );
  });

  test('ô tìm kiếm lọc theo tiêu đề và mô tả ngay trên trang', async ({ page }) => {
    const box = page.getByRole('searchbox', { name: 'Search posts' });
    await box.fill('tet warehouse');
    await expect(page.getByRole('link', { name: TITLE })).toBeVisible();
    await box.fill('fixture automated');
    await expect(page.getByRole('link', { name: TITLE })).toBeVisible();
    await box.fill('container pallet');
    await expect(page.getByText('No posts match your search.')).toBeVisible();
    await page.getByRole('button', { name: 'Clear search' }).click();
    await expect(box).toHaveValue('');
    await expect(page.getByRole('link', { name: TITLE })).toBeVisible();
  });

  test('tối đa 1 Ghost X, không có lỗi axe serious hoặc critical', async ({ page }) => {
    expect(await page.locator('main [class*="ghost"]').count()).toBeLessThanOrEqual(1);
    const { violations } = await new AxeBuilder({ page }).analyze();
    const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
  });

  test('SEO: tiêu đề, canonical', async ({ page }) => {
    await expect(page).toHaveTitle('Blog | WingX Logistics');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/blog\/$/);
  });
});

test.describe('tắt JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('vẫn hiện đủ danh sách bài', async ({ page }) => {
    await page.goto('/blog/');
    await expect(page.getByRole('link', { name: TITLE })).toBeVisible();
    await expect(page.locator('main article')).toHaveCount(12);
  });
});

test.describe('/blog/topic/[slug]/', () => {
  test('lọc theo chủ đề, đánh dấu chủ đề đang xem, có link về tất cả bài', async ({ page }) => {
    await page.goto('/blog/topic/costs-and-tips/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Costs and tips');
    await expect(page).toHaveTitle('Costs and tips | Blog | WingX Logistics');
    await expect(page.getByRole('link', { name: TITLE })).toBeVisible();
    const topics = page.getByRole('navigation', { name: 'Topics' });
    await expect(topics.getByRole('link', { name: /Costs and tips/ })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await expect(topics.getByRole('link', { name: /All posts/ })).toHaveAttribute('href', '/blog/');
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
  });

  test('chủ đề chưa có bài thì không có trang', async ({ page }) => {
    const res = await page.goto('/blog/topic/glossary/');
    expect(res?.status()).toBe(404);
  });
});

// SPEC R9: menu chính và chân trang có "Blog" (sau Tracking), sitemap có các trang blog.
test.describe('link tới blog', () => {
  test('menu và chân trang có Blog ngay sau Tracking', async ({ page, isMobile }) => {
    await page.goto('/');
    if (isMobile) await page.getByText('Menu', { exact: true }).click();
    const header = page.locator('header');
    const labels = await header.getByRole('link').allInnerTexts();
    const visible = labels.map((l) => l.trim()).filter(Boolean);
    expect(visible.indexOf('Blog')).toBe(visible.indexOf('Tracking') + 1);
    await expect(header.getByRole('link', { name: 'Blog', exact: true })).toHaveAttribute(
      'href',
      '/blog/',
    );
    const footer = page.getByRole('navigation', { name: 'Footer' });
    await expect(footer.getByRole('link', { name: 'Blog', exact: true })).toHaveAttribute(
      'href',
      '/blog/',
    );
  });

  // Bản Việt chưa có bài Market news: không có trang, sitemap không được trỏ tới.
  test('sitemap không có trang chủ đề chưa có bài ở bản Việt', async ({ request }) => {
    const xml = await (await request.get('/sitemap.xml')).text();
    expect(xml).toContain('/vi/blog/chu-de/costs-and-tips/</loc>');
    expect(xml).not.toContain('/vi/blog/chu-de/market-news/');
  });

  test('sitemap có /blog/, trang chủ đề và trang bài', async ({ request }) => {
    const xml = await (await request.get('/sitemap.xml')).text();
    for (const path of ['/blog/', '/blog/topic/costs-and-tips/', '/blog/sample-post-for-tests/']) {
      expect(xml).toContain(`${path}</loc>`);
    }
  });
});
