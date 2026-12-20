// Chữ trang Transport & Express (TrLanding1.dc.html). Danh sách dịch vụ nằm trong Sanity.
import type { Locale } from '../lib/i18n/locales';

export const transport = {
  // Mô tả trang (meta description), Nhi duyệt 19/12/2026 (SPEC R13 mục 6).
  meta: {
    description:
      'FCL, LCL, FTL and LTL transport across southern Vietnam and the north to south corridor. Send your route and get a price by email.',
  },
  hero: {
    eyebrow: 'Transport',
    title: 'Full or shared containers, full or shared trucks. Priced before you book.',
    lead: 'One transport team for the north to south corridor and the South. Send your route and get a price by email.',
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
  band: {
    title: 'Delivering goods next week?',
    lead: 'Send your route today. A named coordinator replies with a price as soon as possible.',
    cta: 'Get a quote',
  },
  page: { title: 'Transport & Express', service: 'Transport', step: 'STEP', yes: 'YES', no: 'NO' },
};

export type TransportText = typeof transport;

const vi: TransportText = {
  meta: {
    description:
      'Vận chuyển hàng nguyên container, hàng lẻ, thuê nguyên xe và ghép xe khắp phía Nam và tuyến Bắc Nam. Gửi tuyến đường, nhận báo giá qua email.',
  },
  hero: {
    eyebrow: 'Vận tải',
    title: 'Nguyên container hay hàng lẻ, nguyên xe hay ghép xe. Biết giá trước khi đặt.',
    lead: 'Một đội vận tải lo cả tuyến Bắc Nam lẫn khu vực phía Nam: FCL (Full Container Load, hàng nguyên container), LCL (Less than Container Load, hàng lẻ ghép container), FTL (Full Truckload, thuê nguyên xe) và LTL (Less than Truckload, hàng lẻ ghép xe). Gửi tuyến đường, WingX báo giá qua email.',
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
  band: {
    title: 'Tuần sau cần giao hàng?',
    lead: 'Gửi tuyến đường ngay hôm nay. Điều phối viên của WingX sẽ báo giá sớm nhất có thể.',
    cta: 'Nhận báo giá',
  },
  page: { title: 'Vận tải', service: 'Vận tải hàng hóa', step: 'BƯỚC', yes: 'CÓ', no: 'KHÔNG' },
};

export const transportText: Record<Locale, TransportText> = { en: transport, vi };
