/**
 * Ước tính giá thuê kho theo bậc diện tích và số tháng.
 * Bảng giá được truyền vào (lấy từ Sanity), module này không chứa con số giá nào.
 */

export interface WarehousePriceTier {
  /** Diện tích tối thiểu (m²) để áp bậc này. */
  minArea: number;
  /** Diện tích tối đa (m²) của bậc, tính cả mốc này. Bỏ trống = không giới hạn. */
  maxArea?: number | null;
  /** VND/m²/tháng, chưa VAT. Phần tử thứ i ứng với durationBands[i]. */
  rates: number[];
}

export interface WarehousePriceTable {
  /** Số tháng tối thiểu của từng cột giá, tăng dần, ví dụ [1, 3, 6, 12]. */
  durationBands: number[];
  tiers: WarehousePriceTier[];
}

/** Giới hạn giống form báo giá (packages/quote): diện tích nguyên 1..MAX_AREA, tháng nguyên 1..MAX_MONTHS. */
export const MAX_AREA = 1_000_000;
export const MAX_MONTHS = 120;

const wholeIn = (n: number, min: number, max: number) =>
  Number.isInteger(n) && n >= min && n <= max;

/** Diện tích hợp lệ cho ô "Area (m²)": số nguyên từ 1. Lớn hơn mức trần thì là 'above-max-area'. */
export const isValidArea = (area: number) => wholeIn(area, 1, Number.MAX_SAFE_INTEGER);

/** Số tháng hợp lệ: số nguyên từ cột giá đầu tiên (mặc định 1) đến MAX_MONTHS. */
export const isValidMonths = (months: number, min = 1) => wholeIn(months, min, MAX_MONTHS);

export interface WarehouseEstimateInput {
  area: number;
  months: number;
  dangerousGoods?: boolean;
  /** Mức trần (m²), ví dụ diện tích trống của kho. Bỏ trống = MAX_AREA. */
  maxArea?: number | null;
}

export type WarehouseEstimate =
  | { kind: 'estimate'; ratePerM2: number; monthlyTotal: number }
  | {
      kind: 'quote-by-email';
      reason:
        | 'dangerous-goods'
        | 'below-min-area'
        | 'outside-tiers'
        | 'above-max-area'
        | 'invalid-area'
        | 'invalid-months';
    };

export function estimateWarehouse(
  table: WarehousePriceTable,
  input: WarehouseEstimateInput,
): WarehouseEstimate {
  assertValidTable(table);

  if (input.dangerousGoods) return { kind: 'quote-by-email', reason: 'dangerous-goods' };

  const { area, months } = input;
  const firstBand = table.durationBands[0] ?? 1;
  if (!isValidArea(area)) return { kind: 'quote-by-email', reason: 'invalid-area' };
  if (!isValidMonths(months, firstBand))
    return { kind: 'quote-by-email', reason: 'invalid-months' };
  if (area > Math.min(input.maxArea ?? MAX_AREA, MAX_AREA)) {
    return { kind: 'quote-by-email', reason: 'above-max-area' };
  }

  const tier = [...table.tiers]
    .sort((a, b) => b.minArea - a.minArea)
    .find((t) => area >= t.minArea);
  if (!tier) return { kind: 'quote-by-email', reason: 'below-min-area' };
  // Khoảng giữa hai bậc chưa có giá: nhân viên báo giá.
  if (tier.maxArea != null && area > tier.maxArea) {
    return { kind: 'quote-by-email', reason: 'outside-tiers' };
  }

  // Vòng lặp thường (không dùng findLastIndex) để chạy được cả trong Apps Script.
  let col = -1;
  table.durationBands.forEach((band, i) => {
    if (months >= band) col = i;
  });
  const ratePerM2 = tier.rates[col];
  if (ratePerM2 === undefined) return { kind: 'quote-by-email', reason: 'invalid-months' };

  return { kind: 'estimate', ratePerM2, monthlyTotal: Math.round(ratePerM2 * area) };
}

function assertValidTable(table: WarehousePriceTable): void {
  const bands = table.durationBands;
  if (bands.length === 0 || bands.some((b, i) => !(b > 0) || (i > 0 && b <= bands[i - 1]!))) {
    throw new Error('Price table: durationBands must be positive and increasing');
  }
  for (const tier of table.tiers) {
    if (tier.maxArea != null && !(tier.maxArea >= tier.minArea)) {
      throw new Error(`Price table: tier ${tier.minArea} m² has maxArea below minArea`);
    }
    if (tier.rates.length !== bands.length || tier.rates.some((r) => !(r > 0))) {
      throw new Error(
        `Price table: tier ${tier.minArea} m² must have ${bands.length} positive rates`,
      );
    }
  }
}
