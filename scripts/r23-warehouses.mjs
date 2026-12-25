// Đưa nội dung riêng, thông số và các chỗ sửa của 6 kho vào Sanity (SPEC R23). Dùng lại cách chạy thử,
// sao lưu, ghi của scripts/r18-warehouses.mjs. Ô mới thì web cũ bỏ qua, nên ghi trước hay sau phát hành đều được.
//
//   node scripts/r23-warehouses.mjs                                 (chạy thử, chỉ in thay đổi)
//   SANITY_WRITE_TOKEN=... node scripts/r23-warehouses.mjs --write   (Nhi dán token, không lưu vào repo)
import { fileURLToPath } from 'node:url';
import { PROJECT_ID, run } from './r18-warehouses.mjs';
import { SPECS, STORIES } from './r23-warehouses-content.mjs';

const loc = (en, vi) => ({ _type: 'localeString', en, vi });

/** Link mở đúng điểm trên bản đồ theo tọa độ. */
const mapAt = (lat, lng) => `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

/** Khoảng cách sửa theo Google Maps 24/12/2026 (8,3; 40; 31,9; 67,5 km), làm tròn tới km. */
const KM = {
  AS: { 'tan-son-nhat': 8 },
  ST3: { 'cat-lai': 40, 'tan-son-nhat': 32, 'long-thanh': 68 },
};
const measured = (code, doc) => ({
  hubDistances: (doc.hubDistances ?? []).map((d) => ({ ...d, km: KM[code][d.target] ?? d.km })),
  distancesSource: loc(
    'Google Maps, shortest driving route, rounded to 1 km or 5 km',
    'Google Maps, tuyến lái xe ngắn nhất, làm tròn 1 km hoặc 5 km',
  ),
  distancesAsOf: '2026-12-24',
});

/** Ảnh kho Long Đức không dùng nữa (_key trong ô Ảnh). */
export const HIDDEN_PHOTOS = ['ld-02', 'ld-03'];

const base = (code) => ({ ...STORIES[code], specs: SPECS[code] });

export const STEPS = {
  R23: {
    warehouse: {
      AS: (doc) => ({
        ...base('AS'),
        ...measured('AS', doc),
        mapUrl: mapAt(10.8482967, 106.6225213),
      }),
      DG: { ...base('DG'), mapUrl: mapAt(10.7580337, 106.555664) },
      HP: base('HP'),
      ST1: base('ST1'),
      ST3: (doc) => ({
        ...base('ST3'),
        ...measured('ST3', doc),
        mapUrl: mapAt(11.0225181, 106.7047576),
        area: loc(
          'Song Than 3 Industrial Park, Thu Dau Mot (former Binh Duong)',
          'KCN (khu công nghiệp) Sóng Thần 3, Thủ Dầu Một (Bình Dương cũ)',
        ),
        locality: loc('Thu Dau Mot', 'Thủ Dầu Một'),
      }),
      LD: (doc) => ({
        ...base('LD'),
        mapUrl: mapAt(10.842875, 106.9866459),
        photos: (doc.photos ?? []).filter((p) => !HIDDEN_PHOTOS.includes(p._key)),
      }),
    },
    siteSettings: {},
  },
};

async function main() {
  const write = process.argv.includes('--write');
  const token = process.env.SANITY_WRITE_TOKEN;
  if (write && !token)
    throw new Error('Ghi thật cần SANITY_WRITE_TOKEN (token Editor, tạo trong sanity.io/manage).');
  const { createClient } = await import('@sanity/client');
  const client = createClient({
    projectId: PROJECT_ID,
    dataset: 'production',
    apiVersion: '2025-01-01',
    useCdn: false,
    perspective: 'raw',
    ...(token ? { token } : {}),
  });
  if (!token) console.log('Không có token: chỉ đọc bản đã Publish, không thấy bản nháp.');
  await run({
    client,
    step: 'R23',
    steps: STEPS,
    round: 'r23',
    dataset: 'production',
    write,
    log: (m) => console.log(m),
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
}
