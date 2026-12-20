import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { pagePath, warehousePath } from '../../web/src/lib/i18n/routes';

// SPEC R18 mục 7 và 15: không còn khung ước tính giá hay câu hứa giá tức thì;
// khối ước tính ở Home đổi thành "How WingX is different" / "WingX khác biệt thế nào".

const LOCALES = ['en', 'vi'] as const;
const pages = (l: (typeof LOCALES)[number]) => [
  pagePath('home', l),
  warehousePath('song-than-3', l),
  pagePath('tracking', l),
];

for (const l of LOCALES) {
  for (const url of pages(l)) {
    test(`${url}: không có khung ước tính giá`, async ({ page }) => {
      await page.goto(url);
      await expect(page.locator('#estimate')).toHaveCount(0);
      await expect(page.locator('output')).toHaveCount(0);
      await expect(page.locator('main input[type="number"]')).toHaveCount(0);
      await expect(page.getByLabel(/Area \(m²\)|Diện tích \(m²\)/)).toHaveCount(0);
    });
  }
}

test('Home: khối "How WingX is different" có 3 ý', async ({ page }) => {
  await page.goto(pagePath('home', 'en'));
  const block = page.getByRole('region', { name: 'How WingX is different' });
  await expect(block).toBeVisible();
  await expect(block.getByRole('heading', { level: 3 })).toHaveText([
    'Technology',
    'Total solution',
    'Connection',
  ]);
  await expect(block).toContainText('OMS');
  await expect(block.locator('img')).toHaveCount(3);
});

test('Home tiếng Việt: khối "WingX khác biệt thế nào" có 3 ý', async ({ page }) => {
  await page.goto(pagePath('home', 'vi'));
  const block = page.getByRole('region', { name: 'WingX khác biệt thế nào' });
  await expect(block).toBeVisible();
  await expect(block.getByRole('heading', { level: 3 })).toHaveText([
    'Công nghệ',
    'Giải pháp trọn gói',
    'Kết nối',
  ]);
  await expect(block).toContainText('OMS (Order Management System');
});

// Tìm chữ trong toàn bộ bản build (HTML, dữ liệu RSC, JS, sitemap): "Xong khi" của R18.
const BANNED = [
  /prices? instantly/i,
  /price shown instantly/i,
  /instant estimate/i,
  /estimate a price/i,
  /What would your space cost/i,
  /reference price/i,
  /Xem (giá ngay|ngay giá)/i,
  /Ước tính (nhanh|giá)/i,
  /giá tham khảo/i,
  /#estimate/,
];

const OUT = path.join(process.cwd(), 'web/out');
function* files(dir: string): Generator<string> {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* files(p);
    else if (/\.(html|txt|js|json|xml)$/.test(e.name)) yield p;
  }
}

test('bản build không còn câu hứa giá tức thì', () => {
  test.skip(test.info().project.name !== 'desktop', 'một lần là đủ');
  const hits: string[] = [];
  for (const f of files(OUT)) {
    const text = readFileSync(f, 'utf8');
    for (const re of BANNED) {
      if (re.test(text)) hits.push(`${path.relative(OUT, f)}: ${re}`);
    }
  }
  expect(hits).toEqual([]);
});
