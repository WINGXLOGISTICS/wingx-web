import { expect, test } from '@playwright/test';

// SPEC R8 Đợt 1, mục 1 và 2: mọi trang có thẻ chia sẻ link; trang chủ có tiêu đề mới.
// Chỉ đọc HTML, không cần trình duyệt: chạy một lần ở project desktop.

test.skip(({ viewport }) => (viewport?.width ?? 0) < 1000, 'một lần là đủ');

const meta = (html: string, attr: 'property' | 'name', key: string) =>
  html.match(new RegExp(`<meta ${attr}="${key}" content="([^"]*)"`))?.[1];

test('mọi trang trong sitemap và Tracking có đủ thẻ chia sẻ', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  const paths = [...sitemap.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  paths.push('/en/tracking/');
  expect(paths.length).toBeGreaterThanOrEqual(7);

  for (const p of paths) {
    const html = await (await request.get(p)).text();
    const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
    expect(meta(html, 'property', 'og:title'), p).toBe(title);
    expect(meta(html, 'property', 'og:description'), p).toBeTruthy();
    expect(meta(html, 'property', 'og:url'), p).toMatch(new RegExp(`${p}$`));
    expect(meta(html, 'property', 'og:site_name'), p).toBe('WingX Logistics');
    expect(meta(html, 'property', 'og:image:width'), p).toBe('1200');
    expect(meta(html, 'property', 'og:image:height'), p).toBe('630');
    expect(meta(html, 'property', 'og:image:alt'), p).toBeTruthy();
    expect(meta(html, 'name', 'twitter:card'), p).toBe('summary_large_image');
    const image = meta(html, 'property', 'og:image');
    expect(image, p).toBeTruthy();
    if (!image!.includes('cdn.sanity.io')) {
      const res = await request.get(new URL(image!).pathname);
      expect(res.status(), image).toBe(200);
      expect(res.headers()['content-type']).toContain('image/png');
    }
  }
});

// Kiểm tra 20/12/2026: trang ngoài sitemap (404, đã gửi, lỗi) cũng có đủ thẻ chia sẻ; bản Việt có
// mô tả và og:locale tiếng Việt.
test('trang 404, đã gửi, lỗi có đủ thẻ chia sẻ, bản Việt có chữ tiếng Việt', async ({
  request,
}) => {
  const pages = {
    '/en/404/': 'en_US',
    '/en/quote/sent/': 'en_US',
    '/en/quote/error/': 'en_US',
    '/en/careers/sent/': 'en_US',
    '/en/careers/error/': 'en_US',
    '/404.html': 'vi_VN',
    '/bao-gia/da-gui/': 'vi_VN',
    '/bao-gia/loi/': 'vi_VN',
  };
  for (const [p, locale] of Object.entries(pages)) {
    const html = await (await request.get(p)).text();
    expect(meta(html, 'property', 'og:title'), p).toBe(html.match(/<title>([^<]*)<\/title>/)?.[1]);
    expect(meta(html, 'property', 'og:image'), p).toMatch(/\/og\.png$/);
    expect(meta(html, 'name', 'twitter:card'), p).toBe('summary_large_image');
    expect(meta(html, 'property', 'og:locale'), p).toBe(locale);
    const description = meta(html, 'property', 'og:description');
    if (locale === 'vi_VN') expect(description, p).toMatch(/^Kho bãi và vận tải/);
    else expect(description, p).toMatch(/^Warehousing and transport/);
  }
});

// SPEC R20 mục 1 và 4.
test('mọi trang trong sitemap có tiêu đề riêng, trang dịch vụ tối đa 65 ký tự', async ({
  request,
}) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  const paths = [...sitemap.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  const seen = new Map<string, string>();
  for (const p of paths) {
    const html = await (await request.get(p)).text();
    const title = html.match(/<title>([^<]*)<\/title>/)![1]!.replace(/&amp;/g, '&');
    expect(seen.get(title), `${p}: "${title}" trùng tiêu đề`).toBeUndefined();
    seen.set(title, p);
    if (/^\/(en\/)?(warehouse|transport|all-in-one|quote|kho-bai|van-tai|tron-goi)\//.test(p)) {
      expect(title.length, `${p}: ${title}`).toBeLessThanOrEqual(65);
      expect(meta(html, 'name', 'description')!.length, p).toBeLessThanOrEqual(160);
    }
  }
});

test('trang chủ có tiêu đề mới', async ({ request }) => {
  const html = await (await request.get('/en/')).text();
  expect(html).toContain(
    '<title>Warehouse &amp; transport in Ho Chi Minh City | WingX Logistics</title>',
  );
});

// Favicon nền trong suốt: địa chỉ có ?v=2 để trình duyệt không dùng bản cũ đã lưu.
test('favicon trỏ bản mới', async ({ page }) => {
  await page.goto('/en/');
  await expect(page.locator('link[rel="icon"][href="/favicon.svg?v=2"]')).toHaveCount(1);
});
