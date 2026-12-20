import {
  estimateWarehouse,
  isValidArea,
  isValidMonths,
  MAX_AREA,
  MAX_MONTHS,
  type WarehousePriceTable,
} from '@wingx/pricing';
import { formatNumber } from './i18n/format';
import type { Locale } from './i18n/locales';

export interface EstimateLines {
  rateLine: string;
  total: string;
  perLine: string;
  hasPrice: boolean;
  /** Câu lỗi dưới ô diện tích / số tháng (SPEC R8 Đợt 2, mục 2). Có lỗi thì không hiện giá. */
  areaError: string | null;
  monthsError: string | null;
}

/** Chữ theo ngôn ngữ (SPEC R14 mục 3). */
const T = {
  en: {
    area: 'Enter a whole number of m², like 200.',
    months: (min: number) => `Enter ${min} to ${MAX_MONTHS} months.`,
    rate: (r: string, a: string) => `${r} VND/m²/month × ${a} m²`,
    total: (v: string) => `${v} VND`,
    per: 'per month, reference price, excl. VAT',
    dg: 'Dangerous goods are quoted by email after we review your MSDS.',
    above: (a: string, name: string) => `For more than ${a} m² at ${name}, we quote by email.`,
    outside: (a: string) => `For ${a} m² we quote by email.`,
    under: (a: string) => `Under ${a} m²? We quote by email.`,
    ask: 'Ask us',
    reply: 'We reply by email as soon as possible',
  },
  vi: {
    area: 'Nhập diện tích là số nguyên, ví dụ 200.',
    months: (min: number) => `Nhập từ ${min} đến ${MAX_MONTHS} tháng.`,
    rate: (r: string, a: string) => `${r} đồng/m²/tháng × ${a} m²`,
    total: (v: string) => `${v} đồng`,
    per: 'mỗi tháng, giá tham khảo, chưa gồm thuế giá trị gia tăng',
    dg: 'Hàng nguy hiểm được báo giá qua email sau khi WingX xem phiếu an toàn hóa chất của bạn.',
    above: (a: string, name: string) => `Trên ${a} m² tại kho ${name}, WingX báo giá qua email.`,
    outside: (a: string) => `Với ${a} m², WingX báo giá qua email.`,
    under: (a: string) => `Dưới ${a} m²? WingX báo giá qua email.`,
    ask: 'Liên hệ',
    reply: 'WingX trả lời qua email sớm nhất có thể',
  },
} as const;

export const estimateErrors = { area: T.en.area, months: T.en.months };

/**
 * Chữ hiển thị trong ô ước tính giá. Chữ lấy theo mockup Main.dc.html ('home')
 * và WarehouseDetail.dc.html ('detail': trang đã ghi tên kho nên không lặp lại).
 */
export function estimateLines(
  table: WarehousePriceTable,
  warehouse: { name: string; dangerousGoods: boolean; availableArea?: number | null },
  input: { area: number; months: number },
  variant: 'home' | 'detail' = 'home',
  l: Locale = 'en',
): EstimateLines {
  const t = T[l];
  const fmt = (n: number) => formatNumber(n, l);
  const firstBand = table.durationBands[0] ?? 1;
  const areaError = isValidArea(input.area) ? null : t.area;
  const monthsError = isValidMonths(input.months, firstBand)
    ? null
    : t.months(firstBand);
  if (areaError || monthsError) {
    return { rateLine: '', total: '', perLine: '', hasPrice: false, areaError, monthsError };
  }

  const maxArea = warehouse.availableArea ?? MAX_AREA;
  const result = estimateWarehouse(table, {
    ...input,
    dangerousGoods: warehouse.dangerousGoods,
    maxArea,
  });
  const ok = { areaError: null, monthsError: null };
  if (result.kind === 'estimate') {
    const rate = t.rate(fmt(result.ratePerM2), fmt(input.area));
    return {
      rateLine: variant === 'home' ? `${warehouse.name}: ${rate}` : rate,
      total: t.total(fmt(result.monthlyTotal)),
      // Giá tạm trong Sanity: mọi chỗ ghi "reference price" (SPEC R8 Đợt 3, mục 1).
      perLine: t.per,
      hasPrice: true,
      ...ok,
    };
  }
  return {
    rateLine:
      result.reason === 'dangerous-goods'
        ? t.dg
        : result.reason === 'above-max-area'
          ? t.above(fmt(Math.min(maxArea, MAX_AREA)), warehouse.name)
          : result.reason === 'outside-tiers'
            ? t.outside(fmt(input.area))
            : t.under(fmt(minArea(table))),
    total: t.ask,
    perLine: t.reply,
    hasPrice: false,
    ...ok,
  };
}

const minArea = (table: WarehousePriceTable) => Math.min(...table.tiers.map((t) => t.minArea));

/** Giá thấp nhất trong bảng, cho dòng "From … VND/m²/month". */
export function lowestRate(table: WarehousePriceTable): number | undefined {
  const all = table.tiers.flatMap((t) => t.rates).filter((r) => r > 0);
  return all.length ? Math.min(...all) : undefined;
}

/** Thuộc tính báo lỗi cho ô nhập, giống form báo giá. */
export function fieldError(error: string | null | undefined, id: string) {
  return error ? { 'aria-invalid': true as const, 'aria-describedby': id } : {};
}
