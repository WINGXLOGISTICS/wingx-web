import { expect, test, type Page } from '@playwright/test';

// SPEC R12 Đợt 1: form gửi kèm nguồn của khách (UTM, trang vào đầu tiên, tên miền dẫn tới).
// /api/lead.php được giả lập như quote.spec.ts.

async function mockApi(page: Page) {
  const posted: string[] = [];
  await page.route('**/api/lead.php', async (route) => {
    posted.push(route.request().postData() ?? '');
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ ok: true, ref: 'WX-2026-0007' }),
    });
  });
  return posted;
}

async function sendWarehouseQuote(page: Page) {
  await expect(page.locator('form')).toHaveAttribute('novalidate', '');
  await page.getByLabel(/Warehouse only/).check();
  await page.getByLabel('Area (m²)').fill('200');
  await page.getByLabel('Duration (months)').fill('6');
  await page.getByLabel('Full name').fill('Tran Thi B');
  await page.getByLabel('Company').fill('B Trading');
  await page.getByLabel('Phone').fill('0903 456 218');
  await page.getByLabel('Work email').fill('b@btrading.vn');
  await page.getByLabel(/I agree that WingX Logistics stores/).check();
  await page.getByRole('button', { name: 'Send request' }).click();
  await expect(page.getByText('REFERENCE WX-2026-0007')).toBeVisible();
}

const field = (name: string, value: string) => `name="${name}"\r\n\r\n${value}\r\n`;

test('vào thẳng /quote/ từ link có UTM: gửi kèm UTM, trang đầu tiên và tên miền dẫn tới', async ({
  page,
}) => {
  const posted = await mockApi(page);
  await page.goto('/en/quote/?utm_source=linkedin&utm_medium=social&utm_campaign=tet-2027', {
    referer: 'https://chatgpt.com/c/abc',
  });
  await sendWarehouseQuote(page);
  const body = posted[0]!;
  expect(body).toContain(field('utm_source', 'linkedin'));
  expect(body).toContain(field('utm_medium', 'social'));
  expect(body).toContain(field('utm_campaign', 'tet-2027'));
  expect(body).toContain(field('landing_page', '/en/quote/'));
  expect(body).toContain(field('referrer_host', 'chatgpt.com'));
});

test('giữ nguồn của trang vào đầu tiên khi khách đi sang trang khác', async ({ page }) => {
  const posted = await mockApi(page);
  await page.goto('/en/?utm_source=zalo&utm_medium=message', { referer: 'https://zalo.me/' });
  await page.waitForLoadState('networkidle');
  await page.goto('/en/quote/?utm_source=email');
  await sendWarehouseQuote(page);
  const body = posted[0]!;
  expect(body).toContain(field('utm_source', 'zalo'));
  expect(body).toContain(field('utm_medium', 'message'));
  expect(body).toContain(field('utm_campaign', ''));
  expect(body).toContain(field('landing_page', '/en/'));
  expect(body).toContain(field('referrer_host', 'zalo.me'));
});

test('không có nguồn: các ô gửi rỗng', async ({ page }) => {
  const posted = await mockApi(page);
  await page.goto('/en/quote/');
  await sendWarehouseQuote(page);
  const body = posted[0]!;
  expect(body).toContain(field('utm_source', ''));
  expect(body).toContain(field('referrer_host', ''));
  expect(body).toContain(field('landing_page', '/en/quote/'));
});

test('không cookie, không localStorage', async ({ page, context }) => {
  await page.goto('/en/?utm_source=zalo');
  await page.waitForLoadState('networkidle');
  expect(await context.cookies()).toEqual([]);
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
});

test('tắt JavaScript: form vẫn có các ô nguồn, để trống', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/en/quote/?utm_source=linkedin');
  for (const name of [
    'utm_source',
    'utm_medium',
    'utm_campaign',
    'landing_page',
    'referrer_host',
  ]) {
    await expect(page.locator(`form input[type="hidden"][name="${name}"]`)).toHaveValue('');
  }
  await context.close();
});
