// Dòng lớn và câu mở đầu của 6 trang kho (SPEC R25): đưa vào hai ô `pageHeading`, `pageIntro` trong Sanity.
// Chữ đúng nguyên văn SPEC R25 mục 1 đến 3, Nhi duyệt 01/01/2027. Chỉ dùng một lần: sau đó sửa trong
// Studio, không sửa ở đây. Chạy bằng phiên đăng nhập Sanity CLI trên máy, không cần khóa API:
//
//   cd studio
//   npx sanity exec ../scripts/r25-headings.mjs --with-user-token               (chạy thử, chỉ in thay đổi)
//   npx sanity exec ../scripts/r25-headings.mjs --with-user-token -- --write    (sao lưu rồi ghi)
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { run } from './r18-warehouses.mjs';

const loc = (en, vi) => ({ _type: 'localeString', en, vi });

export const HEADINGS = {
  DG: loc('Chemical warehouse for rent in Binh Chanh', 'Cho thuê kho hóa chất Bình Chánh'),
  LD: loc(
    'Long Duc warehouse for rent: bonded and CFS storage in Dong Nai',
    'Cho thuê kho Long Đức: kho ngoại quan và CFS tại Đồng Nai',
  ),
  ST1: loc('Song Than 1 warehouse for rent, Di An', 'Cho thuê kho Sóng Thần 1, Dĩ An'),
  ST3: loc('Song Than 3 warehouse for rent, Thu Dau Mot', 'Cho thuê kho Sóng Thần 3, Thủ Dầu Một'),
  HP: loc('Hiep Phuoc warehouse for rent, Nha Be', 'Cho thuê kho Hiệp Phước, Nhà Bè'),
  AS: loc('An Suong warehouse for rent, former District 12', 'Cho thuê kho An Sương, Quận 12 cũ'),
};

/** Chỉ Long Đức có câu mở đầu: viết đủ CFS ngay dưới dòng lớn (SPEC R14 mục 8). */
export const INTROS = {
  LD: {
    _type: 'localeText',
    en: 'Bonded storage holds goods before import duty is paid. The CFS (container freight station) handles small lots that share a container.',
    vi: 'Kho ngoại quan giữ hàng chưa nộp thuế nhập khẩu, kho CFS (Container Freight Station, kho gom và tách hàng lẻ) nhận lô nhỏ đi chung container.',
  },
};

export const STEPS = {
  R25: {
    warehouse: Object.fromEntries(
      Object.entries(HEADINGS).map(([code, pageHeading]) => [
        code,
        { pageHeading, ...(INTROS[code] ? { pageIntro: INTROS[code] } : {}) },
      ]),
    ),
    siteSettings: {},
  },
};

async function main() {
  const { getCliClient } = await import('sanity/cli');
  await run({
    client: getCliClient({ apiVersion: '2025-01-01', useCdn: false, perspective: 'raw' }),
    step: 'R25',
    steps: STEPS,
    round: 'r25',
    dataset: 'production',
    write: process.argv.includes('--write'),
    backupDir: join(dirname(fileURLToPath(import.meta.url)), '..', 'backups'),
    log: (m) => console.log(m),
  });
}

// `sanity exec` nạp file này qua một file chạy riêng, nên nhận biết bằng đuôi đường dẫn.
if (process.argv.some((a) => a.endsWith('r25-headings.mjs'))) {
  main().catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
}
