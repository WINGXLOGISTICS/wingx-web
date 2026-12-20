import { describe, expect, it } from 'vitest';
import { isQuotePath, quoteHref, readQuoteLink } from './quote-link';

// SPEC R8 Đợt 2, mục 1: nút báo giá mang theo lựa chọn, form tự điền giá trị hợp lệ.

describe('quoteHref', () => {
  it('không có lựa chọn thì là /quote/ trống', () => {
    expect(quoteHref()).toBe('/en/quote/');
    expect(quoteHref({})).toBe('/en/quote/');
  });

  it('kho: dịch vụ, kho, đơn vị m², diện tích, số tháng', () => {
    expect(
      quoteHref({ service: 'warehouse', warehouse: 'song-than-3', area: 300, months: 12 }),
    ).toBe('/en/quote/?service=warehouse&warehouse=song-than-3&unit=m2&qty=300&months=12');
  });

  it('bỏ diện tích, số tháng không hợp lệ', () => {
    expect(quoteHref({ service: 'warehouse', warehouse: 'an-suong', area: 50.5, months: 0 })).toBe(
      '/en/quote/?service=warehouse&warehouse=an-suong',
    );
  });

  it('vận tải: mã dịch vụ đang mở; dịch vụ "soon" thì không kèm mã', () => {
    expect(quoteHref({ service: 'transport', tr: 'FCL' })).toBe(
      '/en/quote/?service=transport&tr=FCL',
    );
    expect(quoteHref({ service: 'all-in-one', tr: 'EXPRESS' })).toBe(
      '/en/quote/?service=all-in-one',
    );
  });

  it('kho + vận tải có giá trị riêng (SPEC R18 mục 11)', () => {
    const href = quoteHref({ service: 'warehouse-transport' });
    expect(href).toBe('/en/quote/?service=warehouse-transport');
    expect(readQuoteLink('?service=warehouse-transport', []).service).toBe('warehouse-transport');
    expect(readQuoteLink('?service=warehouse-transport', []).service).not.toBe('all-in-one');
  });
});

describe('readQuoteLink', () => {
  const warehouses = ['an-suong', 'song-than-3'];

  it('đọc lại đúng link đã dựng', () => {
    const href = quoteHref({
      service: 'warehouse',
      warehouse: 'song-than-3',
      area: 300,
      months: 12,
    });
    expect(readQuoteLink(href.slice(href.indexOf('?')), warehouses)).toEqual({
      service: 'warehouse',
      warehouse: 'song-than-3',
      unit: 'm2',
      qty: '300',
      months: '12',
      tr: [],
    });
    expect(readQuoteLink('?service=transport&tr=FCL&tr=LTL', warehouses)).toEqual({
      service: 'transport',
      tr: ['FCL', 'LTL'],
    });
  });

  it('bỏ qua giá trị sai, không báo lỗi', () => {
    expect(
      readQuoteLink(
        '?service=hack&warehouse=nowhere&unit=acre&qty=1.5&months=121&tr=Express&tr=XYZ',
        warehouses,
      ),
    ).toEqual({ tr: [] });
    expect(readQuoteLink('?qty=1000001&months=0', warehouses)).toEqual({ tr: [] });
    expect(readQuoteLink('', warehouses)).toEqual({ tr: [] });
  });
});

// SPEC R18 mục 8: link tới trang báo giá (mọi ngôn ngữ) mở popup, trừ khi đang ở chính trang đó.
describe('isQuotePath', () => {
  it('nhận trang báo giá của cả hai ngôn ngữ', () => {
    expect(isQuotePath(quoteHref({ service: 'warehouse' }, 'en').split('?')[0]!)).toBe(true);
    expect(isQuotePath(quoteHref({}, 'vi'))).toBe(true);
  });

  it('trang khác, trang đã gửi, trang lỗi thì không', () => {
    expect(isQuotePath('/')).toBe(false);
    expect(isQuotePath(`${quoteHref({}, 'en')}sent/`)).toBe(false);
    expect(isQuotePath('/en/warehouse/')).toBe(false);
  });
});
