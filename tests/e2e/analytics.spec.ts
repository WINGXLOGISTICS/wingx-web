import { expect, test, type Page } from '@playwright/test';

const URL = '/en/blog/sample-post-for-tests/';

// SPEC R12 Đợt 2: sự kiện Umami. Bản e2e là môi trường local nên không tải script Umami;
// test gắn một window.umami giả để ghi lại các lần gọi.

type Call = [string, Record<string, string>?];
const ALLOWED: Record<string, string[]> = {
  lead_submitted: ['service'],
  quote_start: ['service'],
  form_error: ['fields'],
  contact_click: ['channel', 'place'],
  estimate_used: [],
  blog_read: ['slug'],
};

async function fakeUmami(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __calls: unknown[]; umami: unknown };
    w.__calls = [];
    w.umami = { track: (...a: unknown[]) => w.__calls.push(a) };
  });
}
const calls = (page: Page) =>
  page.evaluate(() => (window as unknown as { __calls: Call[] }).__calls);

/** Mọi lần gọi: tên trong danh sách, chỉ có khóa được phép, không có dữ liệu cá nhân. */
function expectClean(list: Call[]) {
  for (const [name, data] of list) {
    expect(Object.keys(ALLOWED)).toContain(name);
    for (const k of Object.keys(data ?? {})) expect(ALLOWED[name]).toContain(k);
    expect(JSON.stringify(data ?? {})).not.toMatch(/Tran Thi B|btrading|0903|B Trading/);
  }
}

test('web không phải production: không tải script Umami', async ({ page }) => {
  await page.goto('/en/');
  await expect(page.locator('script[src*="umami"]')).toHaveCount(0);
});

test('bảng giá ước tính: estimate_used một lần mỗi lần tải trang', async ({ page }) => {
  await fakeUmami(page);
  await page.goto('/en/');
  const area = page.getByLabel('Area (m²)');
  await area.fill('300');
  await area.fill('400');
  expect((await calls(page)).filter(([n]) => n === 'estimate_used')).toEqual([['estimate_used']]);
});

test('bấm email ở chân trang: contact_click', async ({ page }) => {
  await fakeUmami(page);
  await page.goto('/en/');
  await page
    .locator('footer a[href^="mailto:"]')
    .first()
    .evaluate((a) => {
      a.addEventListener('click', (e) => e.preventDefault());
      (a as HTMLElement).click();
    });
  expect(await calls(page)).toContainEqual([
    'contact_click',
    { channel: 'email', place: 'footer' },
  ]);
});

test('form báo giá: quote_start, form_error, lead_submitted, không dữ liệu cá nhân', async ({
  page,
}) => {
  await fakeUmami(page);
  await page.route('**/api/lead.php', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ ok: true, ref: 'WX-2026-0007' }),
    }),
  );
  await page.goto('/en/quote/');
  await expect(page.locator('form')).toHaveAttribute('novalidate', '');
  await page.getByLabel(/Warehouse only/).check();
  await page.getByLabel('Area (m²)').fill('200');
  await page.getByRole('button', { name: 'Send request' }).click();
  await page.getByLabel('Duration (months)').fill('6');
  await page.getByLabel('Full name').fill('Tran Thi B');
  await page.getByLabel('Company').fill('B Trading');
  await page.getByLabel('Phone').fill('0903 456 218');
  await page.getByLabel('Work email').fill('b@btrading.vn');
  await page.getByLabel(/I agree that WingX Logistics stores/).check();
  await page.getByRole('button', { name: 'Send request' }).click();
  await expect(page.getByText('REFERENCE WX-2026-0007')).toBeVisible();

  const list = await calls(page);
  expectClean(list);
  expect(list.filter(([n]) => n === 'quote_start')).toEqual([
    ['quote_start', { service: 'warehouse' }],
  ]);
  const err = list.find(([n]) => n === 'form_error');
  expect(err?.[1]?.fields).toContain('wh_months');
  expect(list.at(-1)).toEqual(['lead_submitted', { service: 'warehouse' }]);
});

test('đọc tới cuối bài blog: blog_read một lần', async ({ page }) => {
  await fakeUmami(page);
  await page.goto(URL);
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect
    .poll(async () => (await calls(page)).filter(([n]) => n === 'blog_read'))
    .toHaveLength(1);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(300);
  const read = (await calls(page)).filter(([n]) => n === 'blog_read');
  expect(read).toHaveLength(1);
  expect(read[0]![1]!.slug).toBeTruthy();
});
