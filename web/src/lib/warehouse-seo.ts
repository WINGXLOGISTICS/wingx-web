// Tiêu đề và mô tả trang từng kho trên Google (SPEC R20 mục 1). Mọi số và địa danh lấy từ Sanity.
// Tách khỏi page-lead.ts vì file đó chạy cả trên trình duyệt.
import { approxKm, formatNumber } from './i18n/format';
import type { Locale } from './i18n/locales';
import { brandedTitle, MAX_TITLE } from './seo';
import { hubLabel, type HubDistance } from './warehouse-services';

const T = {
  en: {
    rent: (name: string, chemical: boolean) =>
      `${name} ${chemical ? 'chemical ' : ''}warehouse for rent`,
    at: (rent: string, area: string) => `${rent} in ${area}.`,
    from: (price: string) => `From ${price} VND/m² a month`,
    flexible: 'sized to your needs',
    lease: (n: number) => `${n}-month minimum`,
    near: (hub: string, km: string) => `${km} to ${hub}`,
  },
  vi: {
    rent: (name: string, chemical: boolean) => `Cho thuê kho ${chemical ? 'hóa chất ' : ''}${name}`,
    at: (rent: string, area: string) => `${rent} tại ${area}.`,
    from: (price: string) => `Giá từ ${price} đồng/m²/tháng`,
    flexible: 'diện tích chia theo nhu cầu',
    lease: (n: number) => `thuê từ ${n} tháng`,
    near: (hub: string, km: string) => `cách ${hub} ${km}`,
  },
} as const;

/** Độ dài mô tả trang Google hiện đủ. */
export const MAX_DESCRIPTION = 160;

export interface WarehouseSeoInput {
  /** Địa danh, ví dụ "Sóng Thần 1". */
  name: string;
  /** Quận, huyện hoặc thành phố nhỏ, ví dụ "Dĩ An". */
  locality: string | null;
  /** Ví dụ "TP.HCM", "TP.HCM (Bình Dương cũ)", "Đồng Nai". */
  region: string;
  /** Dòng khu vực hiện trên trang, ví dụ "KCN (khu công nghiệp) Sóng Thần 1, Dĩ An (Bình Dương cũ)". */
  area: string | null;
  /** Kho hóa chất, hàng nguy hiểm. */
  chemical: boolean;
  priceFrom: number | null;
  /** Diện tích chia theo nhu cầu (kho có ô areaNote). */
  flexible: boolean;
  /** Thời gian thuê tối thiểu, tháng. */
  leaseMonths: number | null;
  hubs: HubDistance[];
}

/** "Cho thuê kho Sóng Thần 1"; tên cũ đã có chữ kho ("Kho hàng nguy hiểm") thì không lặp. */
export function warehouseRentName(name: string, chemical: boolean, l: Locale = 'en'): string {
  const bare = name
    .trim()
    .replace(/^kho\s+/i, '')
    .replace(/\s+warehouse$/i, '');
  const rent = T[l].rent(bare, chemical).replace(/\s+/g, ' ').trim();
  return rent[0]!.toUpperCase() + rent.slice(1);
}

/** Tên tỉnh, thành cho tiêu đề. Bản Việt nêu "Bình Dương cũ" vì khách vẫn tìm tên đó; bản Anh ghi HCMC. */
function regionNames(region: string, l: Locale): string[] {
  const former = /\(([^)]+)\)/.exec(region)?.[1];
  const city = region.replace(/\s*\([^)]*\)/, '').trim();
  if (l === 'vi') return former ? [former] : [city];
  return /^Ho Chi Minh City$/i.test(city) ? [city, 'HCMC'] : [city];
}

/**
 * Tiêu đề trang một kho (SPEC R20 mục 1): dịch vụ, tên kho, khu vực, tỉnh thành. Lấy bản đủ nhất mà
 * cả đuôi "| WingX Logistics" vẫn vừa MAX_TITLE. Tiêu đề lớn (H1) và breadcrumb không đổi.
 */
export function warehouseTitle(
  w: Pick<WarehouseSeoInput, 'name' | 'locality' | 'region' | 'chemical'>,
  l: Locale = 'en',
): string {
  const rent = warehouseRentName(w.name, w.chemical, l);
  const locality = w.locality?.trim();
  const regions = regionNames(w.region, l);
  // Khu vực trùng tên kho (Bình Chánh) hoặc trùng tỉnh thành thì không nêu lại.
  const local =
    locality && locality !== w.name.trim() && !regions.includes(locality) ? locality : null;
  const options = [
    ...(local ? regions.map((r) => `${rent}, ${local}, ${r}`) : []),
    ...regions.map((r) => `${rent}, ${r}`),
    rent,
  ];
  const fits = (t: string) => brandedTitle(t) !== t && brandedTitle(t).length <= MAX_TITLE;
  return options.find(fits) ?? rent;
}

/**
 * Mô tả trang một kho (SPEC R20 mục 1), dựng từ dữ liệu đang hiện trên trang: khu vực, giá từ, diện
 * tích, thời gian thuê tối thiểu, điểm gần nhất. Dài quá MAX_DESCRIPTION thì bỏ dần từ cuối.
 */
export function warehouseDescription(w: WarehouseSeoInput, l: Locale = 'en'): string {
  const t = T[l];
  // "KCN (khu công nghiệp) X" gọn lại cho dòng kết quả tìm kiếm.
  const area = (w.area?.trim() || w.region)
    .replace(/^KCN \(khu công nghiệp\)/, 'khu công nghiệp')
    .replace(/\.$/, '');
  // Dòng khu vực đã có tên kho ("khu công nghiệp Long Đức") thì không nêu tên hai lần.
  const place = t.at(
    warehouseRentName(area.includes(w.name.trim()) ? '' : w.name, w.chemical, l),
    area,
  );
  const nearest = [...w.hubs].sort((a, b) => a.km - b.km)[0];
  const facts = [
    w.priceFrom ? t.from(formatNumber(w.priceFrom, l)) : '',
    w.flexible ? t.flexible : '',
    w.leaseMonths ? t.lease(w.leaseMonths) : '',
    nearest ? t.near(hubLabel(nearest.target, l), approxKm(nearest.km, l)) : '',
  ].filter(Boolean);
  const text = (n: number) => {
    const line = facts.slice(0, n).join(', ');
    return line ? `${place} ${line[0]!.toUpperCase()}${line.slice(1)}.` : place;
  };
  let n = facts.length;
  while (n > 0 && text(n).length > MAX_DESCRIPTION) n--;
  return text(n);
}
