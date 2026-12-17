// Chữ của trang Kho (WhLanding5.dc.html) và Chi tiết kho (WarehouseDetail.dc.html).
// Dữ liệu từng kho nằm trong Sanity, không ở đây.

export const detail = {
  crumb: 'Warehouse',
  pickLabel: 'Choose a warehouse',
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
