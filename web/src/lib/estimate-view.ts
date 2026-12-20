import {
  estimateWarehouse,
  isValidArea,
  isValidMonths,
  MAX_AREA,
  MAX_MONTHS,
  type WarehousePriceTable,
} from '@wingx/pricing';
import { formatNumber } from './i18n/format';

export interface EstimateLines {
  rateLine: string;
  total: string;
  perLine: string;
  hasPrice: boolean;
  /** Câu lỗi dưới ô diện tích / số tháng (SPEC R8 Đợt 2, mục 2). Có lỗi thì không hiện giá. */
  areaError: string | null;
  monthsError: string | null;
}

const fmt = (n: number) => formatNumber(n, 'en');

export const estimateErrors = {
  area: 'Enter a whole number of m², like 200.',
  months: (min: number) => `Enter ${min} to ${MAX_MONTHS} months.`,
};

/**
 * Chữ hiển thị trong ô ước tính giá. Chữ lấy theo mockup Main.dc.html ('home')
 * và WarehouseDetail.dc.html ('detail': trang đã ghi tên kho nên không lặp lại).
 */
export function estimateLines(
  table: WarehousePriceTable,
  warehouse: { name: string; dangerousGoods: boolean; availableArea?: number | null },
  input: { area: number; months: number },
  variant: 'home' | 'detail' = 'home',
): EstimateLines {
  const firstBand = table.durationBands[0] ?? 1;
  const areaError = isValidArea(input.area) ? null : estimateErrors.area;
  const monthsError = isValidMonths(input.months, firstBand)
    ? null
    : estimateErrors.months(firstBand);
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
    const rate = `${fmt(result.ratePerM2)} VND/m²/month × ${fmt(input.area)} m²`;
    return {
      rateLine: variant === 'home' ? `${warehouse.name}: ${rate}` : rate,
      total: `${fmt(result.monthlyTotal)} VND`,
      // Giá tạm trong Sanity: mọi chỗ ghi "reference price" (SPEC R8 Đợt 3, mục 1).
      perLine: 'per month, reference price, excl. VAT',
      hasPrice: true,
      ...ok,
    };
  }
  return {
    rateLine:
      result.reason === 'dangerous-goods'
        ? 'Dangerous goods are quoted by email after we review your MSDS.'
        : result.reason === 'above-max-area'
          ? `For more than ${fmt(Math.min(maxArea, MAX_AREA))} m² at ${warehouse.name}, we quote by email.`
          : result.reason === 'outside-tiers'
            ? `For ${fmt(input.area)} m² we quote by email.`
            : `Under ${fmt(minArea(table))} m²? We quote by email.`,
    total: 'Ask us',
    perLine: 'We reply by email as soon as possible',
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
