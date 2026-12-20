import { expect, test } from '@playwright/test';

// SPEC R14 (b): trang chủ, kho bãi, vận tải, trọn gói có bản tiếng Việt.

const PAIRS = [
  ['/', '/vi/'],
  ['/warehouse/', '/vi/kho-bai/'],
  ['/warehouse/song-than-3/', '/vi/kho-bai/song-than-3/'],
  ['/transport/', '/vi/van-tai/'],
  ['/all-in-one/', '/vi/tron-goi/'],
  ['/about/', '/vi/gioi-thieu/'],
  ['/tracking/', '/vi/tra-cuu/'],
] as const;

const alt = (html: string, lang: string) =>
  html.match(
    new RegExp(`<link rel="alternate" hrefLang="${lang}" href="https?://[^/"]+([^"]*)"`),
  )?.[1];

test.describe('HTML (một lần)', () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < 1000, 'một lần là đủ');

  for (const [en, vi] of PAIRS) {
    test(`${vi}: lang="vi", hreflang hai chiều với ${en}`, async ({ request }) => {
      const viHtml = await (await request.get(vi)).text();
      const enHtml = await (await request.get(en)).text();
      expect(viHtml).toMatch(/<html[^>]* lang="vi"/);
      expect(enHtml).toMatch(/<html[^>]* lang="en"/);
      for (const html of [viHtml, enHtml]) {
        expect(alt(html, 'en')).toBe(en);
        expect(alt(html, 'vi')).toBe(vi);
        expect(alt(html, 'x-default')).toBe(en);
      }
      expect(viHtml).toContain('property="og:locale" content="vi_VN"');
    });
  }

  test('sitemap có trang tiếng Việt', async ({ request }) => {
    const xml = await (await request.get('/sitemap.xml')).text();
    // Trang tra cứu không nằm trong sitemap ở cả hai ngôn ngữ (không có nội dung để lập chỉ mục).
    for (const [en, vi] of PAIRS) {
      if (en !== '/tracking/') expect(xml).toContain(`${vi}</loc>`);
    }
  });
});

test('trang chủ tiếng Việt: chữ tiếng Việt, menu dẫn tới trang tiếng Việt', async ({ page }) => {
  await page.goto('/vi/');
  await expect(page.locator('h1')).toHaveText('Hàng của bạn về tới nơi, phần còn lại để WingX lo.');
  const footer = page.getByRole('navigation', { name: 'Chân trang' });
  await expect(footer.getByRole('link', { name: 'Kho bãi' })).toHaveAttribute(
    'href',
    '/vi/kho-bai/',
  );
  await expect(footer.getByRole('link', { name: 'Vận tải' })).toHaveAttribute(
    'href',
    '/vi/van-tai/',
  );
  // Trang báo giá chưa có bản tiếng Việt (PR c): dẫn bản tiếng Anh.
  await expect(footer.getByRole('link', { name: 'Nhận báo giá' })).toHaveAttribute(
    'href',
    '/quote/',
  );
});

test('nút EN | VI chuyển đúng trang kho, hai chiều', async ({ page, isMobile }) => {
  await page.goto('/warehouse/song-than-3/');
  if (isMobile) await page.getByText('Menu', { exact: true }).click();
  await page.locator('a[hreflang="vi"]:visible').first().click();
  await expect(page).toHaveURL(/\/vi\/kho-bai\/song-than-3\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
  await expect(page.locator('h1')).toContainText('Kho ');
  if (isMobile) await page.getByText('Menu', { exact: true }).click();
  await page.locator('a[hreflang="en"]:visible').first().click();
  await expect(page).toHaveURL(/\/warehouse\/song-than-3\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('trang 404 tiếng Việt: lang="vi", không lập chỉ mục', async ({ request }) => {
  test.skip(test.info().project.name !== 'desktop', 'một lần là đủ');
  const html = await (await request.get('/vi/404/')).text();
  expect(html).toMatch(/<html[^>]* lang="vi"/);
  expect(html).toContain('WingX không tìm thấy trang này.');
  expect(html).toMatch(/<meta name="robots" content="noindex/);
});
