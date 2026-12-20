import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { pagePath } from '../../web/src/lib/i18n/routes';

// SPEC R18 mục 6, 12, 13, 14, 21, 22, 23: nội dung mới, cả bản Anh và bản Việt.

test('Home: hero, "All services – One invoice", "deliver"', async ({ page }) => {
  await page.goto(pagePath('home', 'en'));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Omni-channel Delivery – Tailored for you, run on one platform',
  );
  await expect(page.getByText('One warehouse. One inventory. Every sales channel.')).toBeVisible();
  for (const h of [
    'All services – One invoice',
    'Store it, deliver it, with one team.',
    'We store and deliver',
  ]) {
    await expect(page.getByRole('heading', { name: h })).toBeVisible();
  }
  const text = await page.locator('main').innerText();
  expect(text).not.toMatch(/\bmov(e|es|ing)\b/i);
  expect(text).not.toMatch(/three (vendors|services)/i);
});

test('Home tiếng Việt: hero, "Mọi dịch vụ – Một hóa đơn", "giao hàng"', async ({ page }) => {
  await page.goto(pagePath('home', 'vi'));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Giao hàng đa kênh – Thiết kế riêng cho bạn, quản lý trên một nền tảng',
  );
  await expect(page.getByText('Một kho, một tồn kho, giao cho mọi kênh bán')).toBeVisible();
  for (const h of [
    'Mọi dịch vụ – Một hóa đơn',
    'Lưu kho và giao hàng, chỉ với một đội.',
    'Chúng tôi lưu kho và giao hàng',
  ]) {
    await expect(page.getByRole('heading', { name: h })).toBeVisible();
  }
  expect(await page.locator('main').innerText()).not.toMatch(/Ba nhà cung cấp|chở gì/);
});

test('About: đối tác chiến lược, cam kết khẳng định', async ({ page }) => {
  await page.goto(pagePath('about', 'en'));
  await expect(page.getByText('How WingX works')).toBeVisible();
  await expect(page.getByRole('heading', { name: /strategic partner/i })).toBeVisible();
  await expect(page.getByText(/partner warehouse operators and carriers/)).toBeVisible();
  await expect(page.getByRole('heading', { name: 'We commit to what we do best.' })).toBeVisible();
  const text = await page.locator('main').innerText();
  expect(text).not.toMatch(/do not own warehouses|cannot do yet|honest/i);

  await page.goto(pagePath('about', 'vi'));
  await expect(page.getByRole('heading', { name: /đối tác chiến lược/i })).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Chúng tôi cam kết những gì chúng tôi làm tốt nhất.' }),
  ).toBeVisible();
  expect(await page.locator('main').innerText()).not.toMatch(/không sở hữu kho|chưa làm được/i);
});

for (const l of ['en', 'vi'] as const) {
  const t = {
    en: {
      hero: 'All services – One invoice',
      customs: 'Customs clearance',
      haulage: 'Container haulage from port to warehouse',
    },
    vi: {
      hero: 'Mọi dịch vụ – Một hóa đơn',
      customs: 'Thủ tục hải quan',
      haulage: 'Kéo container từ cảng về kho',
    },
  }[l];

  test(`Trọn gói (${l}): hero mới, có thủ tục hải quan và kéo container`, async ({ page }) => {
    await page.goto(pagePath('allInOne', l));
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(t.hero);
    await expect(page.getByRole('heading', { name: t.customs, exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: t.haulage, exact: true })).toBeVisible();
    expect(await page.locator('main').innerText()).not.toMatch(/Three services|Ba dịch vụ/);
  });

  test(`Trang kho (${l}): khối Trọn gói có hải quan và kéo container`, async ({ page }) => {
    await page.goto(pagePath('warehouse', l));
    const plans = page.locator('main').getByText(t.haulage);
    await expect(plans.first()).toBeVisible();
  });
}

test('Tracking: tra cứu theo số vận đơn, sắp ra mắt, không gửi mã đi đâu', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (r) => requests.push(r.url()));
  await page.goto(pagePath('tracking', 'en'));
  await page.waitForLoadState('networkidle');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Track by bill number');
  await expect(page.getByText('Coming soon', { exact: true })).toBeVisible();
  const input = page.getByLabel('Bill or container number');
  const before = requests.length;
  await input.fill('WX-2026-0142');
  await page.getByRole('button', { name: 'Track' }).click();
  await expect(page.locator('main').getByRole('alert')).toContainText(
    'Online tracking by bill number is coming soon',
  );
  await expect(page.getByRole('link', { name: 'Email about WX-2026-0142' })).toBeVisible();
  await input.fill('abc');
  await page.getByRole('button', { name: 'Track' }).click();
  await expect(page.locator('main').getByRole('alert')).toContainText(
    'This does not look like a bill',
  );
  expect(requests.slice(before)).toEqual([]);

  await page.goto(pagePath('tracking', 'vi'));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tra cứu theo số vận đơn');
  await expect(page.getByText('Sắp ra mắt', { exact: true })).toBeVisible();
  await expect(page.getByLabel('Số vận đơn hoặc số container')).toBeVisible();
});

// Giọng văn khẳng định trên toàn web (mục 6): tìm chữ trong bản build.
const NEGATIVE = [
  /cannot do yet/i,
  /an honest list/i,
  /do not own warehouses/i,
  /Not supported\. We tell you/i,
  /chưa làm được/i,
  /nói thật những gì/i,
  /không sở hữu kho/i,
  /Chưa nhận\. WingX nói rõ/i,
];

const OUT = path.join(process.cwd(), 'web/out');
function* htmlFiles(dir: string): Generator<string> {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* htmlFiles(p);
    else if (e.name.endsWith('.html')) yield p;
  }
}

test('bản build không còn câu "chưa làm được" kiểu tiêu cực', () => {
  test.skip(test.info().project.name !== 'desktop', 'một lần là đủ');
  const hits: string[] = [];
  for (const f of htmlFiles(OUT)) {
    const text = readFileSync(f, 'utf8');
    for (const re of NEGATIVE) if (re.test(text)) hits.push(`${path.relative(OUT, f)}: ${re}`);
  }
  expect(hits).toEqual([]);
});
