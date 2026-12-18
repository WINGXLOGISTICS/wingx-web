// Chữ trang Tracking (Tracking.dc.html).
import { routes } from './home';

export const tracking = {
  title: 'Shipment and warehouse tracking',
  bookingLabel: 'Booking type',
  types: [
    { value: 'transport', label: 'Transport' },
    { value: 'warehouse', label: 'Warehouse' },
  ],
  button: 'Track',
  invalid: 'This number is not valid. Check it, or ask your WingX contact.',
  faqs: [
    {
      q: 'What is an order or container number?',
      a: 'Your order number is on every quote and confirmation email from WingX, for example WX-2026-0142. A container number has 4 letters and 7 digits, for example MSKU1234567, and is printed on the container and the bill of lading.',
    },
    {
      q: 'What will tracking show me?',
      a: 'Each step of your shipment or warehouse order with its time and place: booked, picked up, in transit, arrived and delivered, or received, stored and dispatched.',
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
