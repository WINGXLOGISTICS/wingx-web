import { describe, expect, it } from 'vitest';
import { about } from '../content/about';
import { allInOneText } from '../content/all-in-one';
import { quoteText } from '../content/quote';
import { transportText } from '../content/transport';
import { warehouseText } from '../content/warehouse';
import { warehouseLead, warehousesDescription } from './page-lead';
import { brandedTitle } from './seo';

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

describe('warehousesDescription', () => {
  // SPEC R18 mục 17: không còn nói diện tích trống (rà sau phát hành 20/12/2026).
  it('số kho, khu vực, giá từ; không nhắc diện tích trống', () => {
    expect(warehousesDescription(6, 150000)).toBe(
      '6 warehouses for rent in Ho Chi Minh City and Dong Nai. From 150,000 VND/m² a month, by the m² or by the pallet, sized to your needs.',
    );
  });

  it('thiếu giá thì bỏ phần đó', () => {
    expect(warehousesDescription(6, null)).toBe(
      '6 warehouses for rent in Ho Chi Minh City and Dong Nai, sized to what you store. Tell us your cargo and see which can take it.',
    );
  });
});

describe('mô tả trang viết tay', () => {
  it('About đúng chữ Nhi duyệt 19/12/2026', () => {
    expect(about.meta.description).toBe(
      'WingX Logistics gives SMEs in Ho Chi Minh City and Dong Nai one contact for warehousing, transport and customs, with prices shown before you book.',
    );
  });

  // SPEC R20 mục 1.
  it('trang dịch vụ, cả hai ngôn ngữ: tiêu đề kèm đuôi tối đa 65 ký tự, mô tả 110 đến 160', () => {
    for (const l of ['en', 'vi'] as const) {
      const metas = [
        { ...warehouseText[l].landing.meta, description: warehousesDescription(6, 150000, l) },
        transportText[l].meta,
        allInOneText[l].meta,
        ...(l === 'en' ? [quoteText.en.quote.meta] : []),
      ];
      for (const m of metas) {
        const title = brandedTitle(m.title);
        expect(title, m.title).toMatch(/ \| WingX Logistics$/);
        expect(title.length, title).toBeLessThanOrEqual(65);
        expect(m.title, m.title).toMatch(/TP\.HCM|Ho Chi Minh City|quote/);
        expect(m.description.length, m.description).toBeGreaterThanOrEqual(110);
        expect(m.description.length, m.description).toBeLessThanOrEqual(160);
      }
    }
  });
});
