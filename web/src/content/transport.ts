// Chữ trang Transport & Express (TrLanding1.dc.html). Danh sách dịch vụ nằm trong Sanity.
import type { LicenceImage, LicenceItem } from '../components/transport/Licences';
import type { Locale } from '../lib/i18n/locales';
import { shortForm } from '../lib/i18n/glossary';

/**
 * Bản chụp đã in chìm "Bản công khai trên wingx-logistics.vn". Hosting cho trình duyệt giữ ảnh 1 năm:
 * thay ảnh thì đổi tên file.
 */
const ROAD_LICENCE: LicenceImage = {
  thumb: '/licences/road-transport-792665629-520.webp',
  full: '/licences/road-transport-792665629-1100.webp',
  width: 1100,
  height: 1555,
};

export const transport = {
  // Tiêu đề và mô tả trang trên Google (SPEC R20 mục 1).
  meta: {
    title: 'Truck & container transport in Ho Chi Minh City',
    description:
      'FCL, LCL, FTL and LTL transport from Ho Chi Minh City, on North–South routes and across southern Vietnam. Send your route and get a price by email.',
  },
  hero: {
    eyebrow: 'Transport',
    // SPEC R25: dòng lớn nói rõ dịch vụ và khu vực, đúng nguyên văn.
    title:
      'Freight transport from Ho Chi Minh City: full or shared containers, full or shared trucks',
    // Câu ngắn, danh sách dịch vụ, câu mời báo giá (SPEC R18 mục 26, Nhi góp ý 20/12/2026).
    lead: 'One transport team for North–South routes and across southern Vietnam:',
    points: [
      'FCL – full container',
      'LCL – shared container',
      'FTL – full truck',
      'LTL – shared truck',
    ] as string[],
    after: 'Send your route and get a price by email.',
    cta: 'Get a transport quote',
    more: 'See all services',
    // Thẻ tóm tắt bên phải (SPEC R8 Đợt 4, mục 6). Câu mô tả lấy từ Sanity.
    glance: 'Transport at a glance',
    glanceCodes: ['FCL', 'LCL', 'FTL', 'LTL'] as string[],
  },
  services: {
    title: 'Pick a service to see the details',
    label: 'Transport services',
    reply: 'We reply as soon as possible.',
  },
  steps: {
    eyebrow: 'How it works',
    title: 'From request to delivery in 4 steps.',
    items: [
      {
        icon: 'instant-quote',
        title: 'Send your route',
        text: 'Service, from, to, load. 2 minutes.',
      },
      { icon: '2h-reply', title: 'Get a price', text: 'By email, with every fee written out.' },
      { icon: 'schedule', title: 'Book the pickup', text: 'Your coordinator confirms the truck.' },
      { icon: 'tracking', title: 'Delivered', text: 'Proof of delivery sent to you.' },
    ],
  },
  cargo: {
    eyebrow: 'What we carry',
    title: 'Clear rules on cargo, so there are no surprises at pickup.',
    items: [
      {
        title: 'Dry cargo at normal temperature',
        yes: true,
        text: 'FMCG, electronics, parts, dry food, e-commerce parcels.',
      },
      {
        title: 'Fragile, high value or oversized',
        yes: true,
        text: 'Accepted. We may check the goods before quoting.',
      },
      {
        title: 'Chemicals and dangerous goods',
        yes: true,
        text: 'Accepted with MSDS, after review.',
      },
      {
        title: 'Chilled, frozen or pharma',
        yes: false,
        text: 'Outside our service. We specialise in dry cargo at normal temperature.',
      },
    ],
  },
  // Giấy phép công khai (SPEC R21 mục 4). Số giấy phép và tên công ty lấy từ Sanity "Thông tin chung".
  // Giấy tờ khác (khi có bản chụp) thêm thành mục mới trong danh sách.
  licences: {
    close: 'Close',
    items: (company: string, number: string): LicenceItem[] => [
      {
        title: 'Licensed to carry freight by road',
        text: `${company} holds a Vietnamese licence for road freight transport.`,
        rows: [
          ['Licence number', number],
          ['Issued', '12 November 2026'],
          ['Issued by', 'Ho Chi Minh City Department of Construction'],
        ],
        view: 'View the licence (in Vietnamese)',
        alt: `Copy of road freight transport licence ${number}`,
        image: ROAD_LICENCE,
      },
    ],
  },
  band: {
    title: 'Delivering goods next week?',
    lead: 'Send your route today. A named coordinator replies with a price as soon as possible.',
    cta: 'Get a quote',
  },
  page: { service: 'Transport', step: 'STEP', yes: 'YES', no: 'NO' },
};

export type TransportText = typeof transport;

const vi: TransportText = {
  meta: {
    title: 'Dịch vụ vận tải hàng hóa TP.HCM, tuyến Bắc Nam',
    description:
      'Vận chuyển hàng nguyên container, hàng lẻ, thuê nguyên xe và ghép xe từ TP.HCM, tuyến Bắc Nam và khắp phía Nam. Gửi tuyến đường, nhận báo giá qua email.',
  },
  hero: {
    eyebrow: 'Vận tải',
    title: 'Vận tải hàng hóa từ TP.HCM: nguyên container, hàng lẻ, nguyên xe, ghép xe',
    // Khoảng trắng không ngắt quanh dấu gạch: "Bắc – Nam" không bị tách dòng.
    lead: 'Một đội vận tải lo cả tuyến Bắc\u00a0–\u00a0Nam lẫn khu vực phía Nam:',
    // Ngoại lệ danh sách ngắn (SPEC R14 mục 8): viết tắt – nghĩa tiếng Việt, lấy từ bảng thuật ngữ.
    points: ['FCL', 'LCL', 'FTL', 'LTL'].map(shortForm),
    after: 'Gửi tuyến đường, WingX báo giá qua email.',
    cta: 'Nhận báo giá vận tải',
    more: 'Xem tất cả dịch vụ',
    glance: 'Tóm tắt dịch vụ vận tải',
    glanceCodes: ['FCL', 'LCL', 'FTL', 'LTL'],
  },
  services: {
    title: 'Chọn một dịch vụ để xem chi tiết',
    label: 'Dịch vụ vận tải',
    reply: 'WingX trả lời sớm nhất có thể.',
  },
  steps: {
    eyebrow: 'Quy trình',
    title: 'Từ lúc gửi yêu cầu tới khi giao hàng: 4 bước.',
    items: [
      {
        icon: 'instant-quote',
        title: 'Gửi tuyến đường',
        text: 'Dịch vụ, điểm đi, điểm đến, khối lượng. Mất hai phút.',
      },
      {
        icon: '2h-reply',
        title: 'Nhận báo giá',
        text: 'Báo giá gửi qua email, ghi rõ từng khoản phí.',
      },
      { icon: 'schedule', title: 'Đặt lịch lấy hàng', text: 'Điều phối viên xác nhận xe cho bạn.' },
      { icon: 'tracking', title: 'Giao hàng xong', text: 'WingX gửi bạn biên bản giao hàng.' },
    ],
  },
  cargo: {
    eyebrow: 'Loại hàng WingX nhận',
    title: 'Quy định rõ về loại hàng, để không bất ngờ lúc lấy hàng.',
    items: [
      {
        title: 'Hàng khô, nhiệt độ thường',
        yes: true,
        text: 'Hàng tiêu dùng nhanh, điện tử, linh kiện, thực phẩm khô, bưu kiện thương mại điện tử.',
      },
      {
        title: 'Hàng dễ vỡ, giá trị cao hoặc quá khổ',
        yes: true,
        text: 'Có nhận. WingX có thể kiểm tra hàng trước khi báo giá.',
      },
      {
        title: 'Hóa chất và hàng nguy hiểm',
        yes: true,
        text: 'Có nhận, kèm MSDS (Material Safety Data Sheet, phiếu an toàn hóa chất), sau khi WingX xem xét.',
      },
      {
        title: 'Hàng mát, hàng đông lạnh hoặc dược phẩm',
        yes: false,
        text: 'Ngoài phạm vi dịch vụ. WingX chuyên hàng khô ở nhiệt độ thường.',
      },
    ],
  },
  licences: {
    close: 'Đóng',
    items: (company, number) => [
      {
        title: 'Giấy phép kinh doanh vận tải',
        text: `${company} được cấp phép kinh doanh vận tải hàng hóa bằng xe ô tô.`,
        rows: [
          ['Số giấy phép', number],
          ['Ngày cấp', '12/11/2026'],
          ['Nơi cấp', 'Sở Xây dựng Thành phố Hồ Chí Minh'],
        ],
        view: 'Xem bản chụp giấy phép',
        alt: `Bản chụp giấy phép kinh doanh vận tải bằng xe ô tô số ${number}`,
        image: ROAD_LICENCE,
      },
    ],
  },
  band: {
    title: 'Tuần sau cần giao hàng?',
    lead: 'Gửi tuyến đường ngay hôm nay. Điều phối viên của WingX sẽ báo giá sớm nhất có thể.',
    cta: 'Nhận báo giá',
  },
  page: { service: 'Vận tải hàng hóa', step: 'BƯỚC', yes: 'CÓ', no: 'KHÔNG' },
};

export const transportText: Record<Locale, TransportText> = { en: transport, vi };
