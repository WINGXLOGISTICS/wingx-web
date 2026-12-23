import { describe, expect, it } from 'vitest';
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

  it('/kho-bai/', () => {
    expect(warehousesDescription(6, 150000, 'vi')).toBe(
      'WingX cho thuê 6 kho tại TP.HCM và Đồng Nai. Giá từ 150.000 đồng/m²/tháng, thuê theo m² hoặc theo pallet, diện tích chia theo nhu cầu.',
    );
    expect(warehousesDescription(6, null, 'vi')).toMatch(
      /^WingX cho thuê 6 kho tại TP.HCM và Đồng Nai/,
    );
  });

  it('ngày kiểm tra ở ô Key facts', () => {
    expect(checkedLabel('2026-12-17', 'vi')).toBe('Cập nhật 17/12/2026');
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
    expect(quoteHref({ service: 'warehouse' }, 'en')).toBe('/en/quote/?service=warehouse');
    expect(quoteHref({ service: 'warehouse' }, 'vi')).toBe(
      `${localizedPath('quote', 'vi')}?service=warehouse`,
    );
  });

  it('breadcrumb: "Trang chủ" trỏ /vi/', () => {
    const b = breadcrumbJsonLd([{ name: 'Kho bãi', path: '/kho-bai/' }], 'https://x.vn', 'vi');
    expect(b.itemListElement[0]).toEqual({
      '@type': 'ListItem',
      position: 1,
      name: 'Trang chủ',
      item: 'https://x.vn/',
    });
  });

  it('Service JSON-LD ghi ngôn ngữ', () => {
    const d = serviceJsonLd(
      { name: 'Cho thuê kho', serviceType: 'Warehousing', path: '/kho-bai/', description: 'x' },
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
    expect(trackingFields('transport', 'vi').label).toBe('Số vận đơn hoặc số container');
    expect(trackingFields('warehouse', 'vi').label).toBe('Số vận đơn');
    expect(trackingMailto('a@b.vn', 'WX-2026-0142', 'vi')).toBe(
      `mailto:a@b.vn?subject=${encodeURIComponent('Lô hàng có số vận đơn WX-2026-0142 đang ở đâu?')}`,
    );
    expect(trackingMailto('a@b.vn', 'WX-2026-0142')).toContain('Where%20is%20my%20shipment');
  });
});
