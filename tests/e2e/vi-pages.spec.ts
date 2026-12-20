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
  ['/quote/', '/vi/bao-gia/'],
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
  await expect(footer.getByRole('link', { name: 'Nhận báo giá' })).toHaveAttribute(
    'href',
    '/vi/bao-gia/',
  );
});

test('nút EN | VI chuyển đúng trang kho, hai chiều', async ({ page, isMobile }) => {
  await page.goto('/warehouse/song-than-3/');
  if (isMobile) await page.locator('header').getByRole('button', { name: 'Menu' }).click();
  await page.locator('a[hreflang="vi"]:visible').first().click();
  await expect(page).toHaveURL(/\/vi\/kho-bai\/song-than-3\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
  await expect(page.locator('h1')).toContainText('Kho ');
  if (isMobile) await page.locator('header').getByRole('button', { name: 'Menu' }).click();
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

// SPEC R14 mục 6: form báo giá tiếng Việt gửi kèm ngôn ngữ; giá trị lựa chọn vẫn là chữ tiếng Anh.
test('form báo giá tiếng Việt: nhãn tiếng Việt, gửi lang=vi và giá trị gốc', async ({ page }) => {
  const posted: string[] = [];
  await page.route('**/api/lead.php', async (route) => {
    posted.push(route.request().postData() ?? '');
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ ok: true, ref: 'WX-2026-0008' }),
    });
  });
  await page.goto('/vi/bao-gia/');
  await page.getByLabel(/Chỉ thuê kho/).check();
  await expect(page.getByLabel('Thời gian thuê (tháng)')).toBeVisible();
  await page.getByLabel('Diện tích (m²)').fill('200');
  await page.getByLabel('Thời gian thuê (tháng)').fill('6');
  await page.getByLabel('Họ tên').fill('Trần Thị B');
  await page.getByLabel(/^Công ty/).fill('B Trading');
  await page.getByLabel('Điện thoại').fill('0903 456 218');
  await page.getByLabel('Email công việc').fill('b@btrading.vn');
  await page.getByLabel(/Tôi đồng ý để WingX Logistics lưu/).check();
  await page.getByRole('button', { name: 'Gửi yêu cầu' }).click();
  await expect(page.getByRole('heading', { name: /Cảm ơn Trần Thị B/ })).toBeVisible();
  expect(posted[0]).toContain('name="lang"\r\n\r\nvi');
  expect(posted[0]).toContain('name="wh_unit"\r\n\r\nm2');
});

test('trang đã gửi và trang lỗi tiếng Việt', async ({ page }) => {
  await page.goto('/vi/bao-gia/da-gui/');
  await expect(page.getByRole('heading', { name: /WingX đã nhận yêu cầu/ })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Gửi yêu cầu khác' })).toHaveAttribute(
    'href',
    '/vi/bao-gia/',
  );
  await page.goto('/vi/bao-gia/loi/');
  await expect(page.getByRole('heading', { name: 'Một vài câu trả lời cần sửa.' })).toBeVisible();
});

// SPEC R14 mục 4: chữ trong Sanity dạng { en, vi }. Thiếu bản vi thì trang dùng tạm bản en.
test('dữ liệu Sanity theo ngôn ngữ: trang kho tiếng Việt và tiếng Anh', async ({ page }) => {
  await page.goto('/vi/kho-bai/song-than-3/');
  await expect(page.getByText('KCN Sóng Thần 3, Dĩ An').first()).toBeVisible();
  await expect(page.getByText('Trung tâm phân phối').first()).toBeVisible();
  await expect(page.getByAltText('Pallet đánh số trên sàn kho').first()).toBeAttached();
  await expect(page.getByText('Automatic fire protection').first()).toBeVisible();
  await page.goto('/warehouse/song-than-3/');
  await expect(page.getByText('Song Than 3 Industrial Park, Di An').first()).toBeVisible();
  await expect(page.getByText('Trung tâm phân phối')).toHaveCount(0);
});

// R14 (g): tên kho, khu vực ngắn và chữ trên bản đồ theo ngôn ngữ; không lặp chữ "Kho".
test('tên kho và bản đồ tiếng Việt', async ({ page }) => {
  await page.goto('/vi/kho-bai/song-than-3/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Kho Sóng Thần 3');
  await page.goto('/vi/kho-bai/dangerous-goods/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Kho hàng nguy hiểm');
  await page.goto('/vi/');
  await expect(
    page.locator('#estimate select option', { hasText: 'Sóng Thần 3 (Dĩ An)' }),
  ).toHaveCount(1);
  await expect(page.locator('svg text', { hasText: 'CẢNG CÁT LÁI' })).toHaveCount(1);
  await expect(page.locator('svg text', { hasText: 'CAT LAI PORT' })).toHaveCount(0);
  await page.goto('/warehouse/song-than-3/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Song Than 3 warehouse');
  await page.goto('/');
  await expect(page.locator('svg text', { hasText: 'CAT LAI PORT' })).toHaveCount(1);
});

test('chính sách bảo mật tiếng Việt (bản nháp ở máy)', async ({ page }) => {
  await page.goto('/vi/chinh-sach-bao-mat/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Chính sách bảo mật');
  await expect(page.getByRole('heading', { name: 'Phạm vi của chính sách' })).toBeVisible();
  await expect(page.getByText('Cập nhật ngày 18/12/2026')).toBeVisible();
});

// SPEC R14 mục 7: /vi/blog/ chỉ có bài tiếng Việt; bài nối hai chiều với bản tiếng Anh.
test.describe('blog tiếng Việt', () => {
  test('danh sách và chủ đề chỉ có bài tiếng Việt', async ({ page }) => {
    await page.goto('/vi/blog/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
    await expect(page.getByRole('link', { name: 'Bài mẫu để chạy test' }).first()).toBeVisible();
    await expect(page.getByText('Sample post', { exact: false })).toHaveCount(0);
    await page.goto('/vi/blog/chu-de/costs-and-tips/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Chi phí và mẹo');
    await page.goto('/blog/');
    await expect(page.getByText('Bài mẫu để chạy test')).toHaveCount(0);
  });

  test('bài: hreflang hai chiều với bản tiếng Anh, nút EN | VI sang đúng bài', async ({
    page,
    request,
    isMobile,
  }) => {
    const html = await (await request.get('/vi/blog/bai-mau-de-test/')).text();
    expect(html).toMatch(/<html[^>]* lang="vi"/);
    expect(html).toMatch(/hrefLang="en" href="https?:\/\/[^"]+\/blog\/sample-post-for-tests\/"/);
    expect(html).toContain('"inLanguage":"vi"');
    await page.goto('/blog/sample-post-for-tests/');
    if (isMobile) await page.locator('header').getByRole('button', { name: 'Menu' }).click();
    await page.locator('a[hreflang="vi"]:visible').first().click();
    await expect(page).toHaveURL(/\/vi\/blog\/bai-mau-de-test\/$/);
  });
});
