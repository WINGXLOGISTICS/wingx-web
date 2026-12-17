// Sinh studio/seed/warehouses.ndjson từ gói hand-off, để nhập 6 kho vào Sanity.
// Dùng: npm run seed:warehouses. Cách nhập: docs/RUNBOOK.md, mục "Nhập dữ liệu kho".
// Chỉ lấy trường R2 cần. Link bản đồ, ảnh, chi tiết kho để R3.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const SOURCE = 'design/handoff-2026-12-17/04-content/warehouses.json';
export const OUT = 'studio/seed/warehouses.ndjson';

/** Slug theo SPEC.md ("Slug kho"). */
export const SLUGS = {
  AS: 'an-suong',
  DG: 'dangerous-goods',
  HP: 'hiep-phuoc',
  ST1: 'song-than-1',
  ST3: 'song-than-3',
  LD: 'long-duc',
};

export function buildDocuments(warehouses) {
  return warehouses.map((w, i) => {
    const slug = SLUGS[w.code];
    if (!slug) throw new Error(`Kho ${w.code} chưa có slug trong SPEC.md`);
    return {
      _id: `warehouse-${w.code.toLowerCase()}`,
      _type: 'warehouse',
      code: w.code,
      name: w.name,
      slug: { _type: 'slug', current: slug },
      region: w.region,
      short: w.short,
      dangerousGoods: w.code === 'DG',
      order: i + 1,
    };
  });
}

export const toNdjson = (docs) => docs.map((d) => JSON.stringify(d)).join('\n') + '\n';

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const docs = buildDocuments(JSON.parse(readFileSync(SOURCE, 'utf8')));
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, toNdjson(docs));
  console.log(`${docs.length} kho -> ${OUT}`);
}
