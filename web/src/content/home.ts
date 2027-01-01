import { localizedPath, PAGE_PATHS } from '../lib/i18n/routes';
import { SHORT_FIRST_USE } from '../lib/i18n/glossary';
import { PIN_XY } from '../lib/map-view';
import type { Point } from '../lib/map-routes';
import { khoName } from '../lib/warehouse-label';
import { leaseText, MIN_LEASE_MONTHS } from '../lib/lease';

type PinCode = keyof typeof PIN_XY;
/** Ghim theo mã kho: toạ độ chung (PIN_XY) và khu vực theo ngôn ngữ. */
const pinsIn = (chips: Record<PinCode, string>): Record<string, Point & { chip: string }> =>
  Object.fromEntries(
    (Object.keys(PIN_XY) as PinCode[]).map((c) => [c, { ...PIN_XY[c], chip: chips[c] }]),
  );

/**
 * Chữ quảng cáo của trang Home, lấy nguyên văn từ mockup Main.dc.html.
 * Dữ liệu hay đổi (kho, giá, liên hệ, pháp nhân) không nằm ở đây mà ở Sanity.
 */
// Địa chỉ trang bản tiếng Anh, lấy từ bảng routes.ts (SPEC R18 mục 2: bản Anh nằm dưới /en/).
export const routes = {
  warehouse: PAGE_PATHS.warehouse.en,
  transport: PAGE_PATHS.transport.en,
  allInOne: PAGE_PATHS.allInOne.en,
  tracking: PAGE_PATHS.tracking.en,
  about: PAGE_PATHS.about.en,
  quote: PAGE_PATHS.quote.en,
  privacy: PAGE_PATHS.privacy.en,
  blog: PAGE_PATHS.blog.en,
  careers: PAGE_PATHS.careers.en,
  contact: PAGE_PATHS.contact.en,
} as const;

/** Tên trang trong breadcrumb (SPEC R13). Trang chủ là nav.home. */
export const pageNames = {
  warehouse: 'Warehouses',
  transport: 'Transport & Express',
  allInOne: 'All in one',
  tracking: 'Tracking',
  about: 'About us',
  quote: 'Get a quote',
  privacy: 'Privacy policy',
  blog: 'Blog',
  careers: 'Careers',
  contact: 'Contact',
  terms: 'Terms of use',
  complaints: 'Feedback and complaints',
};

type NavLink = { label: string; href: string };

export const nav = {
  services: 'Our services',
  serviceLinks: [
    { label: 'Warehouse', href: routes.warehouse },
    { label: 'Transport & Express', href: routes.transport },
    { label: 'All in one', href: routes.allInOne },
  ] as NavLink[],
  links: [
    { label: 'Tracking', href: routes.tracking },
    // SPEC R15 mục 8: Careers trước About us (Nhi đổi 20/12/2026).
    { label: 'Careers', href: routes.careers },
    { label: 'About us', href: routes.about },
    // SPEC R18 mục 3: Liên hệ ở menu chính, menu mobile và chân trang (cùng danh sách này).
    { label: 'Contact', href: routes.contact },
  ] as NavLink[],
  cta: 'Get a quote',
  menu: 'Menu',
  close: 'Close',
  home: 'Home',
};

export const hero = {
  eyebrow: 'One-stop logistics for SMEs',
  // SPEC R18 mục 12: tiêu đề và dòng dưới đúng nguyên văn.
  title: 'Omni-channel Delivery – Tailored for you, run on one platform',
  lead: 'One warehouse. One inventory. Every sales channel.',
  // SPEC R25: nói rõ dịch vụ và khu vực, đúng nguyên văn.
  offer: 'Warehouses for rent, transport and customs clearance in Ho Chi Minh City and Dong Nai',
  cta: 'Get a quote',
};

export const whyOne = {
  eyebrow: 'Why one partner',
  // SPEC R18 mục 13: mọi dịch vụ về một đầu mối, một hóa đơn; không giới hạn số dịch vụ.
  title: 'All services – One invoice',
  lead: 'Warehousing, transport, customs clearance, container haulage and delivery come together under one contact and one invoice. Add a service whenever your business needs it.',
  points: [
    { title: 'One contact.', text: 'Who handles your order, by name.' },
    { title: 'One invoice.', text: 'Every service you use, on one bill each month.' },
    { title: 'Clear quotes.', text: 'Every fee written out, by email.' },
  ],
  papers: ['INVOICE · WAREHOUSE', 'INVOICE · TRUCKING', 'INVOICE · BROKER'],
  invoiceTitle: 'One invoice, every month',
  invoiceLines: [
    'Storage, 200 m²',
    'Container haulage, port to warehouse',
    'Customs clearance',
    'Delivery, FTL',
  ],
  coordinatorReply: 'Replies as soon as possible',
  coordinator: 'Your coordinator',
};

export const services = {
  eyebrow: 'Services',
  title: 'Store it, deliver it, with one team.',
  cards: [
    {
      key: 'warehouse',
      title: 'Warehouse',
      text: `Rent by m² or by pallet, from ${leaseText(MIN_LEASE_MONTHS, 'en')}. General cargo. Quote by email, every fee written out.`,
      note: null, // Dòng giá "From … VND/m²/month" lấy từ bảng giá trong Sanity.
      link: 'View warehouses',
      href: routes.warehouse as string,
      icons: ['wingx-warehouse-light.svg'],
    },
    {
      key: 'transport',
      title: 'Transport & Express',
      text: 'Full and shared containers (FCL, LCL) between Ho Chi Minh City, Hanoi and Hai Phong. Full and shared truckloads in the South.',
      note: 'Last mile and Express: coming soon',
      link: 'See routes',
      href: routes.transport as string,
      icons: ['wingx-trucking-light.svg'],
    },
    {
      key: 'all-in-one',
      title: 'All in one',
      text: 'Warehouse, Transport & Express, customs clearance and container haulage from port to warehouse. One contract, one invoice and one contact from inbound to delivery.',
      note: 'One quote for every service',
      link: 'Get a bundled quote',
      href: routes.allInOne as string,
      icons: ['wingx-warehouse-light.svg', 'wingx-trucking-light.svg'],
    },
  ],
};

// SPEC R18 mục 15: thay khối ước tính giá. Icon lấy trong bộ icon thương hiệu.
export const different = {
  eyebrow: 'Why WingX',
  title: 'How WingX is different',
  points: [
    {
      title: 'Technology',
      // Nhi sửa 20/12/2026: danh sách ngắn để 3 thẻ cân nhau (SPEC R18 mục 15).
      text: 'WingX has its own tech team building software for customers:',
      items: ['OMS – order management', 'WMS – warehouse management', 'TMS – transport management'],
      icon: 'wingx-tracking-light.svg',
    },
    {
      title: 'Total solution',
      text: 'Warehousing, transport, customs and delivery on one platform, with one team looking after your goods.',
      icon: 'wingx-one-invoice-light.svg',
    },
    {
      title: 'Connection',
      text: 'A nationwide network of warehouses and transport that takes your goods wherever you sell.',
      icon: 'wingx-route-light.svg',
    },
  ],
};

export const network = {
  eyebrow: 'Warehouse network',
  title: 'Warehouses close to your customers.',
  lead: 'Six warehouses across Ho Chi Minh City (including former Binh Duong) and Dong Nai, including one licensed for dangerous goods. Pick one, or let us advise.',
  cta: 'View all warehouses',
  hint: 'Tap a pin or a region to zoom in',
  viewWarehouse: 'View warehouse',
  mapLabel:
    'Illustrated map of the warehouses, roads, rivers and districts, with routes from Cat Lai port',
  regions: [
    { name: 'All', x: 250, y: 200, z: 1 },
    { name: 'Ho Chi Minh City', x: 165, y: 285, z: 2.2 },
    { name: 'Former Binh Duong', x: 275, y: 160, z: 2.2 },
    { name: 'Dong Nai', x: 390, y: 225, z: 2.2 },
  ],
  /** Khu vực (nút lọc) của từng ghim, theo mã kho. Toạ độ ghim: PIN_XY trong lib/map-view.ts. */
  pins: pinsIn({
    AS: 'Ho Chi Minh City',
    DG: 'Ho Chi Minh City',
    HP: 'Ho Chi Minh City',
    ST1: 'Former Binh Duong',
    ST3: 'Former Binh Duong',
    LD: 'Dong Nai',
  }),
  legend: ['Warehouse', 'Port', 'Route from port', 'Road', 'River', 'Province'],
  /** Chữ trên hình /home-map.svg đổi theo ngôn ngữ (khóa là chữ trong hình). Bản tiếng Anh giữ nguyên hình. */
  mapText: {} as Record<string, string>,
  zoomTo: (name: string, region: string) => `Zoom to ${name}, ${region}`,
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  zoomAll: 'Show the whole map',
  filter: 'Filter by region',
  legendLabel: 'Map legend',
  // SPEC R18 mục 16: khoảng cách từ kho đang chọn tới 4 điểm. Tên kho: warehouseName().
  distancesFrom: (name: string) => `Distances from ${name}`,
};

export const steps = {
  title: 'How it works.',
  items: [
    {
      title: 'Tell us what you need',
      text: 'Space, cargo, route and dates. Two minutes on our form.',
    },
    { title: 'Get a quote by email', text: 'By email, with every fee written out.' },
    { title: 'We store and deliver', text: 'One contact the whole way, from inbound to delivery.' },
  ],
};

export const values = {
  eyebrow: 'What you can hold us to',
  title: 'Trust comes first.',
  lead: 'Fair, accountable, caring and transparent. Four values behind how we store, deliver and report on your goods, whatever your size.',
  cards: [
    {
      word: 'Fair',
      title: 'Know the price before your goods ship.',
      text: 'Your quote lists every fee for the service you actually use. No surprise lines on the invoice.',
      tag: 'EVERY FEE WRITTEN OUT',
      icon: 'wingx-instant-quote-light.svg',
    },
    {
      word: 'Accountable',
      title: 'A name, not a hotline.',
      text: 'One coordinator owns your order from intake to delivery.',
      tag: 'ONE NAMED CONTACT',
      icon: 'wingx-coordinator-light.svg',
    },
    {
      word: 'Caring',
      title: 'Fifty m² or five thousand, the same care.',
      text: 'Every customer gets the same team and the same process. Your size never decides how you are treated.',
      tag: 'SAME TEAM, ANY SIZE',
      icon: 'wingx-2h-reply-light.svg',
    },
    {
      word: 'Transparent',
      title: 'See it all before you sign.',
      text: 'Real warehouse photos and a clear scope for every service.',
      tag: 'REAL PHOTOS, REAL SPACE',
      icon: 'wingx-location-light.svg',
    },
  ],
};

// SPEC R16 mục 11: 4 bài blog mới nhất.
export const latest = {
  eyebrow: 'WingX blog',
  title: 'Latest insights',
  all: 'All posts',
  // Dải thẻ cuộn ngang (Nhi duyệt 20/12/2026): tên vùng và 2 nút mũi tên cho trình đọc màn hình.
  label: 'Latest posts',
  prev: 'Previous post',
  next: 'Next post',
};

/** Chữ chung của khung trang (đầu trang, chân trang). */
const chrome = {
  skip: 'Skip to content',
  mainNav: 'Main',
  homeLink: 'WingX Logistics home',
  privacy: 'Privacy policy',
  footer: 'Footer',
  contact: 'Contact',
  social: 'WingX on social media',
  // Chân trang mẫu 1 (SPEC R18 mục 5): tiêu đề cột.
  footerServices: 'Services',
  footerCompany: 'Company',
  // Hàng dưới chân trang (SPEC R21).
  footerLegal: 'Legal',
  companyDetails: 'Company details',
  // Nút liên hệ nổi (SPEC R18 mục 4).
  float: 'Contact WingX',
  servicesFrom: (price: string) => `From ${price} VND/m²/month`,
};

const en = {
  pageNames,
  nav,
  hero,
  whyOne,
  services,
  different,
  network,
  steps,
  values,
  latest,
  chrome,
};
export type HomeText = typeof en;

const vp = (k: Parameters<typeof localizedPath>[0]) => localizedPath(k, 'vi');

// Bản tiếng Việt (SPEC R14 mục 3 và 8). Viết lại cho người Việt đọc, không dịch từng câu.
const vi: HomeText = {
  pageNames: {
    warehouse: 'Kho bãi',
    transport: 'Vận tải',
    allInOne: 'Trọn gói',
    tracking: 'Tra cứu đơn hàng',
    about: 'Giới thiệu',
    quote: 'Nhận báo giá',
    privacy: 'Chính sách bảo mật',
    blog: 'Blog',
    careers: 'Tuyển dụng',
    contact: 'Liên hệ',
    terms: 'Điều khoản sử dụng',
    complaints: 'Phản ánh và khiếu nại',
  },
  nav: {
    services: 'Dịch vụ',
    serviceLinks: [
      { label: 'Kho bãi', href: vp('warehouse') },
      { label: 'Vận tải', href: vp('transport') },
      { label: 'Trọn gói', href: vp('allInOne') },
    ],
    links: [
      { label: 'Tra cứu đơn hàng', href: vp('tracking') },
      { label: 'Tuyển dụng', href: vp('careers') },
      { label: 'Giới thiệu', href: vp('about') },
      { label: 'Liên hệ', href: vp('contact') },
    ],
    cta: 'Nhận báo giá',
    menu: 'Menu',
    close: 'Đóng',
    home: 'Trang chủ',
  },
  hero: {
    eyebrow: 'Logistics trọn gói cho doanh nghiệp vừa và nhỏ',
    title: 'Giao hàng đa kênh – Thiết kế riêng cho bạn, quản lý trên một nền tảng',
    lead: 'Một kho, một tồn kho, giao cho mọi kênh bán',
    offer: 'Cho thuê kho bãi, vận tải và thủ tục hải quan tại TP.HCM và Đồng Nai',
    cta: 'Nhận báo giá',
  },
  whyOne: {
    eyebrow: 'Vì sao chỉ cần một đối tác',
    title: 'Mọi dịch vụ – Một hóa đơn',
    lead: 'Kho bãi, vận tải, thông quan, kéo container và giao hàng gom về một đầu mối, một hóa đơn. Doanh nghiệp cần thêm dịch vụ nào, chỉ cần báo WingX.',
    points: [
      { title: 'Một đầu mối.', text: 'Bạn biết rõ ai đang lo đơn hàng của mình.' },
      { title: 'Một hóa đơn.', text: 'Mọi dịch vụ bạn dùng gộp chung một hóa đơn mỗi tháng.' },
      { title: 'Báo giá rõ ràng.', text: 'Ghi rõ từng khoản phí, gửi qua email.' },
    ],
    papers: ['HÓA ĐƠN · KHO', 'HÓA ĐƠN · NHÀ XE', 'HÓA ĐƠN · HẢI QUAN'],
    invoiceTitle: 'Một hóa đơn mỗi tháng',
    invoiceLines: [
      'Lưu kho, 200 m²',
      'Kéo container từ cảng về kho',
      'Thông quan',
      'Giao hàng, thuê nguyên xe',
    ],
    coordinatorReply: 'Trả lời sớm nhất có thể',
    coordinator: 'Điều phối viên của bạn',
  },
  services: {
    eyebrow: 'Dịch vụ',
    title: 'Lưu kho và giao hàng, chỉ với một đội.',
    cards: [
      {
        key: 'warehouse',
        title: 'Kho bãi',
        text: `Thuê theo m² hoặc theo pallet, từ ${leaseText(MIN_LEASE_MONTHS, 'vi')}. Hàng thông thường. Báo giá qua email, ghi rõ từng khoản phí.`,
        note: null,
        link: 'Xem các kho',
        href: vp('warehouse'),
        icons: ['wingx-warehouse-light.svg'],
      },
      {
        key: 'transport',
        title: 'Vận tải',
        text: 'Hàng nguyên container và hàng lẻ ghép container giữa TP.HCM, Hà Nội và Hải Phòng. Thuê nguyên xe hoặc ghép xe trong khu vực phía Nam.',
        note: 'Giao hàng chặng cuối (last-mile) và chuyển phát nhanh: sắp ra mắt',
        link: 'Xem tuyến vận tải',
        href: vp('transport'),
        icons: ['wingx-trucking-light.svg'],
      },
      {
        key: 'all-in-one',
        title: 'Trọn gói',
        text: 'Kho bãi, vận tải, thông quan và kéo container từ cảng về kho. Một hợp đồng, một hóa đơn và một đầu mối từ lúc hàng về kho tới khi giao cho khách.',
        note: 'Một báo giá cho mọi dịch vụ',
        link: 'Nhận báo giá trọn gói',
        href: vp('allInOne'),
        icons: ['wingx-warehouse-light.svg', 'wingx-trucking-light.svg'],
      },
    ],
  },
  different: {
    eyebrow: 'Vì sao chọn WingX',
    title: 'WingX khác biệt thế nào',
    points: [
      {
        title: 'Công nghệ',
        text: 'WingX có đội công nghệ riêng, tự phát triển phần mềm cho khách hàng:',
        // Ngoại lệ R14 mục 8: "Viết tắt – nghĩa tiếng Việt", không giải nghĩa tiếng Anh.
        items: [...SHORT_FIRST_USE['home.different.technology']!],
        icon: 'wingx-tracking-light.svg',
      },
      {
        title: 'Giải pháp trọn gói',
        text: 'Kho bãi, vận tải, thông quan và giao hàng trên cùng một nền tảng, một đội theo sát hàng của bạn.',
        icon: 'wingx-one-invoice-light.svg',
      },
      {
        title: 'Kết nối',
        text: 'Mạng lưới kho và vận tải rộng khắp cả nước, đưa hàng tới mọi nơi bạn bán.',
        icon: 'wingx-route-light.svg',
      },
    ],
  },
  network: {
    eyebrow: 'Mạng lưới kho',
    title: 'Kho gần khách hàng của bạn.',
    lead: 'Sáu kho tại TP.HCM (gồm cả Bình Dương cũ) và Đồng Nai, trong đó có một kho được cấp phép lưu hàng nguy hiểm. Bạn tự chọn, hoặc để WingX tư vấn.',
    cta: 'Xem tất cả các kho',
    hint: 'Chạm vào ghim hoặc khu vực để phóng to',
    viewWarehouse: 'Xem kho',
    mapLabel:
      'Bản đồ minh họa vị trí các kho, đường bộ, sông và các quận, huyện, kèm tuyến đường từ cảng Cát Lái',
    regions: [
      { name: 'Tất cả', x: 250, y: 200, z: 1 },
      { name: 'TP.HCM', x: 165, y: 285, z: 2.2 },
      { name: 'Bình Dương cũ', x: 275, y: 160, z: 2.2 },
      { name: 'Đồng Nai', x: 390, y: 225, z: 2.2 },
    ],
    pins: pinsIn({
      AS: 'TP.HCM',
      DG: 'TP.HCM',
      HP: 'TP.HCM',
      ST1: 'Bình Dương cũ',
      ST3: 'Bình Dương cũ',
      LD: 'Đồng Nai',
    }),
    legend: ['Kho', 'Cảng', 'Tuyến từ cảng', 'Đường bộ', 'Sông', 'Ranh giới tỉnh'],
    mapText: {
      'TAN SON NHAT': 'TÂN SƠN NHẤT',
      'Cu Chi': 'Củ Chi',
      'Go Vap': 'Gò Vấp',
      'District 1': 'Quận 1',
      'Nha Be': 'Nhà Bè',
      'Thu Dau Mot': 'Thủ Dầu Một',
      'Tan Uyen': 'Tân Uyên',
      'Bien Hoa': 'Biên Hòa',
      'Long Thanh': 'Long Thành',
      'Thu Duc': 'Thủ Đức',
      'Nhon Trach': 'Nhơn Trạch',
      'CAT LAI PORT': 'CẢNG CÁT LÁI',
      'Ho Chi Minh City': 'TP.HCM',
      'Former Binh Duong': 'Bình Dương cũ',
      'Dong Nai': 'Đồng Nai',
      N: 'B',
    },
    zoomTo: (name: string, region: string) => `Phóng to ${khoName(name, true)}, ${region}`,
    zoomIn: 'Phóng to',
    zoomOut: 'Thu nhỏ',
    zoomAll: 'Xem toàn bộ bản đồ',
    filter: 'Lọc theo khu vực',
    legendLabel: 'Chú thích bản đồ',
    distancesFrom: (name: string) => `Khoảng cách từ ${name}`,
  },
  steps: {
    title: 'Cách WingX làm việc.',
    items: [
      {
        title: 'Cho WingX biết bạn cần gì',
        text: 'Diện tích, loại hàng, tuyến đường và thời gian. Điền form chỉ mất hai phút.',
      },
      { title: 'Nhận báo giá qua email', text: 'Báo giá gửi qua email, ghi rõ từng khoản phí.' },
      {
        title: 'Chúng tôi lưu kho và giao hàng',
        text: 'Một đầu mối theo bạn suốt hành trình, từ lúc nhập kho tới khi giao hàng.',
      },
    ],
  },
  latest: {
    eyebrow: 'Blog WingX',
    title: 'Bài viết mới',
    all: 'Xem tất cả bài',
    label: 'Các bài viết mới',
    prev: 'Bài trước',
    next: 'Bài sau',
  },
  values: {
    eyebrow: 'Những điều WingX cam kết',
    title: 'Đặt chữ tín lên hàng đầu.',
    lead: 'Công bằng, có trách nhiệm, tận tâm và minh bạch. Bốn giá trị này quyết định cách WingX lưu kho, giao hàng và báo cáo tình hình hàng hóa cho bạn, dù doanh nghiệp lớn hay nhỏ.',
    cards: [
      {
        word: 'Công bằng',
        title: 'Biết giá trước khi hàng rời kệ.',
        text: 'Báo giá ghi rõ từng khoản phí, đúng với dịch vụ bạn dùng. Không có khoản phí bất ngờ trên hóa đơn.',
        tag: 'GHI RÕ TỪNG KHOẢN PHÍ',
        icon: 'wingx-instant-quote-light.svg',
      },
      {
        word: 'Trách nhiệm',
        title: 'Một người cụ thể, không phải tổng đài.',
        text: 'Một điều phối viên theo đơn hàng của bạn từ lúc nhận tới lúc giao.',
        tag: 'MỘT ĐẦU MỐI RIÊNG',
        icon: 'wingx-coordinator-light.svg',
      },
      {
        word: 'Tận tâm',
        title: '50 m² hay 5.000 m², vẫn chăm chút như nhau.',
        text: 'Khách hàng nào cũng làm việc với cùng một đội và cùng một quy trình. Quy mô doanh nghiệp không quyết định cách bạn được phục vụ.',
        tag: 'CÙNG MỘT ĐỘI, MỌI QUY MÔ',
        icon: 'wingx-2h-reply-light.svg',
      },
      {
        word: 'Minh bạch',
        title: 'Thấy rõ mọi thứ trước khi ký.',
        text: 'Ảnh kho thật và phạm vi rõ ràng cho từng dịch vụ.',
        tag: 'ẢNH THẬT, DIỆN TÍCH THẬT',
        icon: 'wingx-location-light.svg',
      },
    ],
  },
  chrome: {
    skip: 'Bỏ qua, tới nội dung chính',
    mainNav: 'Điều hướng chính',
    homeLink: 'Trang chủ WingX Logistics',
    privacy: 'Chính sách bảo mật',
    footer: 'Chân trang',
    contact: 'Liên hệ',
    social: 'WingX trên mạng xã hội',
    footerServices: 'Dịch vụ',
    footerCompany: 'Công ty',
    footerLegal: 'Thông tin pháp lý',
    companyDetails: 'Thông tin công ty',
    float: 'Liên hệ WingX',
    servicesFrom: (price: string) => `Từ ${price} đồng/m²/tháng`,
  },
};

export const homeText = { en, vi };
