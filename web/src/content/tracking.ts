// Chữ trang Tracking (Tracking.dc.html; sửa theo SPEC R8 Đợt 1, mục 4).
import type { Locale } from '../lib/i18n/locales';
import { localizedPath } from '../lib/i18n/routes';
import { routes } from './home';

export const tracking = {
  meta: {
    title: 'Tracking',
    description: 'Ask your WingX contact where your shipment or warehouse order is.',
  },
  title: 'Shipment and warehouse tracking',
  lead: 'Online tracking is coming soon. Until then, your WingX coordinator tells you where your goods are.',
  bookingLabel: 'Booking type',
  types: [
    { value: 'transport', label: 'Transport' },
    { value: 'warehouse', label: 'Warehouse' },
  ] as { value: 'transport' | 'warehouse'; label: string }[],
  button: 'Track',
  invalid:
    'This does not look like an order or container number. Check it against your confirmation email.',
  notOpen:
    'Online tracking is not open yet. Email us with your number and your coordinator replies as soon as possible.',
  emailButton: (code: string) => `Email about ${code}`,
  orCall: 'Or call',
  faqs: (email: string, hotline: string | null) => [
    {
      q: 'What is an order or container number?',
      a: 'Your order number is on every quote and confirmation email from WingX, for example WX-2026-0142. A container number has 4 letters and 7 digits, for example MSKU1234567, and is printed on the container and the bill of lading.',
    },
    {
      q: 'How do I find out where my goods are?',
      a: `Email ${email}${hotline ? ` or call ${hotline}` : ''} with your order number. Your coordinator replies as soon as possible.`,
    },
  ],
  cards: (hasPrices: boolean) => [
    {
      title: 'Prices and quotes',
      // SPEC R8 Đợt 3, mục 6: không hứa bảng giá. Có bảng giá đã xác nhận thì mở máy tính giá.
      text: 'Pick a warehouse to see a reference price for your space, or ask us for a full quote.',
      cta: 'Estimate a price',
      href: hasPrices ? '/#estimate' : (routes.quote as string),
    },
    {
      title: 'Find a warehouse',
      text: 'See where your goods can be stored in Ho Chi Minh City (including former Binh Duong) and Dong Nai.',
      cta: 'View warehouses',
      href: routes.warehouse as string,
    },
    {
      title: 'No tracking number?',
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
    description: 'Hỏi đầu mối WingX của bạn lô hàng hoặc đơn lưu kho đang ở đâu.',
  },
  title: 'Tra cứu lô hàng và đơn lưu kho',
  lead: 'WingX chưa có tra cứu trực tuyến. Điều phối viên WingX sẽ báo bạn hàng đang ở đâu.',
  bookingLabel: 'Loại đơn',
  types: [
    { value: 'transport', label: 'Vận tải' },
    { value: 'warehouse', label: 'Lưu kho' },
  ],
  button: 'Tra cứu',
  invalid:
    'Mã này không giống mã đơn hàng hoặc số container. Bạn kiểm tra lại với email xác nhận nhé.',
  notOpen:
    'WingX chưa mở tra cứu trực tuyến. Gửi email kèm mã cho WingX, điều phối viên sẽ trả lời sớm nhất có thể.',
  emailButton: (code: string) => `Gửi email về ${code}`,
  orCall: 'Hoặc gọi',
  faqs: (email: string, hotline: string | null) => [
    {
      q: 'Mã đơn hàng và số container là gì?',
      a: 'Mã đơn hàng ghi trên mọi báo giá và email xác nhận của WingX, ví dụ WX-2026-0142. Số container gồm 4 chữ cái và 7 chữ số, ví dụ MSKU1234567, in trên container và trên B/L (Bill of Lading, vận đơn đường biển).',
    },
    {
      q: 'Làm sao biết hàng của tôi đang ở đâu?',
      a: `Gửi email tới ${email}${hotline ? ` hoặc gọi ${hotline}` : ''} kèm mã đơn hàng. Điều phối viên của bạn sẽ trả lời sớm nhất có thể.`,
    },
  ],
  cards: (hasPrices: boolean) => [
    {
      title: 'Giá và báo giá',
      text: 'Chọn một kho để xem giá tham khảo cho diện tích bạn cần, hoặc nhờ WingX báo giá đầy đủ.',
      cta: 'Ước tính giá',
      href: hasPrices ? `${localizedPath('home', 'vi')}#estimate` : localizedPath('quote', 'vi'),
    },
    {
      title: 'Tìm kho',
      text: 'Xem các kho có thể lưu hàng của bạn tại TP.HCM (gồm cả Bình Dương cũ) và Đồng Nai.',
      cta: 'Xem các kho',
      href: localizedPath('warehouse', 'vi'),
    },
    {
      title: 'Không có mã tra cứu?',
      text: 'Đầu mối của bạn sẽ báo hàng đang ở đâu. WingX trả lời sớm nhất có thể.',
      cta: 'Liên hệ WingX',
      href: localizedPath('quote', 'vi'),
    },
  ],
};

export const trackingText: Record<Locale, TrackingText> = { en: tracking, vi };
