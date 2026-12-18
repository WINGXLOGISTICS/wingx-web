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

export interface WarehouseEstimateInput {
  area: number;
  months: number;
  dangerousGoods?: boolean;
}

export type WarehouseEstimate =
  | { kind: 'estimate'; ratePerM2: number; monthlyTotal: number }
  | {
      kind: 'quote-by-email';
      reason: 'dangerous-goods' | 'below-min-area' | 'outside-tiers' | 'invalid-input';
    };

export function estimateWarehouse(
  table: WarehousePriceTable,
  input: WarehouseEstimateInput,
): WarehouseEstimate {
  assertValidTable(table);

  if (input.dangerousGoods) return { kind: 'quote-by-email', reason: 'dangerous-goods' };

  const { area, months } = input;
  const firstBand = table.durationBands[0] ?? 1;
  if (!Number.isFinite(area) || !Number.isFinite(months) || area <= 0 || months < firstBand) {
    return { kind: 'quote-by-email', reason: 'invalid-input' };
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
  if (ratePerM2 === undefined) return { kind: 'quote-by-email', reason: 'invalid-input' };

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
