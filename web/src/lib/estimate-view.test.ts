import { describe, expect, it } from 'vitest';
import type { WarehousePriceTable } from '@wingx/pricing';
import { estimateLines } from './estimate-view';

const table: WarehousePriceTable = {
  durationBands: [1, 3, 6, 12],
  tiers: [
    { minArea: 50, rates: [4, 3, 2, 1].map((n) => n * 10000) },
    { minArea: 100, rates: [4, 3, 2, 1].map((n) => n * 9000) },
  ],
};

describe('estimateLines', () => {
  it('có giá thì ghi đơn giá, tổng và ghi chú tham khảo', () => {
    expect(
      estimateLines(
        table,
        { name: 'Song Than 3', dangerousGoods: false },
        { area: 200, months: 6 },
      ),
    ).toEqual({
      rateLine: 'Song Than 3: 18,000 VND/m²/month × 200 m²',
      total: '3,600,000 VND',
      perLine: 'per month, reference price, excl. VAT',
      hasPrice: true,
      areaError: null,
      monthsError: null,
    });
  });

  it('kho hàng nguy hiểm thì mời báo giá qua email', () => {
    expect(
      estimateLines(
        table,
        { name: 'Dangerous goods', dangerousGoods: true },
        { area: 200, months: 6 },
      ),
    ).toMatchObject({
      rateLine: 'Dangerous goods are quoted by email after we review your MSDS.',
      total: 'Ask us',
      hasPrice: false,
    });
  });

  it('dưới 50 m² thì báo giá qua email', () => {
    expect(
      estimateLines(table, { name: 'X', dangerousGoods: false }, { area: 20, months: 6 }),
    ).toMatchObject({
      rateLine: 'Under 50 m²? We quote by email.',
      total: 'Ask us',
      perLine: 'We reply by email as soon as possible',
      areaError: null,
      monthsError: null,
    });
  });

  // SPEC R8 Đợt 2, mục 2: báo đúng ô đang sai, không hiện giá.
  it('số tháng 0 báo ở ô số tháng, không nói "Under 50 m²"', () => {
    const r = estimateLines(table, { name: 'X', dangerousGoods: false }, { area: 200, months: 0 });
    expect(r).toEqual({
      rateLine: '',
      total: '',
      perLine: '',
      hasPrice: false,
      areaError: null,
      monthsError: 'Enter 1 to 120 months.',
    });
  });

  it('diện tích lẻ hoặc 0 báo ở ô diện tích; sai cả hai thì báo cả hai', () => {
    for (const area of [50.5, 0]) {
      expect(
        estimateLines(table, { name: 'X', dangerousGoods: false }, { area, months: 6 }),
      ).toMatchObject({
        areaError: 'Enter a whole number of m², like 200.',
        monthsError: null,
        hasPrice: false,
        total: '',
      });
    }
    expect(
      estimateLines(table, { name: 'X', dangerousGoods: false }, { area: 0, months: 121 }),
    ).toMatchObject({
      areaError: 'Enter a whole number of m², like 200.',
      monthsError: 'Enter 1 to 120 months.',
    });
  });

  it('trên diện tích trống của kho thì mời báo giá qua email', () => {
    expect(
      estimateLines(
        table,
        { name: 'Song Than 3', dangerousGoods: false, availableArea: 1000 },
        { area: 1500, months: 6 },
      ),
    ).toMatchObject({
      rateLine: 'For more than 1,000 m² at Song Than 3, we quote by email.',
      total: 'Ask us',
      hasPrice: false,
      areaError: null,
    });
  });

  it('kho chưa có diện tích trống: trần là 1,000,000 m²', () => {
    expect(
      estimateLines(
        table,
        { name: 'X', dangerousGoods: false, availableArea: null },
        { area: 99_999_999, months: 6 },
      ),
    ).toMatchObject({ rateLine: 'For more than 1,000,000 m² at X, we quote by email.' });
  });
});

describe('estimateLines trên trang Chi tiết kho', () => {
  it('không lặp tên kho, chữ theo mockup WarehouseDetail', () => {
    expect(
      estimateLines(
        table,
        { name: 'Song Than 3', dangerousGoods: false },
        { area: 200, months: 6 },
        'detail',
      ),
    ).toEqual({
      rateLine: '18,000 VND/m²/month × 200 m²',
      total: '3,600,000 VND',
      perLine: 'per month, reference price, excl. VAT',
      hasPrice: true,
      areaError: null,
      monthsError: null,
    });
  });

  it('diện tích nằm giữa hai bậc thì báo giá qua email', () => {
    const gapped: WarehousePriceTable = {
      durationBands: [1],
      tiers: [
        { minArea: 50, maxArea: 50, rates: [10000] },
        { minArea: 100, rates: [9000] },
      ],
    };
    expect(
      estimateLines(gapped, { name: 'X', dangerousGoods: false }, { area: 80, months: 1 }),
    ).toMatchObject({ rateLine: 'For 80 m² we quote by email.', hasPrice: false });
  });
});
