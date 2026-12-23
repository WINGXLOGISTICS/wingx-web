// Câu đầu trang và mô tả trang có số (SPEC R13 mục 4–6). Mọi số lấy từ Sanity.
import { dayLabel, freshArea } from './free-space';
import { formatDate, formatNumber } from './i18n/format';
import type { Locale } from './i18n/locales';

/** Chữ theo ngôn ngữ (SPEC R14 mục 3). */
const T = {
  en: {
    price: (v: string) => `From ${v} VND/m² a month`,
    free: (a: string, d: string) => `${a} m² free as of ${d}`,
    noPrice: (c: number) =>
      `${c} warehouses for rent in Ho Chi Minh City and Dong Nai, sized to what you store. Tell us your cargo and see which can take it.`,
    withPrice: (c: number, price: string) =>
      `${c} warehouses for rent in Ho Chi Minh City and Dong Nai. From ${price} VND/m² a month, by the m² or by the pallet, sized to your needs.`,
  },
  vi: {
    price: (v: string) => `Giá thuê từ ${v} đồng/m²/tháng`,
    free: (a: string, d: string) => `Còn trống ${a} m², cập nhật ${d}`,
    noPrice: (c: number) =>
      `WingX cho thuê ${c} kho tại TP.HCM và Đồng Nai, chọn diện tích theo lượng hàng của bạn. Cho WingX biết bạn cần lưu hàng gì để xem kho nào phù hợp.`,
    withPrice: (c: number, price: string) =>
      `WingX cho thuê ${c} kho tại TP.HCM và Đồng Nai. Giá từ ${price} đồng/m²/tháng, thuê theo m² hoặc theo pallet, diện tích chia theo nhu cầu.`,
  },
} as const;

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
export function warehouseLead(w: LeadInput, now: Date, l: Locale = 'en'): string {
  const t = T[l];
  const n = (v: number) => formatNumber(v, l);
  const area = freshArea(w.area, w.asOf, now);
  const near = (w.distances ?? []).map((d) => d.trim()).filter(Boolean);
  return [
    area != null && w.asOf
      ? t.free(n(area), l === 'vi' ? formatDate(w.asOf, 'vi') : dayLabel(w.asOf))
      : '',
    w.priceFrom ? t.price(n(w.priceFrom)) : '',
    w.place?.trim() ?? '',
    near.join(', '),
  ]
    .filter(Boolean)
    .map((s) => `${s}.`)
    .join(' ');
}

/** Mô tả trang /warehouse/. Không nhắc diện tích trống (SPEC R18 mục 17). */
export function warehousesDescription(
  count: number,
  priceFrom: number | null,
  l: Locale = 'en',
): string {
  const t = T[l];
  return priceFrom ? t.withPrice(count, formatNumber(priceFrom, l)) : t.noPrice(count);
}
