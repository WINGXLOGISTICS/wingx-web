// Chữ trang All in one (AioLanding5.dc.html). Kho và dịch vụ vận tải nằm trong Sanity.
import type { Locale } from '../lib/i18n/locales';

export const allInOne = {
  // Tiêu đề và mô tả trang trên Google (SPEC R20 mục 1).
  meta: {
    title: 'All-in-one logistics in Ho Chi Minh City',
    description:
      'Storage, transport, customs clearance and container haulage from one team, on one monthly invoice, for SMEs in Ho Chi Minh City and Dong Nai.',
  },
  hero: {
    eyebrow: 'All in one',
    // SPEC R18 mục 21.
    title: 'All services – One invoice',
    lead: 'Warehousing, transport, customs clearance and container haulage from port to warehouse, all with WingX. Every line on one bill, every question to one person.',
    cta: 'Get a bundled quote',
  },
  // Hình minh họa: không có số tiền, mã hóa đơn hay tên người (mockup để [PRICE], [TOTAL], [NAME]).
  invoice: {
    papers: ['INVOICE · WAREHOUSE', 'INVOICE · TRUCKING'],
    lines: [
      { label: 'Warehouse, 200 m²' },
      { label: 'FCL 40ft, HCMC to Hai Phong' },
      { label: 'FTL, 8 tonnes, 10 trips' },
      { label: 'Container haulage, Cat Lai port to warehouse' },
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
    title: 'Deliver it with the same team.',
    more: 'See all transport',
    label: 'Transport services',
  },
  // SPEC R18 mục 21: thêm thủ tục hải quan và kéo container từ cảng về kho.
  port: {
    eyebrow: 'Customs and haulage',
    title: 'From the port to your warehouse.',
    items: [
      {
        icon: 'wingx-customs-light.svg',
        title: 'Customs clearance',
        text: 'Our team handles your import declarations, on the same invoice as your storage and transport.',
      },
      {
        icon: 'wingx-container-light.svg',
        title: 'Container haulage from port to warehouse',
        text: 'We collect your container at the port and bring it straight to the warehouse for unloading.',
      },
    ],
  },
  plans: {
    eyebrow: 'Plans',
    title: 'Pick how much you want us to handle.',
    lead: 'Every plan has the same named coordinator. You only pay for what you use.',
    cta: 'Get a quote',
  },
  page: { service: 'All in one logistics' },
};

export type AllInOneText = typeof allInOne;

const vi: AllInOneText = {
  meta: {
    title: 'Dịch vụ logistics trọn gói TP.HCM, Đồng Nai',
    description:
      'Lưu kho, vận tải, thông quan và kéo container do một đội lo, gộp trong một hóa đơn mỗi tháng, cho doanh nghiệp vừa và nhỏ ở TP.HCM và Đồng Nai.',
  },
  hero: {
    eyebrow: 'Trọn gói',
    title: 'Mọi dịch vụ – Một hóa đơn',
    lead: 'Kho bãi, vận tải, thủ tục hải quan và kéo container từ cảng về kho, tất cả cùng WingX. Mọi khoản trên một hóa đơn, mọi câu hỏi gửi cho một người.',
    cta: 'Nhận báo giá trọn gói',
  },
  invoice: {
    papers: ['HÓA ĐƠN · KHO', 'HÓA ĐƠN · NHÀ XE'],
    lines: [
      { label: 'Lưu kho, 200 m²' },
      { label: 'FCL (Full Container Load, hàng nguyên container) 40 feet, TP.HCM đi Hải Phòng' },
      { label: 'FTL (Full Truckload, thuê nguyên xe), xe 8 tấn, 10 chuyến' },
      { label: 'Kéo container từ cảng Cát Lái về kho' },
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
    title: 'Giao hàng cùng một đội.',
    more: 'Xem dịch vụ vận tải',
    label: 'Dịch vụ vận tải',
  },
  port: {
    eyebrow: 'Hải quan và kéo container',
    title: 'Từ cảng về tận kho.',
    items: [
      {
        icon: 'wingx-customs-light.svg',
        title: 'Thủ tục hải quan',
        text: 'Đội WingX lo tờ khai hàng nhập khẩu, tính chung một hóa đơn với lưu kho và vận tải.',
      },
      {
        icon: 'wingx-container-light.svg',
        title: 'Kéo container từ cảng về kho',
        text: 'WingX nhận container tại cảng và kéo thẳng về kho để dỡ hàng.',
      },
    ],
  },
  plans: {
    eyebrow: 'Các gói',
    title: 'Chọn mức độ bạn muốn WingX lo giúp.',
    lead: 'Gói nào cũng có một điều phối viên riêng. Bạn chỉ trả tiền cho phần mình dùng.',
    cta: 'Nhận báo giá',
  },
  page: { service: 'Logistics trọn gói' },
};

export const allInOneText: Record<Locale, AllInOneText> = { en: allInOne, vi };
