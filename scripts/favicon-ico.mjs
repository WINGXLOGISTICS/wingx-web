// Dựng web/public/favicon.ico (16, 32, 48 px, nền trong suốt) từ web/public/favicon.svg.
// Chạy sau npm run sync:design: node scripts/favicon-ico.mjs (cần Chrome cho Playwright).
import { chromium } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';

const SIZES = [16, 32, 48];
const svg = readFileSync('web/public/favicon.svg', 'utf8');
const browser = await chromium.launch({ channel: 'chrome' });
const pngs = [];
for (const n of SIZES) {
  const page = await browser.newPage({ viewport: { width: n, height: n } });
  await page.setContent(
    `<html><body style="margin:0">${svg.replace('<svg ', `<svg width="${n}" height="${n}" `)}</body></html>`,
  );
  pngs.push(await page.screenshot({ omitBackground: true, type: 'png' }));
}
await browser.close();

// ICO chứa PNG: đầu 6 byte, mỗi ảnh 16 byte mô tả, rồi tới dữ liệu PNG.
const head = Buffer.alloc(6 + 16 * pngs.length);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(pngs.length, 4);
let offset = head.length;
pngs.forEach((png, i) => {
  const e = 6 + 16 * i;
  head.writeUInt8(SIZES[i], e);
  head.writeUInt8(SIZES[i], e + 1);
  head.writeUInt16LE(1, e + 4);
  head.writeUInt16LE(32, e + 6);
  head.writeUInt32LE(png.length, e + 8);
  head.writeUInt32LE(offset, e + 12);
  offset += png.length;
});
writeFileSync('web/public/favicon.ico', Buffer.concat([head, ...pngs]));
console.log('web/public/favicon.ico');
