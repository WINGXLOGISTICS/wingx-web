// Câu đầu trang và mô tả trang có số (SPEC R13 mục 4–6). Mọi số lấy từ Sanity.
import { dayLabel, freshArea } from './free-space';
import { formatNumber } from './i18n/format';

const n = (v: number) => formatNumber(v, 'en');
const price = (v: number) => `From ${n(v)} VND/m² a month`;

export interface LeadInput {
  area: number | null;
  asOf: string | null;
  /** Giá thấp nhất trong bảng giá, VND/m²/tháng chưa VAT. */
  priceFrom: number | null;
  /** Dòng khu vực của kho, ví dụ "Song Than 3 Industrial Park, Di An". */
  place: string | null;
  /** Ô "Khoảng cách" trong Studio, ví dụ "25 km to Cat Lai port". */
  distances: string[] | null;
}

/** Câu đầu trang kho. Phần thiếu số, hoặc diện tích có ngày kiểm tra quá cũ, thì bỏ. */
export function warehouseLead(w: LeadInput, now: Date): string {
  const area = freshArea(w.area, w.asOf, now);
  const near = (w.distances ?? []).map((d) => d.trim()).filter(Boolean);
  return [
    area != null && w.asOf ? `${n(area)} m² free as of ${dayLabel(w.asOf)}` : '',
    w.priceFrom ? price(w.priceFrom) : '',
    w.place?.trim() ?? '',
    near.join(', '),
  ]
    .filter(Boolean)
    .map((s) => `${s}.`)
    .join(' ');
}

/** Ngày kiểm tra diện tích trống mới nhất trong các kho. */
export function latestCheck(dates: (string | null)[]): string | null {
  const ok = dates.filter((d): d is string => !!d && /^\d{4}-\d{2}-\d{2}$/.test(d)).sort();
  return ok.at(-1) ?? null;
}

const AREA = 'Ho Chi Minh City and Dong Nai';

/** Mô tả trang /warehouse/. */
export function warehousesDescription(
  count: number,
  priceFrom: number | null,
  checked: string | null,
): string {
  if (!priceFrom) {
    return `${count} warehouses in ${AREA}, sized to what you store. Tell us your cargo and see which can take it.`;
  }
  const tail = checked ? `, free space checked ${dayLabel(checked)}` : '';
  return `${count} warehouses in ${AREA}. ${price(priceFrom)}${tail}.`;
}
