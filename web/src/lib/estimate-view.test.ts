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

  it('dưới 50 m² hoặc số nhập sai thì báo giá qua email', () => {
    for (const input of [
      { area: 20, months: 6 },
      { area: 200, months: 0 },
    ]) {
      expect(estimateLines(table, { name: 'X', dangerousGoods: false }, input)).toMatchObject({
        rateLine: 'Under 50 m²? We quote by email.',
        total: 'Ask us',
        perLine: 'We reply by email as soon as possible',
      });
    }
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
      perLine: 'per month, excl. VAT',
      hasPrice: true,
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
