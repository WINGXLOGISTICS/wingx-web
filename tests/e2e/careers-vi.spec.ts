import { expect, test } from '@playwright/test';

// SPEC R15 mục 10: bản tiếng Việt của Tuyển dụng. Fixture: Intern có đủ chữ tiếng Việt,
// Senior chỉ có chữ tiếng Anh (dùng tạm khi chưa dịch).

const PAIRS = [
  ['/careers/', '/vi/tuyen-dung/'],
  ['/careers/marketing-intern/', '/vi/tuyen-dung/marketing-intern/'],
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
      for (const html of [viHtml, enHtml]) {
        expect(alt(html, 'en')).toBe(en);
        expect(alt(html, 'vi')).toBe(vi);
      }
    });
  }

  test('sitemap có trang tuyển dụng tiếng Việt', async ({ request }) => {
    const xml = await (await request.get('/sitemap.xml')).text();
    for (const [, vi] of PAIRS) expect(xml).toContain(`${vi}</loc>`);
  });

  test('JobPosting của trang tiếng Việt trỏ về địa chỉ tiếng Việt', async ({ request }) => {
    const html = await (await request.get('/vi/tuyen-dung/marketing-intern/')).text();
    expect(html).toContain('"@type":"JobPosting"');
    expect(html).toMatch(/"url":"https?:\/\/[^"]+\/vi\/tuyen-dung\/marketing-intern\/"/);
  });
});

test('menu bản tiếng Việt dẫn tới /vi/tuyen-dung/', async ({ page, isMobile }) => {
  await page.goto('/vi/');
  if (isMobile) await page.locator('header').getByRole('button', { name: 'Menu' }).click();
  await expect(page.getByRole('link', { name: 'Tuyển dụng' }).first()).toHaveAttribute(
    'href',
    '/vi/tuyen-dung/',
  );
});

test('trang danh sách tiếng Việt: chữ, thẻ vị trí, 5 bước', async ({ page }) => {
  await page.goto('/vi/tuyen-dung/');
  await expect(page.locator('h1')).toHaveText(
    'Cùng WingX định hình tương lai logistics cho doanh nghiệp vừa và nhỏ.',
  );
  await expect(
    page.getByRole('region', { name: 'Đội nhỏ, việc lớn, phát triển nhanh.' }),
  ).toContainText('Làm việc trực tiếp với CEO');
  const intern = page.locator('article', { hasText: 'Thực tập sinh Marketing' });
  await expect(intern.locator('[data-chip]').first()).toHaveText(/Toàn thời gian/i);
  await expect(intern.getByRole('link', { name: /Xem mô tả đầy đủ/ })).toHaveAttribute(
    'href',
    '/vi/tuyen-dung/marketing-intern/',
  );
  // Vị trí chưa dịch: dùng tạm chữ tiếng Anh, không mất khỏi trang.
  await expect(page.locator('article', { hasText: 'Senior Marketing Executive' })).toBeVisible();
  await expect(page.locator('section', { has: page.locator('#steps') })).toContainText(
    'Trao đổi qua điện thoại',
  );
});

test('nút EN | VI chuyển đúng trang vị trí, hai chiều', async ({ page, isMobile }) => {
  await page.goto('/careers/marketing-intern/');
  if (isMobile) await page.locator('header').getByRole('button', { name: 'Menu' }).click();
  await page.locator('a[hreflang="vi"]:visible').first().click();
  await expect(page).toHaveURL(/\/vi\/tuyen-dung\/marketing-intern\/$/);
  await expect(page.locator('h1')).toHaveText('Thực tập sinh Marketing');
  if (isMobile) await page.locator('header').getByRole('button', { name: 'Menu' }).click();
  await page.locator('a[hreflang="en"]:visible').first().click();
  await expect(page).toHaveURL(/\/careers\/marketing-intern\/$/);
});

test('trang vị trí tiếng Việt: mục, form trong popup gửi lang=vi', async ({ page }) => {
  await page.goto('/vi/tuyen-dung/marketing-intern/');
  await expect(page.getByRole('heading', { name: 'Bạn sẽ làm' })).toBeVisible();
  await page.getByRole('link', { name: 'Ứng tuyển vị trí này' }).click();
  const dialog = page.getByRole('dialog', { name: 'Ứng tuyển Thực tập sinh Marketing' });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('input[name="lang"]')).toHaveValue('vi');
  await expect(dialog.getByLabel('Họ và tên')).toBeVisible();
  await expect(dialog.locator('option[value="A friend"]')).toHaveText('Bạn bè giới thiệu');
  await dialog.getByRole('button', { name: 'Gửi hồ sơ' }).click();
  await expect(dialog.getByText('Nhập họ và tên của bạn.')).toBeVisible();
});

test('trang đã gửi và trang lỗi tiếng Việt', async ({ page }) => {
  await page.goto('/vi/tuyen-dung/da-gui/?id=UV-2612-0001');
  await expect(
    page.getByRole('heading', { name: 'Chúng tôi đã nhận hồ sơ của bạn' }),
  ).toBeVisible();
  await expect(page.getByText('UV-2612-0001')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Xem vị trí khác' })).toHaveAttribute(
    'href',
    '/vi/tuyen-dung/',
  );
  await page.goto('/vi/tuyen-dung/loi/');
  await expect(page.getByRole('heading', { name: 'Nếu có trục trặc' })).toBeVisible();
});
