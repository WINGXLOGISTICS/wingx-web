// Sinh ảnh chia sẻ link chung web/public/og.png (1200×630). SPEC R8 Đợt 1, mục 1.
// Màu, font lấy từ packages/ui/tokens.css; logo và Ghost X lấy từ web/public. Sửa chữ ở đây rồi chạy lại:
//   node scripts/og-image.mjs
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = (p) => pathToFileURL(path.join(root, p)).href;

const headline = 'Your goods arrive. We handle the rest.';
const subline = 'Warehousing and transport in Ho Chi Minh City and Dong Nai';

const html = `<!doctype html>
<html><head><meta charset="utf-8">
<link rel="stylesheet" href="${file('packages/ui/tokens.css')}">
<style>
  html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; }
  body {
    position: relative; box-sizing: border-box; padding: 72px 80px;
    background: var(--wx-midnight-100); color: #fff; font-family: var(--font-sans);
    display: flex; flex-direction: column; justify-content: space-between;
  }
  .logo { width: 260px; height: auto; }
  h1 { margin: 0; max-width: 760px; font-size: 68px; line-height: 1.08; font-weight: 600; letter-spacing: -0.02em; }
  p { margin: 28px 0 0; max-width: 820px; font-size: 28px; line-height: 1.35; color: var(--wx-midnight-20); }
  .bar { width: 72px; height: 6px; background: var(--wx-orange-100); margin-bottom: 32px; }
  .ghost { position: absolute; right: -40px; bottom: -70px; width: 430px; opacity: 0.12; filter: invert(1); }
</style></head>
<body>
  <img class="ghost" src="${file('web/public/ghost-x.svg')}" alt="">
  <img class="logo" src="${file('web/public/logo-reversed.svg')}" alt="">
  <div><div class="bar"></div><h1>${headline}</h1><p>${subline}</p></div>
</body></html>`;

const dir = await mkdtemp(path.join(tmpdir(), 'wingx-og-'));
const page_ = path.join(dir, 'og.html');
await writeFile(page_, html);
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.goto(pathToFileURL(page_).href);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(root, 'web/public/og.png') });
} finally {
  await browser.close();
  await rm(dir, { recursive: true, force: true });
}
console.log('web/public/og.png');
