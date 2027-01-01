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
  // Khung bên ảnh: chỉ nút báo giá (SPEC R18 mục 7 bỏ khung ước tính giá).
  side: {
    title: 'Quote for this warehouse',
    text: 'Tell us what you store, how much space and for how long. Your quote lists every fee.',
    cta: 'Get a quote for this warehouse',
    reply: 'We reply as soon as possible.',
  },
  facts: {
    title: 'Key facts',
    space: 'Space available',
    spaceNote: 'or sized to your needs',
    fire: 'Fire protection',
    security: 'Security',
    loading: 'Loading',
    cargo: 'Cargo',
    systems: 'Systems',
    area: 'Area',
    minLease: 'Minimum lease',
    // SPEC R18 mục 19, mẫu A: tiêu đề nhỏ trong thẻ dịch vụ.
    safety: 'Safety and systems',
  },
  // SPEC R18 mục 16: khoảng cách đường bộ tới 4 điểm, có ngày đo.
  distances: {
    title: 'Distance to ports and airports',
  },
  // SPEC R23: thông số kho, dưới 4 ô của "Thông tin chính"; và link cuối phần giới thiệu.
  specs: {
    stackHeight: { label: 'Stacking height', value: (n: string) => `${n} m` },
    floorLoad: { label: 'Floor load', value: (n: string) => `${n} tonnes/m²` },
    dockDoors: { label: 'Loading doors', value: (n: string) => `${n} doors` },
    racking: { label: 'Racking', value: 'Installed' },
    receivingHours: 'Receiving hours',
  },
  readMore: 'Read more',
  services: 'What this warehouse does',
  others: 'Other warehouses in our network',
  view: 'View warehouse',
};

export const landing = {
  hero: {
    eyebrow: 'Warehouse network',
    // SPEC R25: dòng lớn nói rõ dịch vụ và khu vực, đúng nguyên văn.
    title: 'Warehouses for rent in Ho Chi Minh City and Dong Nai, sized to what you store',
    // Số kho và diện tích trống lấy từ Sanity (quy tắc số liệu). Không có diện tích thì bỏ vế đó.
    // Không ghi ngày kiểm tra trong câu này (Nhi, 19/12/2026); số quá 60 ngày vẫn tự ẩn.
    lead: (count: number, priceFrom?: number | null, area?: number) =>
      (area
        ? `${count} warehouses for rent in Ho Chi Minh City and Dong Nai, each with about ${formatNumber(area, 'en')} m² free, or sized to your needs.`
        : `${count} warehouses for rent in Ho Chi Minh City and Dong Nai, sized to your needs.`) +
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
  // Tiêu đề trang nêu dịch vụ và địa danh (SPEC R20 mục 1).
  meta: {
    title: 'Warehouse rental in Ho Chi Minh City & Dong Nai',
    service: 'Warehouse rental',
  },
};

const en = { detail, landing };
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
    side: {
      title: 'Báo giá cho kho này',
      text: 'Cho WingX biết bạn lưu hàng gì, cần bao nhiêu diện tích và trong bao lâu. Báo giá ghi rõ từng khoản phí.',
      cta: 'Nhận báo giá cho kho này',
      reply: 'WingX trả lời sớm nhất có thể.',
    },
    facts: {
      title: 'Thông tin chính',
      space: 'Diện tích còn trống',
      spaceNote: 'hoặc chia theo nhu cầu',
      fire: 'PCCC (phòng cháy chữa cháy)',
      security: 'An ninh',
      loading: 'Bốc xếp',
      cargo: 'Loại hàng',
      systems: 'Hệ thống',
      area: 'Diện tích',
      minLease: 'Thời gian thuê tối thiểu',
      safety: 'An toàn và hệ thống',
    },
    distances: {
      title: 'Khoảng cách tới cảng và sân bay',
    },
    specs: {
      stackHeight: { label: 'Chiều cao xếp hàng', value: (n: string) => `${n} m` },
      floorLoad: { label: 'Tải trọng sàn', value: (n: string) => `${n} tấn/m²` },
      dockDoors: { label: 'Cửa nhập hàng', value: (n: string) => `${n} cửa` },
      racking: { label: 'Kệ hàng', value: 'Có sẵn' },
      receivingHours: 'Giờ nhận hàng',
    },
    readMore: 'Đọc thêm',
    services: 'Dịch vụ tại kho',
    others: 'Các kho khác trong mạng lưới',
    view: 'Xem kho',
  },
  landing: {
    hero: {
      eyebrow: 'Mạng lưới kho',
      title: 'Cho thuê kho bãi tại TP.HCM và Đồng Nai, diện tích vừa đúng nhu cầu',
      lead: (count: number, priceFrom?: number | null, area?: number) =>
        (area
          ? `WingX cho thuê ${count} kho tại TP.HCM và Đồng Nai, mỗi kho còn trống khoảng ${formatNumber(area, 'vi')} m², hoặc chia theo nhu cầu.`
          : `WingX cho thuê ${count} kho tại TP.HCM và Đồng Nai, diện tích chia theo nhu cầu.`) +
        (priceFrom ? ` Giá từ ${formatNumber(priceFrom, 'vi')} đồng/m²/tháng.` : '') +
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
    meta: { title: 'Dịch vụ cho thuê kho bãi TP.HCM, Đồng Nai', service: 'Cho thuê kho' },
  },
};

export const warehouseText: Record<Locale, WarehouseText> = { en, vi };
