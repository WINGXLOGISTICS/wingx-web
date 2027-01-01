#!/usr/bin/env node
// Tự báo trang đổi cho Bing bằng IndexNow sau mỗi lần đưa lên web thật (SPEC R25 mục 5).
// Cách dùng trong .github/workflows/deploy.yml và scripts/assemble-release.sh:
//   node scripts/indexnow.mjs files <release>             ghi file khóa và mã nội dung từng trang
//   node scripts/indexnow.mjs before <file>               tải mã nội dung của bản đang chạy
//   node scripts/indexnow.mjs submit <release> <file>     so hai bản, gửi trang đổi
// Địa chỉ web: NEXT_PUBLIC_SITE_URL.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Khóa IndexNow. Công khai theo đúng cách IndexNow hoạt động (file /<khóa>.txt ở gốc web), không phải bí mật. */
export const KEY = '4374a2fd6a2719cb94b78a4c5d20ffee';
/** File mã nội dung từng trang, nằm cạnh web để lần sau so. */
export const MANIFEST = 'page-hashes.json';
/** Đổi cách tính mã thì tăng số này: lần đầu sau đó không gửi gì, thay vì gửi cả web. */
const VERSION = 1;
const ENDPOINT = 'https://api.indexnow.org/indexnow';

const root = (site) => site.replace(/\/+$/, '');

/**
 * Chữ và link trong <main>. Bỏ script, style, chú thích, thanh điều hướng và danh sách tự sinh
 * (data-auto-list, ví dụ bài liên quan): thêm một bài mới không được tính là mọi bài khác đã đổi.
 */
export function mainText(html) {
  const main = /<main\b[^>]*>([\s\S]*)<\/main>/.exec(html);
  if (!main) throw new Error('Trang không có <main>');
  return main[1]
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|nav)\b[\s\S]*?<\/\1>/g, '')
    .replace(/<section\b[^>]*\sdata-auto-list\b[\s\S]*?<\/section>/g, '')
    .replace(/<a\b[^>]*?\shref="([^"]*)"[^>]*>/g, ' [$1] ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Mã nội dung của mọi trang trong sitemap.xml của bản build. */
export function pageHashes(out, site) {
  const xml = readFileSync(join(out, 'sitemap.xml'), 'utf8');
  const pages = {};
  for (const [, url] of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const file = join(out, url.slice(root(site).length), 'index.html');
    pages[url] = createHash('sha256')
      .update(mainText(readFileSync(file, 'utf8')))
      .digest('hex')
      .slice(0, 16);
  }
  return { v: VERSION, pages };
}

/** Trang đổi hoặc mới so với bản trước. Chưa có bản trước để so thì null. */
export function changedPages(before, after) {
  if (!before || before.v !== after.v || !before.pages) return null;
  return Object.keys(after.pages).filter((url) => before.pages[url] !== after.pages[url]);
}

export function writeFiles(out, site) {
  writeFileSync(join(out, `${KEY}.txt`), KEY);
  writeFileSync(join(out, MANIFEST), JSON.stringify(pageHashes(out, site)));
}

/** Mã nội dung của bản đang chạy; null nếu bản đó chưa có file này. */
export async function readLive(site, fetcher = fetch) {
  // ?t=: không lấy bản trong bộ nhớ đệm.
  const res = await fetcher(`${root(site)}/${MANIFEST}?t=${Date.now()}`, {
    signal: AbortSignal.timeout(20_000),
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Không đọc được ${MANIFEST}: HTTP ${res.status}`);
  return res.json();
}

/** Gửi danh sách trang. Không ném lỗi: gửi hỏng chỉ để cảnh báo. */
export async function submit({ site, urls, fetcher = fetch }) {
  const body = {
    host: new URL(site).host,
    key: KEY,
    keyLocation: `${root(site)}/${KEY}.txt`,
    urlList: urls,
  };
  try {
    const res = await fetcher(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(20_000),
    });
    return { ok: res.status === 200 || res.status === 202, status: `HTTP ${res.status}` };
  } catch (e) {
    return { ok: false, status: e.message };
  }
}

async function main([command, a, b]) {
  const site = process.env.NEXT_PUBLIC_SITE_URL;
  if (!site || !a) throw new Error('Cần NEXT_PUBLIC_SITE_URL và đường dẫn, xem đầu file.');
  if (command === 'files') return writeFiles(a, site);
  if (command === 'before') {
    const live = await readLive(site);
    if (live) writeFileSync(a, JSON.stringify(live));
    return console.log(live ? 'Đã đọc bản đang chạy.' : `Bản đang chạy chưa có ${MANIFEST}.`);
  }
  if (command !== 'submit' || !b) throw new Error(`Lệnh không hợp lệ: ${command}`);
  const json = (f) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null);
  const after = json(join(a, MANIFEST));
  if (!after) return console.log('Bản này không mở cho tìm kiếm: không gửi.');
  const urls = changedPages(json(b), after);
  if (!urls) return console.log('Chưa có bản trước để so: lần này không gửi.');
  if (!urls.length) return console.log('Không trang nào đổi nội dung: không gửi.');
  console.log(`${urls.length} trang đổi:\n${urls.join('\n')}`);
  const { ok, status } = await submit({ site, urls });
  console.log(
    ok
      ? `IndexNow đã nhận (${status}).`
      : `::warning::IndexNow không nhận (${status}). Gửi tay danh sách trên trong Bing Webmaster Tools, mục URL Submission.`,
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((e) => {
    console.error(`::warning::IndexNow: ${e.message}`);
    process.exit(1);
  });
}
