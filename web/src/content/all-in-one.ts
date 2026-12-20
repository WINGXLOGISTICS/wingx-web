// Chữ trang All in one (AioLanding5.dc.html). Kho và dịch vụ vận tải nằm trong Sanity.
import type { Locale } from '../lib/i18n/locales';

export const allInOne = {
  // Mô tả trang (meta description), Nhi duyệt 19/12/2026 (SPEC R13 mục 6).
  meta: {
    description:
      'Storage, transport and customs clearance from one team, on one monthly invoice, for SMEs in southern Vietnam.',
  },
  hero: {
    eyebrow: 'All in one',
    title: 'Three services. One invoice at the end of the month.',
    lead: 'Store with WingX, move with WingX, clear customs with WingX, and soon deliver with WingX. Every line on one bill, every question to one person.',
    cta: 'Get a bundled quote',
  },
  // Hình minh họa: không có số tiền, mã hóa đơn hay tên người (mockup để [PRICE], [TOTAL], [NAME]).
  invoice: {
    papers: ['INVOICE · WAREHOUSE', 'INVOICE · TRUCKING'],
    lines: [
      { label: 'Warehouse, 200 m²' },
      { label: 'FCL 40ft, HCMC to Hai Phong' },
      { label: 'FTL, 8 tonnes, 10 trips' },
      { label: 'Customs clearance, 1 declaration' },
      { label: 'Express', note: 'SOON' },
    ] as { label: string; note?: string }[],
    reply: 'Replies as soon as possible',
    coordinator: 'Your coordinator',
  },
  warehouse: {
    eyebrow: 'Warehouse',
    title: 'Store close to where you sell.',
    more: 'View all warehouses',
  },
  transport: {
    eyebrow: 'Transport & Express',
    title: 'Move it with the same team.',
    more: 'See all transport',
    label: 'Transport services',
  },
  plans: {
    eyebrow: 'Plans',
    title: 'Pick how much you want us to handle.',
    lead: 'Every plan has the same named coordinator. You only pay for what you use.',
    cta: 'Get a quote',
  },
  page: { title: 'All in one', service: 'All in one logistics' },
};

export type AllInOneText = typeof allInOne;

const vi: AllInOneText = {
  meta: {
    description:
      'Lưu kho, vận tải và thông quan do một đội lo, gộp trong một hóa đơn mỗi tháng, dành cho doanh nghiệp vừa và nhỏ ở phía Nam.',
  },
  hero: {
    eyebrow: 'Trọn gói',
    title: 'Ba dịch vụ. Cuối tháng chỉ một hóa đơn.',
    lead: 'Lưu kho, vận chuyển, thông quan với WingX, sắp tới có cả giao hàng. Mọi khoản trên một hóa đơn, mọi câu hỏi gửi cho một người.',
    cta: 'Nhận báo giá trọn gói',
  },
  invoice: {
    papers: ['HÓA ĐƠN · KHO', 'HÓA ĐƠN · NHÀ XE'],
    lines: [
      { label: 'Lưu kho, 200 m²' },
      { label: 'FCL (Full Container Load, hàng nguyên container) 40 feet, TP.HCM đi Hải Phòng' },
      { label: 'FTL (Full Truckload, thuê nguyên xe), xe 8 tấn, 10 chuyến' },
      { label: 'Thông quan, 1 tờ khai' },
      { label: 'Chuyển phát nhanh', note: 'SẮP CÓ' },
    ],
    reply: 'Trả lời sớm nhất có thể',
    coordinator: 'Điều phối viên của bạn',
  },
  warehouse: {
    eyebrow: 'Kho bãi',
    title: 'Lưu hàng gần nơi bạn bán.',
    more: 'Xem tất cả các kho',
  },
  transport: {
    eyebrow: 'Vận tải',
    title: 'Vận chuyển cùng một đội.',
    more: 'Xem dịch vụ vận tải',
    label: 'Dịch vụ vận tải',
  },
  plans: {
    eyebrow: 'Các gói',
    title: 'Chọn mức độ bạn muốn WingX lo giúp.',
    lead: 'Gói nào cũng có một điều phối viên riêng. Bạn chỉ trả tiền cho phần mình dùng.',
    cta: 'Nhận báo giá',
  },
  page: { title: 'Trọn gói', service: 'Logistics trọn gói' },
};

export const allInOneText: Record<Locale, AllInOneText> = { en: allInOne, vi };
