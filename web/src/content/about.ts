// Chữ trang About us (AboutUs2.dc.html). Số liệu nằm trong Sanity (stat, page "about").

export const about = {
  // Mô tả trang (meta description), Nhi duyệt 19/12/2026 (SPEC R13 mục 6).
  meta: {
    description:
      'WingX Logistics gives SMEs in Ho Chi Minh City and Dong Nai one contact for warehousing, transport and customs, with prices shown before you book.',
  },
  hero: {
    eyebrow: 'Our vision',
    title: 'Every SME sees the price before it ships, and knows who is handling the order.',
    lead: 'We give small and mid-sized businesses in Vietnam one contact for warehousing and transport: clear prices, real capacity and a person who answers.',
  },
  model: {
    eyebrow: 'How WingX works',
    title: 'We do not own warehouses. We run the service.',
    lead: 'We pick partner warehouses and trucks we trust, then one coordinator handles your order from start to finish.',
    steps: (count: number) => [
      { icon: 'instant-quote', title: 'You', text: 'Tell us what to store and move.' },
      {
        icon: 'coordinator',
        title: 'Your WingX coordinator',
        text: 'One person plans storage and trucks.',
      },
      {
        icon: 'warehouse',
        title: 'Partner warehouses',
        text:
          count > 0
            ? `${count} ${count === 1 ? 'site' : 'sites'} we picked and work in every day.`
            : 'Sites we picked and work in every day.',
      },
      { icon: 'trucking', title: 'Partner trucks', text: 'Containers, full and shared loads.' },
    ],
  },
  values: {
    title: 'What you can hold us to.',
    items: [
      {
        icon: 'instant-quote',
        title: 'Fair',
        text: 'The price matches the service. You see every cost before you sign.',
      },
      {
        icon: 'coordinator',
        title: 'Accountable',
        text: 'A named person owns your order. If something goes wrong, we tell you first.',
      },
      {
        icon: '2h-reply',
        title: 'Caring',
        text: 'Fifty m² or five thousand, the same team and the same reply time.',
      },
      {
        icon: 'location',
        title: 'Transparent',
        text: 'Real photos, real free space, and an honest list of what we cannot do yet.',
      },
    ],
  },
  band: {
    // Chưa có tên, ảnh người thật thì không hứa gặp mặt (SPEC R8 Đợt 4, mục 8).
    title: 'Talk to us directly.',
    lead: 'Tell us what you store and where it goes. A coordinator replies as soon as possible.',
    cta: 'Get a quote',
  },
} as const;
