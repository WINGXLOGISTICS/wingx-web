// Chữ của trang Kho (WhLanding5.dc.html) và Chi tiết kho (WarehouseDetail.dc.html).
// Dữ liệu từng kho nằm trong Sanity, không ở đây.
import { formatNumber } from '@/lib/i18n/format';

export const detail = {
  crumb: 'Warehouse',
  pickLabel: 'Choose a warehouse',
  quoteBar: { label: 'Quote for this warehouse', cta: 'Get a quote' },
  titleSuffix: 'warehouse',
  photos: {
    label: (name: string) => `Photos of ${name}`,
    prev: 'Previous photo',
    next: 'Next photo',
    thumb: (n: number, total: number) => `Photo ${n} of ${total}`,
    map: 'Open in Google Maps',
  },
  estimate: {
    title: (name: string) => `Estimate for ${name}`,
    area: 'Area (m²)',
    months: 'Duration (months)',
    defaults: { area: 200, months: 6 },
    cta: 'Get a quote for this warehouse',
    reply: 'We reply as soon as possible.',
    final: 'Your final price comes in your quote.',
  },
  facts: {
    title: 'Key facts',
    space: 'Space available',
    spaceNote: 'or sized to your needs',
    fire: 'Fire protection',
    security: 'Security',
    loading: 'Loading',
    cargo: 'Cargo',
    rentFrom: 'Rent from',
    systems: 'Systems',
  },
  services: 'What this warehouse does',
  others: 'Other warehouses in our network',
  view: 'View warehouse',
} as const;

export const month = (n: number) => `${n} month${n === 1 ? '' : 's'}`;

export const landing = {
  hero: {
    eyebrow: 'Warehouse network',
    title: 'Space for your goods, sized to what you store.',
    // Số kho và diện tích trống lấy từ Sanity (quy tắc số liệu). Không có diện tích thì bỏ vế đó.
    // Không ghi ngày kiểm tra trong câu này (Nhi, 19/12/2026); số quá 60 ngày vẫn tự ẩn.
    lead: (count: number, priceFrom?: number | null, area?: number) =>
      (area
        ? `${count} warehouses, each with about ${formatNumber(area)} m² free, or sized to your needs.`
        : `${count} warehouses, sized to your needs.`) +
      // SPEC R13 mục 4: giá từ, lấy từ bảng giá.
      (priceFrom ? ` From ${formatNumber(priceFrom)} VND/m² a month.` : '') +
      ' Tell us what you store and we show the ones that can take it.',
  },
  finder: {
    title: 'What do you store?',
    kinds: [
      { label: 'General cargo', type: 'general' },
      { label: 'Chemicals', type: 'chemicals' },
      { label: 'Bonded or cross-border', type: 'bonded' },
    ],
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
} as const;
