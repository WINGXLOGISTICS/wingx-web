#!/usr/bin/env node
// Kiểm tra bot tìm kiếm và bot AI có vào được web không (SPEC R10, mục 1).
// Dùng: node scripts/check-bots.mjs [địa chỉ gốc]   (mặc định https://wingx-logistics.vn)
// Bot nào nhận mã khác 200 thì thoát lỗi. Danh sách bot: api/bots.json.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

/** @type {{ name: string, ua: string }[]} */
export const BOTS = JSON.parse(readFileSync(join(ROOT, 'api', 'bots.json'), 'utf8')).bots;

/** Trang chủ, 1 trang kho, 1 bài blog. */
// SPEC R18 mục 2: bản Việt ở gốc, bản Anh dưới /en/.
export const PATHS = ['/', '/kho-bai/song-than-3/', '/blog/', '/en/', '/en/warehouse/song-than-3/'];

/**
 * @param {{ base: string, paths?: string[], bots?: typeof BOTS, fetchFn?: Function }} o
 */
export async function checkBots({ base, paths = PATHS, bots = BOTS, fetchFn = fetch }) {
  const root = base.replace(/\/+$/, '');
  const rows = [];
  for (const bot of bots) {
    for (const p of paths) {
      const url = root + p;
      let status;
      try {
        const res = await fetchFn(url, { headers: { 'User-Agent': bot.ua }, redirect: 'manual' });
        status = res.status;
      } catch {
        status = 0;
      }
      rows.push({ bot: bot.name, url, status });
    }
  }
  return { ok: rows.every((r) => r.status === 200), rows };
}

/** @param {{ ok: boolean, rows: { bot: string, url: string, status: number }[] }} r */
export function formatReport(r) {
  const lines = r.rows.map(
    (x) => `${x.status === 200 ? 'OK ' : 'LỖI'} ${x.bot.padEnd(16)} ${x.status} ${x.url}`,
  );
  const bad = new Set(r.rows.filter((x) => x.status !== 200).map((x) => x.bot));
  lines.push(
    r.ok ? 'Đạt: mọi bot vào được.' : `Chưa đạt: ${[...bad].join(', ')} bị chặn hoặc lỗi.`,
  );
  return lines.join('\n');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const base = process.argv[2] ?? 'https://wingx-logistics.vn';
  const r = await checkBots({ base });
  console.log(formatReport(r));
  process.exit(r.ok ? 0 : 1);
}
