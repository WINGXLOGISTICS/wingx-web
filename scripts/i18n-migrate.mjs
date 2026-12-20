// Chuyển ô chữ trong Sanity thành ô hai ngôn ngữ { en, vi } (SPEC R14 mục 4).
// - Chữ hiện có giữ nguyên ở bản en. Bản vi lấy từ scripts/i18n-vi.json (khóa là chữ tiếng Anh).
// - Chữ chưa có bản dịch: chỉ có bản en, web dùng tạm và in tên ô lúc build; bổ sung trong Studio.
// - Ô đã chuyển thì bỏ qua, nên chạy lại bao nhiêu lần cũng được. Chuyển cả bản nháp (drafts.).
// - Mỗi document sửa bằng một lệnh có kiểm tra _rev: ai vừa sửa trong Studio thì document đó không bị ghi đè.
//
// Dùng (Nhi tự chạy, token Editor dán vào terminal, không lưu vào repo), xem docs/RUNBOOK.md:
//   SANITY_WRITE_TOKEN=... node scripts/i18n-migrate.mjs --dataset r14-copy           (chạy thử, in thay đổi)
//   SANITY_WRITE_TOKEN=... node scripts/i18n-migrate.mjs --dataset r14-copy --apply   (ghi thật)
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const S = 'localeString';
const T = 'localeText';
const L = 'localeStringList';

/** Ô cần chuyển theo loại document. Ô trong mảng: "mảng[].ô". */
export const FIELDS = {
  warehouse: {
    name: S,
    locality: S,
    region: S,
    area: S,
    short: S,
    fire: S,
    security: S,
    loading: S,
    cargo: S,
    systems: S,
    note: T,
    distances: L,
    'photos[].alt': S,
    'services[].name': S,
  },
  transportService: { name: S, summary: S, coverage: S, vehicle: S, pricing: S, bestFor: S },
  stat: { unit: S, label: S },
  siteSettings: { address: T, headOffice: T },
  privacyPolicy: { 'sections[].heading': S, 'sections[].body': T },
};

/** Ô đã viết bằng tiếng Việt từ trước (địa chỉ công ty): chép sang cả hai bản. */
const SAME_IN_BOTH = new Set(['siteSettings.address', 'siteSettings.headOffice']);

const done = (v) =>
  v !== null && typeof v === 'object' && !Array.isArray(v) && ('en' in v || 'vi' in v);
const filled = (v) =>
  Array.isArray(v)
    ? v.some((x) => typeof x === 'string' && x.trim())
    : typeof v === 'string' && v.trim() !== '';

/** Một giá trị cũ thành ô hai ngôn ngữ; null nếu không cần đổi. */
function convert(value, type, vi, sameInBoth, missing, path) {
  if (done(value) || !filled(value)) return null;
  const en = type === L ? value.filter((x) => typeof x === 'string' && x.trim()) : value;
  let viValue;
  if (sameInBoth) viValue = en;
  else if (type === L) {
    const list = en.map((x) => vi[x]);
    viValue = list.every(Boolean) ? list : undefined;
  } else viValue = vi[en];
  if (viValue === undefined) missing.push(path);
  return { _type: type, en, ...(viValue === undefined ? {} : { vi: viValue }) };
}

/** Các ô cần ghi của một document ({ set }) và các ô chưa có bản dịch ({ missing }). */
export function migrateDoc(doc, vi) {
  const fields = FIELDS[doc._type] ?? {};
  const base = doc._id.replace(/^drafts\./, '');
  const set = {};
  const missing = [];
  const arrays = {};
  for (const [field, type] of Object.entries(fields)) {
    const [arr, inner] = field.split('[].');
    if (inner) {
      (arrays[arr] ??= []).push([inner, type]);
      continue;
    }
    const out = convert(
      doc[field],
      type,
      vi,
      SAME_IN_BOTH.has(`${base}.${field}`),
      missing,
      `${base}.${field}`,
    );
    if (out) set[field] = out;
  }
  for (const [arr, inner] of Object.entries(arrays)) {
    if (!Array.isArray(doc[arr])) continue;
    let changed = false;
    const items = doc[arr].map((item, i) => {
      const next = { ...item };
      for (const [k, type] of inner) {
        const out = convert(item[k], type, vi, false, missing, `${base}.${arr}[${i}].${k}`);
        if (out) {
          next[k] = out;
          changed = true;
        }
      }
      return next;
    });
    if (changed) set[arr] = items;
  }
  return { set, missing };
}

export function parseArgs(argv) {
  const i = argv.indexOf('--dataset');
  const dataset = i >= 0 ? argv[i + 1] : undefined;
  if (!dataset || dataset.startsWith('--')) {
    throw new Error('Cần --dataset <tên>, ví dụ --dataset r14-copy (chạy thử trên bản sao trước).');
  }
  return { dataset, apply: argv.includes('--apply') };
}

async function main() {
  const { dataset, apply } = parseArgs(process.argv.slice(2));
  const token = process.env.SANITY_WRITE_TOKEN;
  if (!token)
    throw new Error('Thiếu SANITY_WRITE_TOKEN (token Editor, tạo trong sanity.io/manage).');
  const vi = JSON.parse(readFileSync(new URL('./i18n-vi.json', import.meta.url), 'utf8'));
  const { createClient } = await import('@sanity/client');
  const client = createClient({
    projectId: 'zr3zhc01',
    dataset,
    apiVersion: '2025-01-01',
    token,
    useCdn: false,
    perspective: 'raw',
  });
  const docs = await client.fetch('*[_type in $types]', { types: Object.keys(FIELDS) });
  let changed = 0;
  const allMissing = [];
  for (const doc of docs) {
    const { set, missing } = migrateDoc(doc, vi);
    allMissing.push(...missing);
    const keys = Object.keys(set);
    if (keys.length === 0) continue;
    changed += 1;
    console.log(`${apply ? 'Ghi' : 'Sẽ ghi'} ${doc._id}: ${keys.join(', ')}`);
    if (apply) await client.patch(doc._id).ifRevisionId(doc._rev).set(set).commit();
  }
  console.log(
    `${docs.length} document, ${changed} cần đổi${apply ? ', đã ghi' : ' (chạy thử, chưa ghi)'}.`,
  );
  if (allMissing.length) {
    console.log(
      `Chưa có bản tiếng Việt (${allMissing.length} ô), bổ sung trong Studio:\n  ${allMissing.join('\n  ')}`,
    );
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
}
