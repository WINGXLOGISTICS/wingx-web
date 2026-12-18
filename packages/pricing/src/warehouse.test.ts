import { describe, expect, it } from 'vitest';
import {
  estimateWarehouse,
  isValidArea,
  isValidMonths,
  MAX_AREA,
  MAX_MONTHS,
  type WarehousePriceTable,
} from './warehouse';

// Bảng giá này chỉ dùng cho test, chép từ mockup WarehouseDetail.dc.html (chưa xác nhận).
// Giá thật nằm trong Sanity, không đặt ở code.
const table: WarehousePriceTable = {
  durationBands: [1, 3, 6, 12],
  tiers: [
    { minArea: 50, rates: [191000, 186000, 180000, 175000] },
    { minArea: 100, rates: [184000, 178000, 173000, 168000] },
    { minArea: 250, rates: [177000, 172000, 167000, 162000] },
    { minArea: 550, rates: [170000, 165000, 160000, 156000] },
    { minArea: 1050, rates: [163000, 159000, 154000, 150000] },
  ],
};

describe('estimateWarehouse', () => {
  it('tính giá theo bậc diện tích và số tháng', () => {
    expect(estimateWarehouse(table, { area: 200, months: 6 })).toEqual({
      kind: 'estimate',
      ratePerM2: 173000,
      monthlyTotal: 34_600_000,
    });
  });

  it.each([
    [50, 1, 191000],
    [99, 2, 191000],
    [100, 3, 178000],
    [249, 5, 178000],
    [250, 6, 167000],
    [550, 11, 160000],
    [550, 2, 170000],
    [1050, 12, 150000],
    [5000, 36, 150000],
  ])('mốc bậc: %i m², %i tháng → %i VND/m²', (area, months, rate) => {
    const result = estimateWarehouse(table, { area, months });
    expect(result).toMatchObject({ kind: 'estimate', ratePerM2: rate });
  });

  it('dưới diện tích nhỏ nhất thì báo giá qua email', () => {
    expect(estimateWarehouse(table, { area: 49, months: 6 })).toEqual({
      kind: 'quote-by-email',
      reason: 'below-min-area',
    });
  });

  // SPEC R8 Đợt 2, mục 2: báo đúng ô đang sai.
  it.each([0, -5, 50.5, Number.NaN, Number.POSITIVE_INFINITY])(
    'diện tích %s không hợp lệ: báo ô diện tích',
    (area) => {
      expect(estimateWarehouse(table, { area, months: 6 })).toEqual({
        kind: 'quote-by-email',
        reason: 'invalid-area',
      });
    },
  );

  it.each([0, 0.5, 121, -1, Number.NaN])('số tháng %s không hợp lệ: báo ô số tháng', (months) => {
    expect(estimateWarehouse(table, { area: 200, months })).toEqual({
      kind: 'quote-by-email',
      reason: 'invalid-months',
    });
  });

  it('cả hai ô sai thì báo diện tích trước', () => {
    expect(estimateWarehouse(table, { area: 0, months: 0 })).toMatchObject({
      reason: 'invalid-area',
    });
  });

  it('120 tháng vẫn tính', () => {
    expect(estimateWarehouse(table, { area: 200, months: 120 })).toMatchObject({
      kind: 'estimate',
      ratePerM2: 168000,
    });
  });

  it('trên mức trần thì báo giá qua email; mặc định trần bằng giới hạn của form', () => {
    expect(estimateWarehouse(table, { area: 1001, months: 6, maxArea: 1000 })).toEqual({
      kind: 'quote-by-email',
      reason: 'above-max-area',
    });
    expect(estimateWarehouse(table, { area: 1000, months: 6, maxArea: 1000 })).toMatchObject({
      kind: 'estimate',
    });
    expect(estimateWarehouse(table, { area: 99_999_999, months: 6 })).toEqual({
      kind: 'quote-by-email',
      reason: 'above-max-area',
    });
    expect(estimateWarehouse(table, { area: MAX_AREA, months: 6 })).toMatchObject({
      kind: 'estimate',
    });
  });

  it('kiểm tra từng ô dùng chung luật với form báo giá', () => {
    expect([1, 200, MAX_AREA].every(isValidArea)).toBe(true);
    expect([0, 1.5, -3].some(isValidArea)).toBe(false);
    expect(MAX_MONTHS).toBe(120);
    expect([1, 12, 120].every((m) => isValidMonths(m))).toBe(true);
    expect([0, 2.5, 121].some((m) => isValidMonths(m))).toBe(false);
    expect(isValidMonths(2, 3)).toBe(false);
  });

  describe('bậc có diện tích tối đa (Đến m²)', () => {
    // Giống bảng giá dùng chung cho 6 kho: giữa các bậc có khoảng chưa quy định.
    const gapped: WarehousePriceTable = {
      durationBands: [1, 3, 6, 12],
      tiers: [
        { minArea: 50, maxArea: 50, rates: [191000, 186000, 180000, 175000] },
        { minArea: 100, maxArea: 200, rates: [184000, 178000, 173000, 168000] },
        { minArea: 1050, rates: [163000, 159000, 154000, 150000] },
      ],
    };

    it.each([
      [50, 191000],
      [100, 184000],
      [200, 184000],
      [1050, 163000],
      [9000, 163000],
    ])('%i m² nằm trong bậc → %i VND/m²', (area, rate) => {
      expect(estimateWarehouse(gapped, { area, months: 1 })).toMatchObject({
        kind: 'estimate',
        ratePerM2: rate,
      });
    });

    it.each([51, 99, 201, 1049])('%i m² ở khoảng chưa quy định thì báo giá qua email', (area) => {
      expect(estimateWarehouse(gapped, { area, months: 6 })).toEqual({
        kind: 'quote-by-email',
        reason: 'outside-tiers',
      });
    });

    it('từ chối bậc có Đến m² nhỏ hơn Từ m²', () => {
      expect(() =>
        estimateWarehouse(
          { durationBands: [1], tiers: [{ minArea: 100, maxArea: 50, rates: [1] }] },
          { area: 100, months: 1 },
        ),
      ).toThrow(/maxArea/);
    });
  });

  it('kho hàng nguy hiểm luôn báo giá qua email', () => {
    expect(estimateWarehouse(table, { area: 200, months: 6, dangerousGoods: true })).toEqual({
      kind: 'quote-by-email',
      reason: 'dangerous-goods',
    });
  });

  it('không phụ thuộc thứ tự bậc trong bảng', () => {
    const shuffled = { ...table, tiers: [...table.tiers].reverse() };
    expect(estimateWarehouse(shuffled, { area: 200, months: 6 })).toMatchObject({
      ratePerM2: 173000,
    });
  });

  it('từ chối bảng giá sai cấu trúc', () => {
    const broken = { ...table, tiers: [{ minArea: 50, rates: [1, 2] }] };
    expect(() => estimateWarehouse(broken, { area: 200, months: 6 })).toThrow(/rates/);
  });
});
