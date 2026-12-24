import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// SPEC R22: trang /khong-dem/ để máy của WingX không bị Umami đếm.
const URL = '/khong-dem/';
const KEY = 'umami.disabled';

const flag = (page: Page) => page.evaluate((k) => localStorage.getItem(k), KEY);
const status = (page: Page) => page.getByRole('status');

test('mặc định: đang được đếm, chỉ mở trang thì không lưu gì', async ({ page }) => {
  await page.goto(URL);
  await expect(status(page)).toHaveText('Máy này đang được đếm');
  await expect(page.getByRole('button')).toHaveText('Không đếm máy này');
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
});

test('bấm tắt: có dấu, giữ nguyên khi mở lại và ở trang khác của web', async ({ page }) => {
  await page.goto(URL);
  await page.getByRole('button', { name: 'Không đếm máy này' }).click();
  await expect(status(page)).toHaveText('Máy này không bị đếm');
  await expect(page.getByRole('button')).toHaveText('Đếm lại máy này');
  await page.reload();
  await expect(status(page)).toHaveText('Máy này không bị đếm');
  await page.goto('/');
  // Umami chỉ xem dấu có giá trị hay không, giá trị nào cũng là tắt.
  expect(await flag(page)).toBeTruthy();
});

test('bấm bật lại: xóa hẳn dấu', async ({ page }) => {
  await page.goto(URL);
  await page.getByRole('button', { name: 'Không đếm máy này' }).click();
  await page.getByRole('button', { name: 'Đếm lại máy này' }).click();
  await expect(status(page)).toHaveText('Máy này đang được đếm');
  // Để lại "0" hay "false" thì Umami vẫn tắt, nên phải xóa.
  expect(await flag(page)).toBeNull();
  await page.reload();
  await expect(status(page)).toHaveText('Máy này đang được đếm');
});

test('trình duyệt chặn localStorage: nói chưa đổi được, không có nút', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('blocked', 'SecurityError');
      },
    });
  });
  await page.goto(URL);
  await expect(status(page)).toHaveText('Chưa đổi được trên trình duyệt này');
  await expect(page.getByRole('button')).toHaveCount(0);
});

test('đọc được nhưng không lưu được: vẫn báo đang đếm và nói chưa đổi được', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('full', 'QuotaExceededError');
    };
  });
  await page.goto(URL);
  await page.getByRole('button', { name: 'Không đếm máy này' }).click();
  await expect(status(page)).toHaveText('Máy này đang được đếm');
  await expect(page.getByRole('alert')).toContainText('Chưa đổi được');
});

test.describe('tắt JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('nói chưa đổi được, không có nút', async ({ page }) => {
    await page.goto(URL);
    await expect(status(page)).toHaveText('Chưa đổi được trên trình duyệt này');
    await expect(page.getByRole('button')).toHaveCount(0);
  });
});

test('noindex, không menu, không chân trang, không gọi ra ngoài', async ({ page, baseURL }) => {
  const outside: string[] = [];
  page.on('request', (r) => {
    if (!r.url().startsWith(baseURL!)) outside.push(r.url());
  });
  await page.goto(URL);
  await page.getByRole('button').click();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  await expect(page.locator('script[src], header, nav, footer')).toHaveCount(0);
  expect(outside).toEqual([]);
});

const OUT = path.join(process.cwd(), 'web/out');
test('không trang nào, sitemap hay robots.txt nhắc tới địa chỉ này', () => {
  test.skip(test.info().project.name !== 'desktop', 'một lần là đủ');
  const files = readdirSync(OUT, { recursive: true, encoding: 'utf8' })
    .filter((f) => /\.(html|xml|txt|js)$/.test(f))
    .filter((f) => f !== path.join('khong-dem', 'index.html'));
  expect(files).toContain('sitemap.xml');
  const hits = files.filter((f) => readFileSync(path.join(OUT, f), 'utf8').includes('khong-dem'));
  expect(hits).toEqual([]);
});

test('không có lỗi axe serious hoặc critical, không tràn ngang', async ({ page }) => {
  await page.goto(URL);
  const { violations } = await new AxeBuilder({ page }).analyze();
  const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
  const over = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(over).toBe(0);
});
