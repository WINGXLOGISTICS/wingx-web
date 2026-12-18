// Sinh studio/seed/transport-services.ndjson từ mockup TrLanding1.dc.html (danh sách dịch vụ vận tải).
// Dùng: npm run seed:transport. Cách nhập: docs/RUNBOOK.md, mục "Nhập dữ liệu vào Sanity".
// Sau khi nhập, Sanity là nơi sửa; file này chỉ để dựng dữ liệu ban đầu.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const SOURCE =
  'design/handoff-2026-12-17/03-design-reference/page-source/TrLanding1.dc.html';
export const OUT = 'studio/seed/transport-services.ndjson';

/** Khóa icon trong mockup -> tên file icon brand (wingx-<tên>-light.svg). */
const ICONS = {
  container: 'container',
  trucking: 'trucking',
  pallet: 'pallet',
  lastmile: 'last-mile',
  route: 'route',
};

/** Đọc mảng dịch vụ `const T = [...]` trong script của mockup. */
export function readServices(html) {
  const m = /const T = (\[.*?\]), I = /s.exec(html);
  if (!m) throw new Error(`Không tìm thấy danh sách dịch vụ trong ${SOURCE}`);
  return JSON.parse(m[1]);
}

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');
/** Chữ giữ chỗ dạng [ROUTES TO CONFIRM] nghĩa là chưa chốt: bỏ trống. */
const known = (v) => (typeof v === 'string' && v && !/^\[.*\]$/.test(v) ? v : undefined);

export function buildDocuments(services) {
  return services.map((t, i) => {
    const icon = ICONS[t.k];
    if (!icon) throw new Error(`Dịch vụ ${t.code} có icon lạ: ${t.k}`);
    const doc = {
      _id: `transport-${slug(t.code)}`,
      _type: 'transportService',
      name: t.name,
      code: t.code,
      status: t.soon ? 'soon' : 'live',
      summary: known(t.one),
      coverage: known(t.cover),
      vehicle: known(t.vehicle),
      pricing: known(t.unit),
      bestFor: known(t.best),
      icon,
      order: i + 1,
    };
    return Object.fromEntries(Object.entries(doc).filter(([, v]) => v !== undefined));
  });
}

export const toNdjson = (docs) => docs.map((d) => JSON.stringify(d)).join('\n') + '\n';

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const docs = buildDocuments(readServices(readFileSync(SOURCE, 'utf8')));
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, toNdjson(docs));
  console.log(`${docs.length} dịch vụ -> ${OUT}`);
}
