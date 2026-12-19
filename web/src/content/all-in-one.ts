// Chữ trang All in one (AioLanding5.dc.html). Kho và dịch vụ vận tải nằm trong Sanity.

export const allInOne = {
  // Mô tả trang (meta description), Nhi duyệt 19/12/2026 (SPEC R13 mục 6).
  meta: {
    description:
      'Storage, transport and customs clearance from one team, on one monthly invoice, for SMEs in southern Vietnam.',
  },
  hero: {
    eyebrow: 'All in one',
    title: 'Three services. One invoice at the end of the month.',
    lead: 'Store with WingX, move with WingX, clear customs with WingX, and soon deliver with WingX. Every line on one bill, every question to one person.',
    cta: 'Get a bundled quote',
  },
  // Hình minh họa: không có số tiền, mã hóa đơn hay tên người (mockup để [PRICE], [TOTAL], [NAME]).
  invoice: {
    papers: ['INVOICE · WAREHOUSE', 'INVOICE · TRUCKING'],
    lines: [
      { label: 'Warehouse, 200 m²' },
      { label: 'FCL 40ft, HCMC to Hai Phong' },
      { label: 'FTL, 8 tonnes, 10 trips' },
      { label: 'Customs clearance, 1 declaration' },
      { label: 'Express', note: 'SOON' },
    ],
    reply: 'Replies as soon as possible',
  },
  warehouse: {
    eyebrow: 'Warehouse',
    title: 'Store close to where you sell.',
    more: 'View all warehouses',
  },
  transport: {
    eyebrow: 'Transport & Express',
    title: 'Move it with the same team.',
    more: 'See all transport',
    label: 'Transport services',
  },
  plans: {
    eyebrow: 'Plans',
    title: 'Pick how much you want us to handle.',
    lead: 'Every plan has the same named coordinator. You only pay for what you use.',
    cta: 'Get a quote',
  },
} as const;
