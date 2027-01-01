import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// SPEC R18 mục 3: trang Liên hệ (mẫu A). /api/contact.php được giả lập như quote.spec.ts
// (máy chủ e2e chỉ phục vụ file tĩnh). Không gửi tới máy chủ thật.

async function mockApi(page: Page, body: object = { ok: true, ref: 'LH-2612-0007' }) {
  const posted: string[] = [];
  await page.route('**/api/contact.php', async (route) => {
    posted.push(route.request().postData() ?? '');
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(body),
    });
  });
  return posted;
}

async function open(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState('networkidle');
  // Đợi form gắn JavaScript.
  await expect(page.locator('main form')).toHaveAttribute('novalidate', '');
}

const PAGES = [
  {
    path: '/lien-he/',
    other: '/en/contact/',
    h1: 'Liên hệ WingX Logistics',
    lead: /sớm nhất có thể/,
    nav: 'Liên hệ',
    footer: 'Chân trang',
    hotline: 'Hotline · Zalo',
    call: 'Gọi hotline',
    zalo: 'Nhắn Zalo',
    office: '22C Đồng Xoài, Phường Tân Bình',
    form: 'Cần hỗ trợ?',
  },
  {
    path: '/en/contact/',
    other: '/lien-he/',
    h1: 'Contact WingX Logistics',
    lead: /as soon as possible/,
    nav: 'Contact',
    footer: 'Footer',
    hotline: 'Hotline · Zalo',
    call: 'Call hotline',
    zalo: 'Chat on Zalo',
    office: '22C Dong Xoai, Tan Binh Ward',
    form: 'Need help?',
  },
];

for (const p of PAGES) {
  test(`${p.path}: thông tin, link menu và chân trang, hreflang`, async ({ page, isMobile }) => {
    await open(page, p.path);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(p.h1);
    await expect(page.getByText(p.lead).first()).toBeVisible();
    const main = page.locator('main');
    await expect(main.getByRole('link', { name: 'info@wingx-logistics.vn' })).toHaveAttribute(
      'href',
      'mailto:info@wingx-logistics.vn',
    );
    // Hotline và Zalo một dòng, một số (Nhi sửa mẫu A 20/12/2026).
    await expect(main.getByText(p.hotline, { exact: true })).toBeVisible();
    await expect(main.getByText('0389001004', { exact: true })).toBeVisible();
    await expect(main.getByRole('link', { name: p.call })).toHaveAttribute(
      'href',
      'tel:0389001004',
    );
    await expect(main.getByRole('link', { name: p.zalo })).toHaveAttribute(
      'href',
      'https://zalo.me/2893928297919693138',
    );
    await expect(main.locator('address')).toContainText(p.office);
    await expect(main.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute(
      'href',
      /linkedin\.com/,
    );
    await expect(main.getByRole('link', { name: 'Facebook' })).toHaveAttribute(
      'href',
      /facebook\.com/,
    );
    await expect(main.getByRole('heading', { name: p.form })).toBeVisible();

    // Menu chính (desktop) hoặc menu mobile, và chân trang.
    const header = page.locator('header');
    if (isMobile) await header.getByRole('button', { name: 'Menu' }).click();
    await expect(header.getByRole('link', { name: p.nav, exact: true })).toHaveAttribute(
      'href',
      p.path,
    );
    await expect(
      page
        .locator('footer')
        .getByRole('navigation', { name: p.footer })
        .getByRole('link', { name: p.nav }),
    ).toHaveAttribute('href', p.path);
    const lang = p.other.startsWith('/en/') ? 'en' : 'vi';
    await expect(
      page.locator(`link[rel="alternate"][hreflang="${lang}"][href$="${p.other}"]`),
    ).toHaveCount(1);
  });
}

// Hồ sơ Google trong tests/fixtures/home.json (SPEC R24 mục 2).
const PROFILE = 'https://www.google.com/maps?cid=1234567890123456789';

test('bản đồ: không tải Google Maps trước khi bấm', async ({ page }) => {
  const google: string[] = [];
  page.on('request', (r) => {
    if (/google\.|gstatic\./.test(new URL(r.url()).hostname)) google.push(r.url());
  });
  await page.route(/google\.com\/maps/, (route) =>
    route.fulfill({ status: 200, contentType: 'text/html', body: '<p>map</p>' }),
  );
  await open(page, '/lien-he/');
  await expect(page.locator('iframe')).toHaveCount(0);
  expect(google).toEqual([]);

  await page.getByRole('button', { name: 'Mở Google Maps' }).click();
  const frame = page.locator('iframe[title="Google Maps: văn phòng WingX Logistics"]');
  await expect(frame).toHaveAttribute('src', `${PROFILE}&output=embed`);
  const directions = page.getByRole('link', { name: 'Chỉ đường trên Google Maps' });
  await expect(directions).toBeFocused();
  await expect(directions).toHaveAttribute('href', PROFILE);
  // Khung loading=lazy: request tới Google có thể đến sau một nhịp.
  await frame.scrollIntoViewIfNeeded();
  await expect.poll(() => google.length).toBeGreaterThan(0);
});

test('form: thiếu ô thì báo lỗi, không gửi', async ({ page }) => {
  const posted = await mockApi(page);
  await open(page, '/en/contact/');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByText('Check the highlighted fields.')).toBeVisible();
  await expect(page.getByText('Enter your name.')).toBeVisible();
  await expect(page.getByText('Choose a topic.')).toBeVisible();
  await expect(page.getByLabel('Full name')).toBeFocused();
  await expect(page.getByLabel('Full name')).toHaveAttribute('aria-invalid', 'true');
  // Công ty, điện thoại không bắt buộc.
  await expect(page.getByLabel(/Company/)).not.toHaveAttribute('aria-invalid', 'true');

  await page.getByLabel('Full name').fill('Tran Thi B');
  await page.getByLabel('Email').fill('b@btrading');
  await page.getByLabel(/Phone/).fill('12');
  await expect(page.getByText('Enter your name.')).toBeHidden();
  await expect(page.getByText('Enter a valid email', { exact: false })).toBeVisible();
  await expect(page.getByText('Enter a valid phone number', { exact: false })).toBeVisible();
  expect(posted).toEqual([]);
});

test('form: gửi được (máy chủ giả), hiện lời xác nhận', async ({ page }) => {
  const posted = await mockApi(page);
  await open(page, '/lien-he/');
  await page.getByLabel('Họ tên').fill('Trần Thị B');
  await page.getByLabel(/^Công ty/).fill('B Trading');
  await page.getByLabel('Email').fill('b@btrading.vn');
  await page.getByLabel('Hỗ trợ đơn hàng').check();
  await page.getByLabel('Nội dung').fill('Đơn WX-2026-0142 giao chậm, nhờ kiểm tra giúp.');
  await page.getByRole('button', { name: 'Gửi tin nhắn' }).click();
  await expect(page.getByRole('heading', { name: 'Cảm ơn Trần Thị B.' })).toBeFocused();
  await expect(page.getByText('WingX sẽ liên hệ lại sớm nhất có thể.')).toBeVisible();
  await expect(page.getByText('MÃ TIN NHẮN LH-2612-0007')).toBeVisible();
  expect(posted).toHaveLength(1);
  for (const part of ['name="topic"', 'order-support', 'name="lang"', 'vi', 'name="started_at"'])
    expect(posted[0]).toContain(part);

  await page.getByRole('button', { name: 'Gửi tin nhắn khác' }).click();
  await expect(page.getByLabel('Họ tên')).toHaveValue('');
});

test('form: máy chủ từ chối captcha thì nhắc tải lại hoặc email', async ({ page }) => {
  await mockApi(page, { ok: false, error: 'captcha' });
  await open(page, '/en/contact/');
  await page.getByLabel('Full name').fill('Tran Thi B');
  await page.getByLabel('Email').fill('b@btrading.vn');
  await page.getByLabel('Quote').check();
  await page.getByLabel('Message').fill('Need 200 m² in Binh Duong.');
  await page.getByRole('button', { name: 'Send message' }).click();
  const alert = page.locator('main [role="alert"]');
  await expect(alert).toContainText('security check');
  await expect(alert).toContainText('info@wingx-logistics.vn');
});

test('không có JavaScript: form gửi thẳng tới /api/contact.php', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto('/lien-he/');
  await expect(page.locator('main form')).toHaveAttribute('action', '/api/contact.php');
  await expect(page.locator('main form')).toHaveAttribute('method', 'post');
  // Nút bản đồ là link mở hồ sơ WingX trên Google Maps ở tab mới.
  await expect(page.getByRole('link', { name: 'Mở Google Maps' })).toHaveAttribute('href', PROFILE);
  for (const path of [
    '/lien-he/da-gui/',
    '/lien-he/loi/',
    '/en/contact/sent/',
    '/en/contact/error/',
  ]) {
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(
      page.getByRole('link', { name: /Liên hệ|Contact|tin nhắn|message/ }).first(),
    ).toBeVisible();
  }
  await ctx.close();
});

test('bố cục: hai cột bằng nhau, đáy cột trái thẳng đáy form (1440 px)', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'chỉ desktop');
  await open(page, '/lien-he/');
  const box = (sel: string) => page.locator(sel).first().boundingBox();
  const left = (await box('main [aria-label="Kênh liên hệ WingX"]'))!;
  const map = (await box('main [aria-label="Bản đồ tới văn phòng WingX"]'))!;
  const form = (await page.locator('main form').locator('..').boundingBox())!;
  expect(Math.abs(left.width - form.width)).toBeLessThanOrEqual(1);
  expect(Math.abs(map.y + map.height - (form.y + form.height))).toBeLessThanOrEqual(1);
  expect(map.height).toBeGreaterThanOrEqual(260);
});

test('bố cục 390 px: thông tin, bản đồ, rồi form', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'chỉ mobile');
  await open(page, '/en/contact/');
  const y = async (sel: string) => (await page.locator(sel).first().boundingBox())!.y;
  const info = await y('main [aria-label="How to reach WingX"]');
  const map = await y('main [aria-label="Map to the WingX office"]');
  const form = await y('main form');
  expect(info).toBeLessThan(map);
  expect(map).toBeLessThan(form);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test.describe('axe: không lỗi serious hoặc critical', () => {
  for (const path of ['/lien-he/', '/en/contact/']) {
    for (const width of [390, 768, 1440]) {
      test(`${path} ở ${width} px`, async ({ page, isMobile }) => {
        test.skip(isMobile, 'đổi khổ trên dự án desktop');
        await page.setViewportSize({ width, height: 900 });
        await open(page, path);
        const { violations } = await new AxeBuilder({ page }).analyze();
        const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
        expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual([]);
      });
    }
  }
});
