// Chữ trang Tracking (Tracking.dc.html; sửa theo SPEC R8 Đợt 1, mục 4).
import { routes } from './home';

export const tracking = {
  title: 'Shipment and warehouse tracking',
  lead: 'Online tracking is coming soon. Until then, your WingX coordinator tells you where your goods are.',
  bookingLabel: 'Booking type',
  types: [
    { value: 'transport', label: 'Transport' },
    { value: 'warehouse', label: 'Warehouse' },
  ],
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
  cards: (count: number) => [
    {
      title: 'Prices and quotes',
      text: `Warehouse rates for all ${count} warehouses, and how transport is priced, in one place.`,
      cta: 'View prices',
      href: routes.warehouse,
    },
    {
      title: 'Find a warehouse',
      text: 'See where your goods can be stored in Ho Chi Minh City (including former Binh Duong) and Dong Nai.',
      cta: 'View warehouses',
      href: routes.warehouse,
    },
    {
      title: 'No tracking number?',
      text: 'Your contact can tell you where your goods are. We reply as soon as possible.',
      cta: 'Contact us',
      href: routes.quote,
    },
  ],
} as const;
