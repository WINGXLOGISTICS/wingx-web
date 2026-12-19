import { describe, expect, it } from 'vitest';
import { about } from '../content/about';
import { allInOne } from '../content/all-in-one';
import { transport } from '../content/transport';
import { latestCheck, warehouseLead, warehousesDescription } from './page-lead';

// SPEC R13 mục 4–6: câu đầu trang và mô tả trang có số, dựng từ dữ liệu Sanity.
const now = new Date('2026-12-19T10:00:00+07:00');
const full = {
  area: 1000,
  asOf: '2026-12-17',
  priceFrom: 150000,
  place: 'Song Than 3 Industrial Park, Di An',
  distances: ['25 km to Cat Lai port'],
};

describe('warehouseLead', () => {
  it('đủ số: diện tích trống, ngày, giá từ, khu vực, khoảng cách', () => {
    expect(warehouseLead(full, now)).toBe(
      '1,000 m² free as of 17 Dec 2026. From 150,000 VND/m² a month. Song Than 3 Industrial Park, Di An. 25 km to Cat Lai port.',
    );
  });

  it('thiếu phần nào thì bỏ phần đó', () => {
    expect(warehouseLead({ ...full, area: null, distances: [] }, now)).toBe(
      'From 150,000 VND/m² a month. Song Than 3 Industrial Park, Di An.',
    );
    expect(warehouseLead({ ...full, priceFrom: null, distances: null }, now)).toBe(
      '1,000 m² free as of 17 Dec 2026. Song Than 3 Industrial Park, Di An.',
    );
    expect(
      warehouseLead({ area: null, asOf: null, priceFrom: null, place: null, distances: null }, now),
    ).toBe('');
  });

  it('ngày kiểm tra quá cũ thì không nêu diện tích', () => {
    expect(warehouseLead({ ...full, asOf: '2026-09-01', distances: [] }, now)).toBe(
      'From 150,000 VND/m² a month. Song Than 3 Industrial Park, Di An.',
    );
  });

  it('nhiều khoảng cách: nối bằng dấu phẩy, bỏ ô trống', () => {
    expect(
      warehouseLead(
        {
          ...full,
          area: null,
          priceFrom: null,
          distances: ['25 km to Cat Lai port', ' ', '5 km to QL1A'],
        },
        now,
      ),
    ).toBe('Song Than 3 Industrial Park, Di An. 25 km to Cat Lai port, 5 km to QL1A.');
  });
});

describe('latestCheck', () => {
  it('ngày kiểm tra mới nhất', () => {
    expect(latestCheck(['2026-12-10', null, '2026-12-17', '2026-11-30'])).toBe('2026-12-17');
    expect(latestCheck([null])).toBeNull();
  });
});

describe('warehousesDescription', () => {
  it('số kho, khu vực, giá từ, ngày kiểm tra', () => {
    expect(warehousesDescription(6, 150000, '2026-12-17')).toBe(
      '6 warehouses in Ho Chi Minh City and Dong Nai. From 150,000 VND/m² a month, free space checked 17 Dec 2026.',
    );
  });

  it('thiếu giá hoặc ngày thì bỏ phần đó', () => {
    expect(warehousesDescription(6, null, null)).toBe(
      '6 warehouses in Ho Chi Minh City and Dong Nai, sized to what you store. Tell us your cargo and see which can take it.',
    );
    expect(warehousesDescription(6, 150000, null)).toBe(
      '6 warehouses in Ho Chi Minh City and Dong Nai. From 150,000 VND/m² a month.',
    );
  });
});

describe('mô tả trang viết tay (Nhi duyệt 19/12/2026)', () => {
  it('đúng chữ đã duyệt, dài 70 đến 160 ký tự', () => {
    expect(about.meta.description).toBe(
      'WingX Logistics gives SMEs in Ho Chi Minh City and Dong Nai one contact for warehousing, transport and customs, with prices shown before you book.',
    );
    expect(transport.meta.description).toBe(
      'FCL, LCL, FTL and LTL transport across southern Vietnam and the north to south corridor. Send your route and get a price by email.',
    );
    expect(allInOne.meta.description).toBe(
      'Storage, transport and customs clearance from one team, on one monthly invoice, for SMEs in southern Vietnam.',
    );
    for (const d of [about, transport, allInOne].map((c) => c.meta.description)) {
      expect(d.length).toBeGreaterThanOrEqual(70);
      expect(d.length).toBeLessThanOrEqual(160);
    }
  });
});
