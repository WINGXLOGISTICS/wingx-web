// Sinh studio/seed/warehouses.ndjson từ gói hand-off, để nhập 6 kho vào Sanity.
// Dùng: npm run seed:warehouses. Cách nhập: docs/RUNBOOK.md, mục "Nhập dữ liệu kho".
// Ảnh nhập từ gói hand-off qua đường dẫn tương đối (tính từ studio/seed/).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const SOURCE = 'design/handoff-2026-12-17/04-content/warehouses.json';
export const OUT = 'studio/seed/warehouses.ndjson';

/** Ngày của gói hand-off: diện tích trống đúng tại ngày này. */
export const AS_OF = '2026-12-17';
const PHOTO_BASE = 'image@file://./../../design/handoff-2026-12-17/';

/** Slug theo SPEC.md ("Slug kho"). */
export const SLUGS = {
  AS: 'an-suong',
  DG: 'dangerous-goods',
  HP: 'hiep-phuoc',
  ST1: 'song-than-1',
  ST3: 'song-than-3',
  LD: 'long-duc',
};

/**
 * Mã kho hiện trên trang, khi khác mã trong hand-off. Nhi chốt 20/12/2026 (SPEC R18): kho Bình Chánh
 * đổi mã DG thành BC. _id, slug và đường dẫn ảnh vẫn theo mã hand-off. Mã dịch vụ DG (hàng nguy hiểm)
 * trong `services` giữ nguyên.
 */
export const CODES = { DG: 'BC' };

/** "1,000 m2, or sized to your needs" -> 1000 */
function parseArea(space) {
  const m = /^([\d,]+)\s*m2/.exec(space ?? '');
  if (!m) throw new Error(`Không đọc được diện tích: ${space}`);
  return Number(m[1].replaceAll(',', ''));
}

/** Loại hàng kho nhận, để lọc ở trang Kho. */
function cargoTypes(w) {
  const codes = (w.services ?? []).map((s) => s.code);
  const types = [];
  if (/^general cargo/i.test(w.cargo)) types.push('general');
  if (codes.includes('DG')) types.push('chemicals');
  if (codes.includes('BONDED') || codes.includes('CBEC')) types.push('bonded');
  return types;
}

const key = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');

export function buildDocuments(warehouses) {
  return warehouses.map((w, i) => {
    const slug = SLUGS[w.code];
    if (!slug) throw new Error(`Kho ${w.code} chưa có slug trong SPEC.md`);
    return {
      _id: `warehouse-${w.code.toLowerCase()}`,
      _type: 'warehouse',
      code: CODES[w.code] ?? w.code,
      name: w.name,
      slug: { _type: 'slug', current: slug },
      region: w.region,
      area: w.area,
      mapUrl: w.map,
      short: w.short,
      fire: w.fire,
      loading: w.loading,
      cargo: w.cargo,
      security: w.security,
      systems: w.systems,
      availableArea: parseArea(w.space),
      availableAreaAsOf: AS_OF,
      cargoTypes: cargoTypes(w),
      services: (w.services ?? []).map((s) => ({ _key: key(s.code), name: s.name, code: s.code })),
      ...(w.note ? { note: w.note } : {}),
      photos: [...(w.photos ?? [])]
        .sort((a, b) => Number(b.cover) - Number(a.cover))
        .map((p) => ({
          _type: 'image',
          _key: key(
            p.file
              .split('/')
              .pop()
              .replace(/\.\w+$/, ''),
          ),
          _sanityAsset: PHOTO_BASE + p.file,
          alt: p.alt,
        })),
      dangerousGoods: cargoTypes(w).includes('chemicals'),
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
