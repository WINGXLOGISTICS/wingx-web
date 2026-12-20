// Chữ trang Tracking (Tracking.dc.html; sửa theo SPEC R8 Đợt 1, mục 4 và R18 mục 23: số vận đơn).
import type { Locale } from '../lib/i18n/locales';
import { localizedPath } from '../lib/i18n/routes';
import { routes } from './home';

export const tracking = {
  meta: {
    title: 'Tracking',
    description:
      'Track your shipment by bill number, coming soon. Your WingX coordinator tells you where your goods are.',
  },
  soon: 'Coming soon',
  title: 'Track by bill number',
  lead: 'Online tracking by bill number is coming soon. Until then, your WingX coordinator tells you where your goods are.',
  bookingLabel: 'Booking type',
  types: [
    { value: 'transport', label: 'Transport' },
    { value: 'warehouse', label: 'Warehouse' },
  ] as { value: 'transport' | 'warehouse'; label: string }[],
  button: 'Track',
  invalid:
    'This does not look like a bill or container number. Check it against your confirmation email.',
  notOpen:
    'Online tracking by bill number is coming soon. Email us your number and your coordinator replies as soon as possible.',
  emailButton: (code: string) => `Email about ${code}`,
  orCall: 'Or call',
  faqs: (email: string, hotline: string | null) => [
    {
      q: 'What is a bill number?',
      a: 'Your bill number is on every confirmation email from WingX, for example WX-2026-0142. A container number has 4 letters and 7 digits, for example MSKU1234567, and is printed on the container and the bill of lading.',
    },
    {
      q: 'How do I find out where my goods are?',
      a: `Email ${email}${hotline ? ` or call ${hotline}` : ''} with your bill number. Your coordinator replies as soon as possible.`,
    },
  ],
  cards: [
    {
      title: 'Prices and quotes',
      // SPEC R18 mục 7: không còn khung ước tính giá; báo giá qua email.
      text: 'Tell us what you need and we send a quote with every fee written out.',
      cta: 'Get a quote',
      href: routes.quote as string,
    },
    {
      title: 'Find a warehouse',
      text: 'See where your goods can be stored in Ho Chi Minh City (including former Binh Duong) and Dong Nai.',
      cta: 'View warehouses',
      href: routes.warehouse as string,
    },
    {
      title: 'No bill number yet?',
      text: 'Your contact can tell you where your goods are. We reply as soon as possible.',
      cta: 'Contact us',
      href: routes.quote as string,
    },
  ],
};

export type TrackingText = typeof tracking;

const vi: TrackingText = {
  meta: {
    title: 'Tra cứu đơn hàng',
    description:
      'Tra cứu lô hàng theo số vận đơn, sắp ra mắt. Điều phối viên WingX sẽ báo bạn hàng đang ở đâu.',
  },
  soon: 'Sắp ra mắt',
  title: 'Tra cứu theo số vận đơn',
  lead: 'Tra cứu trực tuyến theo số vận đơn (bill number) sắp ra mắt. Trong lúc chờ, điều phối viên WingX sẽ báo bạn hàng đang ở đâu.',
  bookingLabel: 'Loại đơn',
  types: [
    { value: 'transport', label: 'Vận tải' },
    { value: 'warehouse', label: 'Lưu kho' },
  ],
  button: 'Tra cứu',
  invalid:
    'Số này không giống số vận đơn hoặc số container. Bạn kiểm tra lại với email xác nhận nhé.',
  notOpen:
    'Tra cứu trực tuyến theo số vận đơn sắp ra mắt. Gửi email kèm số vận đơn cho WingX, điều phối viên sẽ trả lời sớm nhất có thể.',
  emailButton: (code: string) => `Gửi email về ${code}`,
  orCall: 'Hoặc gọi',
  faqs: (email: string, hotline: string | null) => [
    {
      q: 'Số vận đơn và số container là gì?',
      a: 'Số vận đơn ghi trên mọi email xác nhận của WingX, ví dụ WX-2026-0142. Số container gồm 4 chữ cái và 7 chữ số, ví dụ MSKU1234567, in trên container và trên B/L (Bill of Lading, vận đơn đường biển).',
    },
    {
      q: 'Làm sao biết hàng của tôi đang ở đâu?',
      a: `Gửi email tới ${email}${hotline ? ` hoặc gọi ${hotline}` : ''} kèm số vận đơn. Điều phối viên của bạn sẽ trả lời sớm nhất có thể.`,
    },
  ],
  cards: [
    {
      title: 'Giá và báo giá',
      text: 'Cho WingX biết bạn cần gì, WingX gửi báo giá ghi rõ từng khoản phí.',
      cta: 'Nhận báo giá',
      href: localizedPath('quote', 'vi'),
    },
    {
      title: 'Tìm kho',
      text: 'Xem các kho có thể lưu hàng của bạn tại TP.HCM (gồm cả Bình Dương cũ) và Đồng Nai.',
      cta: 'Xem các kho',
      href: localizedPath('warehouse', 'vi'),
    },
    {
      title: 'Chưa có số vận đơn?',
      text: 'Đầu mối của bạn sẽ báo hàng đang ở đâu. WingX trả lời sớm nhất có thể.',
      cta: 'Liên hệ WingX',
      href: localizedPath('quote', 'vi'),
    },
  ],
};

export const trackingText: Record<Locale, TrackingText> = { en: tracking, vi };
