import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// SPEC R9: /blog/ và trang chủ đề theo mẫu B2. Dữ liệu: bài mẫu trong tests/fixtures/home.json
// (mới nhất) và 11 bài thêm trong tests/fixtures/blog-extra.ts (SPEC R16).

const TITLE = 'Sample post for tests: preparing warehouse space before Tet';

test.describe('/en/blog/', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/en/blog/');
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
      '/en/blog/sample-post-for-tests/',
    );
    await expect(card).toContainText('Costs and tips');
    // 1.150 chữ / 200 chữ mỗi phút, làm tròn lên.
    await expect(card).toContainText('18 Dec 2026 · 6 min read');
  });

  test('cột phải: chỉ chủ đề có bài, khung báo giá dẫn tới /quote/', async ({ page }) => {
    const topics = page.getByRole('navigation', { name: 'Topics' });
    await expect(topics.getByRole('link', { name: /Market news/ })).toHaveAttribute(
      'href',
      '/en/blog/topic/market-news/',
    );
    await expect(topics.getByRole('link', { name: /Glossary/ })).toHaveCount(0);
    await expect(topics.getByRole('link', { name: /Costs and tips/ })).toHaveAttribute(
      'href',
      '/en/blog/topic/costs-and-tips/',
    );
    await expect(
      page.getByRole('heading', { name: 'Need a warehouse or truck for your next shipment?' }),
    ).toBeVisible();
    // Bài mẫu không chọn bài gợi ý nào: không có khối Recommended.
    await expect(page.getByRole('heading', { name: 'Recommended' })).toHaveCount(0);
    await expect(page.locator('aside').getByRole('link', { name: 'Get a quote' })).toHaveAttribute(
      'href',
      '/en/quote/',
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
    await expect(page).toHaveTitle('Logistics blog: warehousing and transport | WingX Logistics');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/en\/blog\/$/);
  });
});

test.describe('tắt JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('vẫn hiện đủ danh sách bài, không có nút xếp và nút xem thêm', async ({ page }) => {
    await page.goto('/en/blog/');
    await expect(page.getByRole('link', { name: TITLE })).toBeVisible();
    await expect(page.locator('main article')).toHaveCount(12);
    await expect(page.getByRole('button', { name: 'Load more', exact: true })).toHaveCount(0);
    await expect(page.getByRole('group', { name: 'Sort posts' })).toHaveCount(0);
  });
});

test.describe('/en/blog/topic/[slug]/', () => {
  test('lọc theo chủ đề, đánh dấu chủ đề đang xem, có link về tất cả bài', async ({ page }) => {
    await page.goto('/en/blog/topic/costs-and-tips/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Costs and tips');
    await expect(page).toHaveTitle('Costs and tips | Blog | WingX Logistics');
    await expect(page.getByRole('link', { name: TITLE })).toBeVisible();
    const topics = page.getByRole('navigation', { name: 'Topics' });
    await expect(topics.getByRole('link', { name: /Costs and tips/ })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await expect(topics.getByRole('link', { name: /All posts/ })).toHaveAttribute(
      'href',
      '/en/blog/',
    );
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
  });

  test('chủ đề chưa có bài thì không có trang', async ({ page }) => {
    const res = await page.goto('/en/blog/topic/glossary/');
    expect(res?.status()).toBe(404);
  });
});

// SPEC R9: menu chính và chân trang có "Blog" (sau Tracking), sitemap có các trang blog.
test.describe('link tới blog', () => {
  test('menu và chân trang có Blog ngay sau Tracking', async ({ page, isMobile }) => {
    await page.goto('/en/');
    if (isMobile) await page.locator('header').getByRole('button', { name: 'Menu' }).click();
    const header = page.locator('header');
    const labels = await header.getByRole('link').allInnerTexts();
    const visible = labels.map((l) => l.trim()).filter(Boolean);
    expect(visible.indexOf('Blog')).toBe(visible.indexOf('Tracking') + 1);
    await expect(header.getByRole('link', { name: 'Blog', exact: true })).toHaveAttribute(
      'href',
      '/en/blog/',
    );
    const footer = page.locator('footer').getByRole('navigation', { name: 'Footer' });
    await expect(footer.getByRole('link', { name: 'Blog', exact: true })).toHaveAttribute(
      'href',
      '/en/blog/',
    );
  });

  // Bản Việt chưa có bài Market news: không có trang, sitemap không được trỏ tới.
  test('sitemap không có trang chủ đề chưa có bài ở bản Việt', async ({ request }) => {
    const xml = await (await request.get('/sitemap.xml')).text();
    expect(xml).toContain('/blog/chu-de/costs-and-tips/</loc>');
    expect(xml).not.toContain('/blog/chu-de/market-news/');
  });

  test('sitemap có /blog/, trang chủ đề và trang bài', async ({ request }) => {
    const xml = await (await request.get('/sitemap.xml')).text();
    for (const path of [
      '/en/blog/',
      '/en/blog/topic/costs-and-tips/',
      '/en/blog/sample-post-for-tests/',
    ]) {
      expect(xml).toContain(`${path}</loc>`);
    }
  });
});

// SPEC R16 mục 1, 2, 4, 8.
test.describe('/en/blog/: xếp bài, xem thêm, nút chủ đề, khung Follow (R16)', () => {
  const titles = (page: import('@playwright/test').Page) =>
    page.locator('main article h2').allInnerTexts();

  test.beforeEach(async ({ page }) => {
    await page.goto('/en/blog/');
    await page.waitForLoadState('networkidle');
  });

  test('hiện 5 bài, bấm Load more thấy 10, con trỏ tới bài thứ 6, hết bài thì ẩn nút', async ({
    page,
  }) => {
    await expect(page.locator('main article')).toHaveCount(5);
    const more = page.getByRole('button', { name: 'Load more', exact: true });
    await more.click();
    await expect(page.locator('main article')).toHaveCount(10);
    await expect(page.locator('main article').nth(5).locator('h2 a')).toBeFocused();
    await page.getByRole('button', { name: 'Load more', exact: true }).click();
    await expect(page.locator('main article')).toHaveCount(12);
    await expect(page.getByRole('button', { name: 'Load more', exact: true })).toHaveCount(0);
  });

  test('tìm kiếm trong mọi bài: ra bài thứ 12; xóa từ khóa thì về 5 bài', async ({ page }) => {
    const box = page.getByRole('searchbox', { name: 'Search posts' });
    await box.fill('zebra');
    await expect(page.locator('main article')).toHaveCount(1);
    await expect(page.getByRole('link', { name: /Fixture post 12/ })).toBeVisible();
    await box.fill('');
    await expect(page.locator('main article')).toHaveCount(5);
  });

  test('Newest | Most read: mặc định Mới nhất, bấm Most read thì xếp lại, thẻ lớn đổi theo', async ({
    page,
  }) => {
    const group = page.getByRole('group', { name: 'Sort posts' });
    await expect(group.getByRole('button', { name: 'Newest' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect((await titles(page))[0]).toBe(TITLE);
    await group.getByRole('button', { name: 'Most read' }).click();
    await expect(group.getByRole('button', { name: 'Most read' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect((await titles(page)).slice(0, 5)).toEqual([
      'Fixture post 07: insurance for stored goods',
      'Fixture post 03: pallet sizes in Vietnam',
      'Fixture post 11: choosing a 3PL partner',
      'Fixture post 05: bonded warehouse basics',
      TITLE,
    ]);
    await expect(page.locator('main article').first()).toHaveClass(/featured/);
    // HTML không chứa số lượt xem.
    expect(await page.content()).not.toMatch(/"y":\s*90/);
  });

  test('khung Follow: LinkedIn, Facebook lấy từ cài đặt chung', async ({ page }) => {
    const box = page.getByRole('region', { name: 'Follow WingX Logistics' });
    await expect(box).toContainText('Get new posts and market updates on LinkedIn and Facebook.');
    await expect(box.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute(
      'href',
      'https://www.linkedin.com/company/wingx-logistics/',
    );
    await expect(box.getByRole('link', { name: 'Facebook' })).toHaveAttribute(
      'href',
      'https://www.facebook.com/wingxlogistics/',
    );
    await expect(box.locator('img, svg')).toHaveCount(0);
  });

  test('axe không có lỗi serious, critical sau khi bấm Load more', async ({ page }) => {
    await page.getByRole('button', { name: 'Load more', exact: true }).click();
    const { violations } = await new AxeBuilder({ page }).analyze();
    const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(bad.map((v) => v.id)).toEqual([]);
  });
});

test.describe('nút chủ đề ở 390 px (SPEC R16 mục 4)', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('hàng nút dưới ô tìm kiếm, All posts trước, chủ đề đang xem được đánh dấu', async ({
    page,
  }) => {
    await page.goto('/en/blog/topic/market-news/');
    const chips = page.getByRole('navigation', { name: 'Topics' });
    await expect(chips).toBeVisible();
    const box = await page.getByRole('searchbox', { name: 'Search posts' }).boundingBox();
    const row = await chips.boundingBox();
    expect(box && row && row.y >= box.y + box.height).toBe(true);
    const links = chips.getByRole('link');
    await expect(links.first()).toHaveText('All posts');
    await expect(links.first()).toHaveAttribute('href', '/en/blog/');
    await expect(chips.getByRole('link', { name: 'Market news' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  test('màn hình rộng không có hàng nút', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/en/blog/');
    await expect(page.getByRole('navigation', { name: 'Topics' })).toHaveCount(1);
    await expect(page.getByRole('navigation', { name: 'Topics' })).toContainText('Costs and tips');
  });
});
