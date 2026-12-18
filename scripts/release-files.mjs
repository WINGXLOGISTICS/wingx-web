#!/usr/bin/env node
// Ghép .htaccess và robots.txt cho bản tải lên, theo môi trường và trạng thái ra mắt (SPEC R7).
// Dùng: node scripts/release-files.mjs staging|production <thư mục release>
//   SITE_INDEXABLE=true  web thật đã ra mắt: bỏ mật khẩu và noindex, robots.txt trỏ sitemap.
//   NEXT_PUBLIC_SITE_URL địa chỉ gốc, dùng cho dòng Sitemap.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HOSTING = join(dirname(fileURLToPath(import.meta.url)), '..', 'hosting');
const read = (name) => readFileSync(join(HOSTING, name), 'utf8').trimEnd();
const BLOCK_ALL = 'User-agent: *\nDisallow: /\n';

/** @param {{ target: string, indexable: boolean, siteUrl: string }} o */
export function releaseFiles({ target, indexable, siteUrl }) {
  if (target !== 'staging' && target !== 'production') throw new Error(`Sai môi trường: ${target}`);
  // Staging không bao giờ được index, dù biến có bật nhầm.
  const open = target === 'production' && indexable;
  const parts = [
    ...(target === 'production' && !open ? ['prelaunch.htaccess'] : []),
    `${target}.htaccess`,
    'common.htaccess',
  ];
  const htaccess = parts.map(read).join('\n\n') + '\n';
  const robots = open
    ? `User-agent: *\nAllow: /\nDisallow: /studio/\nDisallow: /api/\n\nSitemap: ${siteUrl.replace(/\/+$/, '')}/sitemap.xml\n`
    : BLOCK_ALL;
  return { htaccess, robots };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [target, out] = process.argv.slice(2);
  if (!out) throw new Error('Dùng: node scripts/release-files.mjs staging|production <thư mục>');
  const indexable = process.env.SITE_INDEXABLE === 'true';
  const f = releaseFiles({ target, indexable, siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? '' });
  if (indexable && target === 'production' && !process.env.NEXT_PUBLIC_SITE_URL) {
    throw new Error('Thiếu NEXT_PUBLIC_SITE_URL cho dòng Sitemap.');
  }
  writeFileSync(join(out, '.htaccess'), f.htaccess);
  writeFileSync(join(out, 'robots.txt'), f.robots);
  console.log(
    `${target}: ${indexable && target === 'production' ? 'đã ra mắt (mở index)' : 'chưa mở index'}`,
  );
}
