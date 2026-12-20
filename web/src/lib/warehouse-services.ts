// Một nguồn cho mã dịch vụ kho và 4 điểm đo khoảng cách (SPEC R18 mục 16, 17, 18).
// Dùng chung cho web, Sanity Studio (danh sách chọn) và scripts/r18-warehouses.mjs.
// Không import gì khác để Studio và script dùng được file này.

type Lang = 'en' | 'vi';

/** Mã dịch vụ kho, đúng thứ tự hiện trên trang. */
export const SERVICE_CODES = [
  'ecom-ffm',
  'retail-ffm',
  'dc',
  'bonded-cfs',
  'dg-chemical',
  'cross-border',
  'docking',
] as const;
export type ServiceCode = (typeof SERVICE_CODES)[number];

const SERVICE_LABELS: Record<ServiceCode, Record<Lang, string>> = {
  'ecom-ffm': { en: 'eCom FFM', vi: 'eCom FFM' },
  'retail-ffm': { en: 'Retail FFM', vi: 'Retail FFM' },
  dc: { en: 'DC', vi: 'DC' },
  'bonded-cfs': { en: 'Bonded or CFS', vi: 'Ngoại quan hoặc CFS' },
  'dg-chemical': { en: 'Dangerous goods (DG)', vi: 'Hóa chất nguy hiểm (DG)' },
  'cross-border': { en: 'Cross-border e-commerce', vi: 'Thương mại điện tử xuyên biên giới' },
  docking: { en: 'Loading dock', vi: 'Dock bốc xếp' },
};

/** Bộ lọc trang Kho (chọn nhiều): mọi dịch vụ trừ dock. */
export const FILTER_SERVICES: readonly ServiceCode[] = SERVICE_CODES.filter((c) => c !== 'docking');

export const serviceLabel = (code: ServiceCode, l: Lang): string => SERVICE_LABELS[code][l];

const isService = (v: unknown): v is ServiceCode =>
  typeof v === 'string' && (SERVICE_CODES as readonly string[]).includes(v);

/** Ô serviceTags từ Sanity: bỏ mã lạ và trùng, theo thứ tự chuẩn. Dữ liệu cũ chưa có ô thì []. */
export function serviceTags(raw: unknown): ServiceCode[] {
  const list = Array.isArray(raw) ? raw.filter(isService) : [];
  return SERVICE_CODES.filter((c) => list.includes(c));
}

/** 4 điểm đo khoảng cách đường bộ từ kho. */
export const HUB_TARGETS = ['cat-lai', 'tan-son-nhat', 'long-thanh', 'cai-mep-thi-vai'] as const;
export type HubTarget = (typeof HUB_TARGETS)[number];

// Cái Mép – Thị Vải thuộc TP.HCM: không ghi Đồng Nai.
const HUB_LABELS: Record<HubTarget, Record<Lang, string>> = {
  'cat-lai': { en: 'Cat Lai port', vi: 'cảng Cát Lái' },
  'tan-son-nhat': { en: 'Tan Son Nhat airport', vi: 'sân bay Tân Sơn Nhất' },
  'long-thanh': { en: 'Long Thanh airport', vi: 'sân bay Long Thành' },
  'cai-mep-thi-vai': { en: 'Cai Mep – Thi Vai port cluster', vi: 'cụm cảng Cái Mép – Thị Vải' },
};

export const hubLabel = (target: HubTarget, l: Lang): string => HUB_LABELS[target][l];

export interface HubDistance {
  target: HubTarget;
  km: number;
}

const isHub = (v: unknown): v is HubTarget =>
  typeof v === 'string' && (HUB_TARGETS as readonly string[]).includes(v);

/**
 * Ô hubDistances từ Sanity. Không có ngày đo thì [] (quy tắc số liệu: có nguồn và ngày).
 * Bỏ dòng thiếu điểm hoặc số km không hợp lệ; theo thứ tự 4 điểm.
 */
export function hubDistances(raw: unknown, asOf: string | null | undefined): HubDistance[] {
  if (!asOf || !Array.isArray(raw)) return [];
  const rows = raw.filter(
    (r): r is HubDistance =>
      typeof r === 'object' &&
      r !== null &&
      isHub((r as HubDistance).target) &&
      typeof (r as HubDistance).km === 'number' &&
      (r as HubDistance).km > 0,
  );
  return HUB_TARGETS.flatMap((t) => {
    const r = rows.find((x) => x.target === t);
    return r ? [{ target: t, km: r.km }] : [];
  });
}
