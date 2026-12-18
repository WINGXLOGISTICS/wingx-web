// Chữ trang All in one (AioLanding5.dc.html). Kho và dịch vụ vận tải nằm trong Sanity.

export const allInOne = {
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
    items: (count: number) => [
      {
        tag: 'PLAN',
        name: 'Warehouse only',
        service: 'warehouse' as const,
        text: 'Space by m² or pallet, from 1 month.',
        points: [
          `Storage in 1 of ${count} warehouses`,
          'Inbound and outbound handling',
          'Stock report',
        ],
      },
      {
        tag: 'MOST CHOSEN',
        name: 'Warehouse + transport',
        service: 'all-in-one' as const,
        text: 'Your storage and your trucks, planned together.',
        points: ['Everything in Warehouse', 'FCL, LCL, FTL or LTL', 'One invoice for both'],
        best: true,
      },
      {
        tag: 'PLAN',
        name: 'All in one',
        service: 'all-in-one' as const,
        text: "From inbound to your customer's door.",
        points: [
          'Everything in Warehouse + transport',
          'Customs clearance for imports',
          'Last mile and Express when they open',
          'One coordinator end to end',
        ],
      },
    ],
  },
} as const;
