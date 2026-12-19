// Chữ trang Transport & Express (TrLanding1.dc.html). Danh sách dịch vụ nằm trong Sanity.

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
    glanceCodes: ['FCL', 'LCL', 'FTL', 'LTL'],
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
        text: 'Not supported. We tell you up front.',
      },
    ],
  },
  band: {
    title: 'Moving goods next week?',
    lead: 'Send your route today. A named coordinator replies with a price as soon as possible.',
    cta: 'Get a quote',
  },
} as const;
