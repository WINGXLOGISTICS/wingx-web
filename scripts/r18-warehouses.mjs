// Dữ liệu 6 kho theo SPEC R18 mục 5, 17, 19. Hai bước vì Sanity dùng chung với web thật:
// - Bước A (trước phát hành, chỉ thêm ô mới): serviceTags, minLeaseMonths, areaNote; legalNameVi.
//   hubDistances theo bảng khoảng cách Nhi duyệt 20/12/2026 (mục 16).
// - Bước B (ngay sau khi tag phát hành lên web thật): đổi tên, khu vực, phần mềm, PCCC kho DG;
//   slug kho DG đổi thành binh-chanh (mã kho giữ DG).
// - Bước C (Nhi chốt 20/12/2026): mã kho Bình Chánh (warehouse-dg) đổi DG thành BC. _id, slug và ảnh
//   giữ nguyên; mã dịch vụ hàng nguy hiểm (serviceTags dg-chemical, services[].code "DG") không đổi.
// Mỗi kho tìm theo _id (warehouse-dg → khóa DG trong bảng dưới), không theo mã kho, vì bước C đổi mã.
// Mặc định chạy thử: in thay đổi, không ghi. Ghi thật cần --write và SANITY_WRITE_TOKEN (token Editor,
// Nhi dán vào terminal, không lưu vào repo). Trước khi ghi, lưu bản sao các document vào backups/.
// Mỗi document ghi kèm kiểm tra _rev; chạy lại lần hai không đổi gì thêm. Sửa cả bản nháp (drafts.).
//
//   node scripts/r18-warehouses.mjs --step A                       (chạy thử trên production)
//   SANITY_WRITE_TOKEN=... node scripts/r18-warehouses.mjs --step A --write
//   node scripts/r18-warehouses.mjs --step B --dataset r18-copy     (chạy thử trên bản sao)
//   node scripts/r18-warehouses.mjs --step C                       (chạy thử đổi mã DG → BC)
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const PROJECT_ID = 'zr3zhc01';
export const BACKUP_DIR = 'backups';

const loc = (en, vi) => ({ _type: 'localeString', en, vi });

/** Mã dịch vụ theo sheet (SPEC R18 mục 17). Mã hợp lệ: web/src/lib/warehouse-services.ts. */
export const SERVICE_TAGS = {
  AS: ['ecom-ffm', 'retail-ffm', 'dc'],
  DG: ['dg-chemical'],
  HP: ['ecom-ffm', 'retail-ffm', 'dc', 'docking'],
  ST1: ['ecom-ffm', 'dc'],
  ST3: ['ecom-ffm', 'retail-ffm', 'dc', 'docking'],
  LD: ['ecom-ffm', 'retail-ffm', 'dc', 'bonded-cfs', 'cross-border', 'docking'],
};

const AREA_NOTE = loc('Flexible to your needs', 'Linh hoạt theo nhu cầu');

/** Thứ tự điểm đến: web/src/lib/warehouse-services.ts (HUB_TARGETS). */
const HUBS = ['cat-lai', 'tan-son-nhat', 'long-thanh', 'cai-mep-thi-vai'];

/** Khoảng cách đường bộ (km) theo thứ tự HUBS. Bảng Nhi duyệt 20/12/2026 (SPEC R18 mục 16). */
export const HUB_KM = {
  AS: [35, 5, 70, 85],
  DG: [40, 20, 70, 90],
  HP: [25, 25, 55, 60],
  ST1: [20, 15, 55, 70],
  ST3: [50, 45, 80, 95],
  LD: [35, 45, 30, 45],
};
export const DISTANCES_AS_OF = '2026-12-20';
export const DISTANCES_SOURCE = loc(
  'Google Maps, shortest driving route, rounded to 5 km',
  'Google Maps, tuyến lái xe ngắn nhất, làm tròn 5 km',
);

/** _key theo điểm đến: chạy lại ra đúng giá trị cũ, không đổi gì. */
const hubDistances = (code) =>
  HUB_KM[code].map((km, i) => ({ _key: HUBS[i], _type: 'hubDistance', target: HUBS[i], km }));

/** Bước A: ô mới cho từng kho (theo mã) và cho "Thông tin chung". */
export const STEP_A = {
  warehouse: Object.fromEntries(
    Object.entries(SERVICE_TAGS).map(([code, tags]) => [
      code,
      {
        serviceTags: tags,
        areaNote: AREA_NOTE,
        hubDistances: hubDistances(code),
        distancesSource: DISTANCES_SOURCE,
        distancesAsOf: DISTANCES_AS_OF,
        ...(code === 'DG' ? { minLeaseMonths: 3 } : {}),
      },
    ]),
  ),
  siteSettings: { legalNameVi: 'Công ty Cổ phần Đầu tư WingX' },
};

const SYSTEMS = loc(
  'OMS, WMS, TMS',
  'OMS (Order Management System, hệ thống quản lý đơn hàng), WMS (Warehouse Management System, hệ thống quản lý kho), TMS (Transportation Management System, hệ thống quản lý vận tải)',
);
// PCCC và an ninh giữ nguyên giá trị hiện có (đã đúng sheet); chỉ kho DG đổi PCCC.
const common = { systems: SYSTEMS };

/**
 * Bước B: tên, khu vực theo sheet (cột C). Tên chỉ là địa danh: web tự thêm "Kho" ở bản Việt.
 * Ô "Khu vực ngắn" (locality) tối đa 20 ký tự.
 */
export const STEP_B = {
  warehouse: {
    AS: {
      ...common,
      area: loc(
        'An Suong, National Route 1A (former District 12), Ho Chi Minh City',
        'An Sương, Quốc lộ 1A (Quận 12 cũ), TP.HCM',
      ),
      locality: loc('former District 12', 'Quận 12 cũ'),
    },
    DG: {
      ...common,
      name: loc('Binh Chanh', 'Bình Chánh'),
      slug: { _type: 'slug', current: 'binh-chanh' },
      area: loc(
        'Le Minh Xuan 3 Industrial Park, Binh Chanh, Ho Chi Minh City',
        'KCN (khu công nghiệp) Lê Minh Xuân 3, Bình Chánh, TP.HCM',
      ),
      locality: loc('Binh Chanh', 'Bình Chánh'),
      fire: loc(
        'Dedicated water and foam fire suppression system',
        'Hệ thống chữa cháy nước và foam chuyên dụng',
      ),
    },
    HP: {
      ...common,
      area: loc(
        'Hiep Phuoc Industrial Park, Nha Be, Ho Chi Minh City',
        'KCN (khu công nghiệp) Hiệp Phước, Nhà Bè, TP.HCM',
      ),
      locality: loc('Nha Be', 'Nhà Bè'),
    },
    ST1: {
      ...common,
      area: loc(
        'Song Than 1 Industrial Park, Di An (former Binh Duong)',
        'KCN (khu công nghiệp) Sóng Thần 1, Dĩ An (Bình Dương cũ)',
      ),
      locality: loc('Di An', 'Dĩ An'),
    },
    ST3: {
      ...common,
      area: loc(
        'VSIP 2 Industrial Park, Tan Phuoc Khanh, Tan Uyen (former Binh Duong)',
        'KCN (khu công nghiệp) VSIP 2, Tân Phước Khánh, Tân Uyên (Bình Dương cũ)',
      ),
      locality: loc('Tan Uyen', 'Tân Uyên'),
    },
    LD: {
      ...common,
      area: loc(
        'Long Duc Industrial Park, Long Thanh, Dong Nai',
        'KCN (khu công nghiệp) Long Đức, Long Thành, Đồng Nai',
      ),
      locality: loc('Long Thanh', 'Long Thành'),
    },
  },
  siteSettings: {},
};

/** Bước C: mã kho Bình Chánh DG → BC (Nhi chốt 20/12/2026). Chỉ đổi ô `code` của warehouse-dg. */
export const STEP_C = {
  warehouse: { DG: { code: 'BC' } },
  siteSettings: {},
};

export const STEPS = { A: STEP_A, B: STEP_B, C: STEP_C };

/** JSON với khóa xếp theo thứ tự, để so hai giá trị không phụ thuộc thứ tự khóa. */
function canon(v) {
  if (Array.isArray(v)) return `[${v.map(canon).join(',')}]`;
  if (v && typeof v === 'object')
    return `{${Object.keys(v)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${canon(v[k])}`)
      .join(',')}}`;
  return JSON.stringify(v ?? null);
}

/**
 * Khóa của kho trong các bảng trên, lấy từ _id (warehouse-dg → DG), không lấy từ ô `code`:
 * bước C đổi mã DG thành BC, còn _id không bao giờ đổi.
 */
export const warehouseKey = (id) =>
  /^warehouse-([a-z0-9]+)$/.exec(id.replace(/^drafts\./, ''))?.[1]?.toUpperCase();

/** Giá trị cần ghi cho một document (bản đăng hoặc bản nháp), theo bước. */
function targetFor(doc, step) {
  const base = doc._id.replace(/^drafts\./, '');
  if (base === 'siteSettings') return step.siteSettings;
  if (doc._type === 'warehouse') return step.warehouse[warehouseKey(doc._id)];
  return undefined;
}

/**
 * Các thay đổi cần ghi: [{ id, rev, set, before }]. Ô đã đúng thì bỏ qua, nên chạy lại
 * sau khi ghi sẽ ra danh sách rỗng.
 */
export function plan(docs, stepName) {
  const step = STEPS[stepName];
  if (!step) throw new Error(`Bước không hợp lệ: ${stepName} (A, B hoặc C)`);
  const changes = [];
  for (const doc of docs) {
    const target = targetFor(doc, step);
    if (!target) continue;
    const set = {};
    const before = {};
    for (const [k, v] of Object.entries(target)) {
      if (canon(doc[k]) === canon(v)) continue;
      set[k] = v;
      before[k] = doc[k] ?? null;
    }
    if (Object.keys(set).length) changes.push({ id: doc._id, rev: doc._rev, set, before });
  }
  return changes.sort((a, b) => a.id.localeCompare(b.id));
}

/** Một giá trị gọn trên một dòng: ô hai ngôn ngữ in "en | vi". */
function show(v) {
  if (v === null || v === undefined) return '(trống)';
  if (typeof v === 'object' && !Array.isArray(v) && ('en' in v || 'vi' in v))
    return `${JSON.stringify(v.en ?? '')} | ${JSON.stringify(v.vi ?? '')}`;
  if (typeof v === 'object' && v._type === 'slug') return JSON.stringify(v.current);
  return JSON.stringify(v);
}

export function formatDiff(changes) {
  if (!changes.length) return 'Không có gì cần đổi.';
  return changes
    .map(
      (c) =>
        `${c.id}\n` +
        Object.keys(c.set)
          .map((k) => `  ${k}: ${show(c.before[k])}\n    -> ${show(c.set[k])}`)
          .join('\n'),
    )
    .join('\n');
}

export function parseArgs(argv) {
  const get = (name) => {
    const i = argv.indexOf(name);
    const v = i >= 0 ? argv[i + 1] : undefined;
    return v && !v.startsWith('--') ? v : undefined;
  };
  const step = get('--step')?.toUpperCase();
  if (!['A', 'B', 'C'].includes(step)) throw new Error('Cần --step A, --step B hoặc --step C.');
  return { step, dataset: get('--dataset') ?? 'production', write: argv.includes('--write') };
}

export const QUERY = '*[_type == "warehouse" || _id in ["siteSettings", "drafts.siteSettings"]]';

/**
 * Chạy một bước. `client`: Sanity client (hoặc giả lập trong test). Ghi thật thì lưu bản sao
 * các document sẽ đổi vào `backupDir` trước, rồi ghi tất cả trong một transaction.
 */
export async function run({ client, step, dataset, write, backupDir = BACKUP_DIR, now, log }) {
  const docs = await client.fetch(QUERY);
  const changes = plan(docs, step);
  log(`Bước ${step}, dataset ${dataset}, ${docs.length} document đọc được.`);
  log(formatDiff(changes));
  if (!write || !changes.length) {
    log(`${changes.length} document cần đổi${write ? '' : ' (chạy thử, chưa ghi)'}.`);
    return { changes, backup: null };
  }
  const ids = new Set(changes.map((c) => c.id));
  mkdirSync(backupDir, { recursive: true });
  const stamp = (now ?? new Date()).toISOString().replace(/[:.]/g, '-');
  const backup = join(backupDir, `r18-warehouses-${step}-${dataset}-${stamp}.json`);
  writeFileSync(
    backup,
    `${JSON.stringify(
      docs.filter((d) => ids.has(d._id)),
      null,
      2,
    )}\n`,
  );
  log(`Bản sao: ${backup}`);
  const tx = client.transaction();
  for (const c of changes) tx.patch(c.id, (p) => p.ifRevisionId(c.rev).set(c.set));
  await tx.commit();
  log(`Đã ghi ${changes.length} document.`);
  return { changes, backup };
}

async function main() {
  const { step, dataset, write } = parseArgs(process.argv.slice(2));
  const token = process.env.SANITY_WRITE_TOKEN;
  if (write && !token)
    throw new Error('Ghi thật cần SANITY_WRITE_TOKEN (token Editor, tạo trong sanity.io/manage).');
  const { createClient } = await import('@sanity/client');
  const client = createClient({
    projectId: PROJECT_ID,
    dataset,
    apiVersion: '2025-01-01',
    useCdn: false,
    perspective: 'raw',
    ...(token ? { token } : {}),
  });
  if (!token) console.log('Không có token: chỉ đọc bản đã Publish, không thấy bản nháp.');
  await run({ client, step, dataset, write, log: (m) => console.log(m) });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
}
