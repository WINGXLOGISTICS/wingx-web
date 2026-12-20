import { describe, expect, it } from 'vitest';
import type { WarehousePriceTable } from '@wingx/pricing';
import { estimateLines } from '../estimate-view';
import { checkedLabel } from '../free-space';
import { footerLines } from '../footer';
import { warehouseLead, warehousesDescription } from '../page-lead';
import { quoteHref } from '../quote-link';
import { breadcrumbJsonLd, serviceJsonLd } from '../seo';
import { serviceCta, serviceRows } from '../transport-view';
import { trackingFields, trackingMailto } from '../tracking';
import { matchLine } from '../warehouse-view';
import { localizedPath } from './routes';

// SPEC R14 mục 3: hàm dựng câu từ dữ liệu có bản tiếng Việt; bản tiếng Anh giữ nguyên.

const now = new Date('2026-12-19T10:00:00+07:00');
const lead = {
  area: 1000,
  asOf: '2026-12-17',
  priceFrom: 150000,
  place: 'KCN Sóng Thần 3, Dĩ An',
  distances: ['28 km tới cảng Cát Lái'],
};

describe('câu đầu trang và mô tả trang', () => {
  it('trang kho', () => {
    expect(warehouseLead(lead, now, 'vi')).toBe(
      'Còn trống 1.000 m², cập nhật 17/12/2026. Giá thuê từ 150.000 đồng/m²/tháng. KCN Sóng Thần 3, Dĩ An. 28 km tới cảng Cát Lái.',
    );
  });

  it('/vi/kho-bai/', () => {
    expect(warehousesDescription(6, 150000, '2026-12-17', 'vi')).toBe(
      '6 kho tại TP.HCM và Đồng Nai. Giá thuê từ 150.000 đồng/m²/tháng, diện tích trống cập nhật 17/12/2026.',
    );
    expect(warehousesDescription(6, null, null, 'vi')).toMatch(/^6 kho tại TP.HCM và Đồng Nai/);
  });

  it('ngày kiểm tra ở ô Key facts', () => {
    expect(checkedLabel('2026-12-17', 'vi')).toBe('Cập nhật 17/12/2026');
  });
});

describe('ước tính giá', () => {
  const table: WarehousePriceTable = {
    durationBands: [1, 3, 6, 12],
    tiers: [
      { minArea: 50, rates: [4, 3, 2, 1].map((n) => n * 10000) },
      { minArea: 100, rates: [4, 3, 2, 1].map((n) => n * 9000) },
    ],
  };
  const wh = { name: 'Sóng Thần 3', dangerousGoods: false };

  it('có giá: đơn giá, tổng, ghi chú theo tiếng Việt', () => {
    expect(estimateLines(table, wh, { area: 200, months: 6 }, 'home', 'vi')).toMatchObject({
      rateLine: 'Sóng Thần 3: 18.000 đồng/m²/tháng × 200 m²',
      total: '3.600.000 đồng',
      perLine: 'mỗi tháng, giá tham khảo, chưa gồm thuế giá trị gia tăng',
      hasPrice: true,
    });
  });

  it('báo giá qua email và câu lỗi bằng tiếng Việt', () => {
    expect(estimateLines(table, wh, { area: 20, months: 6 }, 'home', 'vi')).toMatchObject({
      rateLine: 'Dưới 50 m²? WingX báo giá qua email.',
      total: 'Liên hệ',
      perLine: 'WingX trả lời qua email sớm nhất có thể',
    });
    expect(estimateLines(table, wh, { area: 1.5, months: 0 }, 'home', 'vi')).toMatchObject({
      areaError: 'Nhập diện tích là số nguyên, ví dụ 200.',
      monthsError: 'Nhập từ 1 đến 120 tháng.',
    });
  });
});

describe('chân trang', () => {
  it('nhãn dòng pháp lý bằng tiếng Việt', () => {
    expect(
      footerLines(
        {
          email: 'info@wingx-logistics.vn',
          hotline: null,
          legalName: 'Công ty Mẫu',
          taxCode: '0123456789',
          headOffice: 'Số 1 Đường A',
          address: 'Số 2 Đường C',
          transportLicence: '79-01',
          linkedinUrl: null,
          facebookUrl: null,
          gbpUrl: null,
        },
        'vi',
      ),
    ).toEqual([
      'Công ty Mẫu, mã số thuế 0123456789',
      'Trụ sở chính: Số 1 Đường A',
      'Văn phòng: Số 2 Đường C',
      'Giấy phép kinh doanh vận tải bằng xe ô tô số 79-01',
    ]);
  });
});

describe('dịch vụ vận tải', () => {
  const s = {
    name: 'Hàng nguyên container',
    code: 'FCL',
    status: 'live' as const,
    coverage: 'TP.HCM, Hà Nội, Hải Phòng',
    vehicle: null,
    pricing: 'Theo container',
    bestFor: null,
  };
  it('nút và nhãn dòng', () => {
    expect(serviceCta(s, 'transport', 'vi')).toBe('Nhận báo giá hàng nguyên container');
    expect(serviceCta({ ...s, status: 'soon' }, 'transport', 'vi')).toBe('Báo tôi khi mở');
    expect(serviceCta(s, 'all-in-one', 'vi')).toBe('Nhận báo giá');
    expect(serviceRows(s, 'vi')).toEqual([
      ['Phạm vi', 'TP.HCM, Hà Nội, Hải Phòng'],
      ['Cách tính giá', 'Theo container'],
    ]);
  });
});

describe('khác', () => {
  it('số kho phù hợp', () => {
    expect(matchLine(3, 'vi')).toBe('3 KHO PHÙ HỢP');
  });

  it('link báo giá: trang tiếng Việt khi đã có, chưa có thì trang tiếng Anh', () => {
    expect(quoteHref({ service: 'warehouse' }, 'en')).toBe('/quote/?service=warehouse');
    expect(quoteHref({ service: 'warehouse' }, 'vi')).toBe(
      `${localizedPath('quote', 'vi')}?service=warehouse`,
    );
  });

  it('breadcrumb: "Trang chủ" trỏ /vi/', () => {
    const b = breadcrumbJsonLd([{ name: 'Kho bãi', path: '/vi/kho-bai/' }], 'https://x.vn', 'vi');
    expect(b.itemListElement[0]).toEqual({
      '@type': 'ListItem',
      position: 1,
      name: 'Trang chủ',
      item: 'https://x.vn/vi/',
    });
  });

  it('Service JSON-LD ghi ngôn ngữ', () => {
    const d = serviceJsonLd(
      { name: 'Cho thuê kho', serviceType: 'Warehousing', path: '/vi/kho-bai/', description: 'x' },
      'https://x.vn',
      'vi',
    );
    expect(d.inLanguage).toBe('vi');
    expect(
      serviceJsonLd({ name: 'a', serviceType: 'b', path: '/', description: 'c' }, 'https://x.vn')
        .inLanguage,
    ).toBe('en');
  });
});

describe('tra cứu', () => {
  it('ô nhập và tiêu đề thư bằng tiếng Việt', () => {
    expect(trackingFields('transport', 'vi').label).toBe('Mã đơn hàng hoặc số container');
    expect(trackingFields('warehouse', 'vi').label).toBe('Mã đơn hàng hoặc số phiếu nhập kho');
    expect(trackingMailto('a@b.vn', 'WX-2026-0142', 'vi')).toBe(
      `mailto:a@b.vn?subject=${encodeURIComponent('Đơn hàng WX-2026-0142 đang ở đâu?')}`,
    );
    expect(trackingMailto('a@b.vn', 'WX-2026-0142')).toContain('Where%20is%20my%20order');
  });
});
