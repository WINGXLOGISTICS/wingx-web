// Chữ của trang Kho (WhLanding5.dc.html) và Chi tiết kho (WarehouseDetail.dc.html).
// Dữ liệu từng kho nằm trong Sanity, không ở đây.
import { formatNumber } from '../lib/i18n/format';
import type { Locale } from '../lib/i18n/locales';
import { khoName, warehouseName } from '../lib/warehouse-label';

export const detail = {
  crumb: 'Warehouse',
  pickLabel: 'Choose a warehouse',
  quoteBar: { label: 'Quote for this warehouse', cta: 'Get a quote' },
  title: (name: string) => warehouseName(name, 'en'),
  photos: {
    label: (name: string) => `Photos of ${warehouseName(name, 'en')}`,
    prev: 'Previous photo',
    next: 'Next photo',
    thumb: (n: number, total: number) => `Photo ${n} of ${total}`,
    map: 'Open in Google Maps',
  },
  estimate: {
    title: (name: string) => `Estimate for ${name}`,
    area: 'Area (m²)',
    months: 'Duration (months)',
    defaults: { area: 200, months: 6 },
    cta: 'Get a quote for this warehouse',
    reply: 'We reply as soon as possible.',
    final: 'Your final price comes in your quote.',
  },
  facts: {
    title: 'Key facts',
    space: 'Space available',
    spaceNote: 'or sized to your needs',
    fire: 'Fire protection',
    security: 'Security',
    loading: 'Loading',
    cargo: 'Cargo',
    rentFrom: 'Rent from',
    systems: 'Systems',
    area: 'Area',
    minLease: 'Minimum lease',
  },
  // SPEC R18 mục 16: khoảng cách đường bộ tới 4 điểm, có ngày đo.
  distances: {
    title: 'Distance to ports and airports',
    note: (date: string) => `Estimated road distance, Google Maps, ${date}`,
  },
  services: 'What this warehouse does',
  others: 'Other warehouses in our network',
  view: 'View warehouse',
};

export const month = (n: number) => `${n} month${n === 1 ? '' : 's'}`;

export const landing = {
  hero: {
    eyebrow: 'Warehouse network',
    title: 'Space for your goods, sized to what you store.',
    // Số kho và diện tích trống lấy từ Sanity (quy tắc số liệu). Không có diện tích thì bỏ vế đó.
    // Không ghi ngày kiểm tra trong câu này (Nhi, 19/12/2026); số quá 60 ngày vẫn tự ẩn.
    lead: (count: number, priceFrom?: number | null, area?: number) =>
      (area
        ? `${count} warehouses, each with about ${formatNumber(area, 'en')} m² free, or sized to your needs.`
        : `${count} warehouses, sized to your needs.`) +
      // SPEC R13 mục 4: giá từ, lấy từ bảng giá.
      (priceFrom ? ` From ${formatNumber(priceFrom, 'en')} VND/m² a month.` : '') +
      ' Pick the services you need and we show the warehouses that offer them.',
  },
  // SPEC R18 mục 18: bộ lọc dịch vụ (chọn nhiều). Nhãn dịch vụ: lib/warehouse-services.ts.
  filter: {
    title: 'What services do you need?',
    clear: 'Clear filter',
    empty:
      'No single warehouse offers all of these services together. Remove one, or clear the filter.',
  },
  walk: {
    title: 'Walk through every warehouse',
    hint: (n: number) => `SCROLL SIDEWAYS · ${n} WAREHOUSES`,
    // Có chuột: nút mũi tên thay cho lời nhắc vuốt (SPEC R8 Đợt 4, mục 3).
    count: (n: number) => `${n} WAREHOUSES`,
    prev: 'Previous warehouse',
    next: 'Next warehouse',
    label: 'All warehouses',
  },
  plans: {
    eyebrow: 'All in one service',
    title: 'Start with storage. Add the rest when you need it.',
    lead: 'Every plan has the same named coordinator. You only pay for what you use.',
    cta: 'Get a quote',
  },
  meta: { title: 'Warehouses', service: 'Warehouse rental' },
};

const en = { detail, month, landing };
export type WarehouseText = typeof en;

const vi: WarehouseText = {
  detail: {
    crumb: 'Kho bãi',
    pickLabel: 'Chọn kho',
    quoteBar: { label: 'Báo giá cho kho này', cta: 'Nhận báo giá' },
    title: (name: string) => khoName(name),
    photos: {
      label: (name: string) => `Ảnh ${khoName(name, true)}`,
      prev: 'Ảnh trước',
      next: 'Ảnh sau',
      thumb: (n: number, total: number) => `Ảnh ${n} trên ${total}`,
      map: 'Mở trên Google Maps',
    },
    estimate: {
      title: (name: string) => `Ước tính giá ${khoName(name, true)}`,
      area: 'Diện tích (m²)',
      months: 'Thời gian thuê (tháng)',
      defaults: { area: 200, months: 6 },
      cta: 'Nhận báo giá cho kho này',
      reply: 'WingX trả lời sớm nhất có thể.',
      final: 'Giá chính thức nằm trong báo giá WingX gửi bạn.',
    },
    facts: {
      title: 'Thông tin chính',
      space: 'Diện tích còn trống',
      spaceNote: 'hoặc chia theo nhu cầu',
      fire: 'PCCC (phòng cháy chữa cháy)',
      security: 'An ninh',
      loading: 'Bốc xếp',
      cargo: 'Loại hàng',
      rentFrom: 'Thuê tối thiểu',
      systems: 'Hệ thống',
      area: 'Diện tích',
      minLease: 'Thời gian thuê tối thiểu',
    },
    distances: {
      title: 'Khoảng cách tới cảng và sân bay',
      note: (date: string) => `Khoảng cách đường bộ ước tính, Google Maps, ${date}`,
    },
    services: 'Dịch vụ tại kho',
    others: 'Các kho khác trong mạng lưới',
    view: 'Xem kho',
  },
  month: (n: number) => `${n} tháng`,
  landing: {
    hero: {
      eyebrow: 'Mạng lưới kho',
      title: 'Kho cho hàng của bạn, diện tích vừa đúng nhu cầu.',
      lead: (count: number, priceFrom?: number | null, area?: number) =>
        (area
          ? `${count} kho, mỗi kho còn trống khoảng ${formatNumber(area, 'vi')} m², hoặc chia theo nhu cầu.`
          : `${count} kho, diện tích chia theo nhu cầu.`) +
        (priceFrom ? ` Giá thuê từ ${formatNumber(priceFrom, 'vi')} đồng/m²/tháng.` : '') +
        ' Chọn dịch vụ bạn cần, WingX sẽ chỉ ra những kho đáp ứng.',
    },
    filter: {
      title: 'Bạn cần dịch vụ gì?',
      clear: 'Xóa bộ lọc',
      empty: 'Chưa có kho nào làm đủ các dịch vụ này cùng lúc. Bỏ bớt một dịch vụ hoặc xóa bộ lọc.',
    },
    walk: {
      title: 'Xem qua từng kho',
      hint: (n: number) => `VUỐT NGANG · ${n} KHO`,
      count: (n: number) => `${n} KHO`,
      prev: 'Kho trước',
      next: 'Kho sau',
      label: 'Tất cả các kho',
    },
    plans: {
      eyebrow: 'Dịch vụ trọn gói',
      title: 'Bắt đầu với lưu kho. Cần thêm gì thì bổ sung sau.',
      lead: 'Gói nào cũng có một điều phối viên riêng. Bạn chỉ trả tiền cho phần mình dùng.',
      cta: 'Nhận báo giá',
    },
    meta: { title: 'Kho bãi', service: 'Cho thuê kho' },
  },
};

export const warehouseText: Record<Locale, WarehouseText> = { en, vi };
