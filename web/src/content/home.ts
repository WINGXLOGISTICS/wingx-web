/**
 * Chữ quảng cáo của trang Home, lấy nguyên văn từ mockup Main.dc.html.
 * Dữ liệu hay đổi (kho, giá, liên hệ, pháp nhân) không nằm ở đây mà ở Sanity.
 */
export const routes = {
  warehouse: '/warehouse/',
  transport: '/transport/',
  allInOne: '/all-in-one/',
  tracking: '/tracking/',
  about: '/about/',
  quote: '/quote/',
  privacy: '/privacy/',
  blog: '/blog/',
} as const;

/** Tên trang trong breadcrumb (SPEC R13). Trang chủ là nav.home. */
export const pageNames = {
  warehouse: 'Warehouses',
  transport: 'Transport & Express',
  allInOne: 'All in one',
  tracking: 'Tracking',
  about: 'About us',
  quote: 'Get a quote',
  privacy: 'Privacy policy',
  blog: 'Blog',
} as const;

export const nav = {
  services: 'Our services',
  serviceLinks: [
    { label: 'Warehouse', href: routes.warehouse },
    { label: 'Transport & Express', href: routes.transport },
    { label: 'All in one', href: routes.allInOne },
  ],
  links: [
    { label: 'Tracking', href: routes.tracking },
    { label: 'About us', href: routes.about },
  ],
  cta: 'Get a quote',
  menu: 'Menu',
  close: 'Close',
  home: 'Home',
};

export const hero = {
  eyebrow: 'One-stop logistics for SMEs',
  title: 'Your goods arrive. We handle the rest.',
  lead: 'Warehousing and transport for SMEs in Ho Chi Minh City (including former Binh Duong) and Dong Nai. See warehouse prices instantly, or talk to a real person.',
  cta: 'Get a quote',
};

export const whyOne = {
  eyebrow: 'Why one partner',
  title: 'Three vendors, three contracts, three calls when something goes wrong.',
  lead: 'Most SMEs juggle a warehouse, a trucking company and a broker. We bring it into one contact and one invoice.',
  points: [
    { title: 'One contact.', text: 'Who handles your order, by name.' },
    { title: 'One invoice.', text: 'Storage and transport together.' },
    { title: 'Prices up front.', text: 'Warehouse rates on this site.' },
  ],
  papers: ['INVOICE · WAREHOUSE', 'INVOICE · TRUCKING', 'INVOICE · BROKER'],
  invoiceTitle: 'One invoice, every month',
  invoiceLines: ['Storage, 200 m²', 'Transport, FTL', 'Handling'],
  coordinatorReply: 'Replies as soon as possible',
};

export const services = {
  eyebrow: 'Services',
  title: 'Store it, move it, with one team.',
  cards: [
    {
      key: 'warehouse',
      title: 'Warehouse',
      text: 'Rent by m² or by pallet, from 1 month. General cargo. Price shown instantly.',
      note: null, // Dòng giá "From … VND/m²/month" lấy từ bảng giá trong Sanity.
      link: 'View warehouses',
      href: routes.warehouse,
      icons: ['wingx-warehouse-light.svg'],
    },
    {
      key: 'transport',
      title: 'Transport & Express',
      text: 'Full and shared containers (FCL, LCL) between Ho Chi Minh City, Hanoi and Hai Phong. Full and shared truckloads in the South.',
      note: 'Last mile and Express: coming soon',
      link: 'See routes',
      href: routes.transport,
      icons: ['wingx-trucking-light.svg'],
    },
    {
      key: 'all-in-one',
      title: 'All in one',
      text: 'Warehouse, Transport & Express and customs clearance for imports. One contract, one invoice and one contact from inbound to delivery.',
      note: 'One quote for storage, transport and customs',
      link: 'Get a bundled quote',
      href: routes.allInOne,
      icons: ['wingx-warehouse-light.svg', 'wingx-trucking-light.svg'],
    },
  ],
};

export const estimate = {
  eyebrow: 'Instant estimate',
  title: 'What would your space cost?',
  lead: 'Pick a warehouse to see a reference price. Your final price comes in your quote. Prices exclude VAT. Under 50 m², pallets or handling: we quote by email.',
  warehouseLabel: 'Warehouse',
  areaLabel: 'Area (m²)',
  monthsLabel: 'Duration (months)',
  defaults: { warehouse: 'ST3', area: 200, months: 6 },
  cta: 'Get the full quote by email',
};

export const network = {
  eyebrow: 'Warehouse network',
  title: 'Warehouses close to your customers.',
  lead: 'Six warehouses across Ho Chi Minh City (including former Binh Duong) and Dong Nai, including one licensed for dangerous goods. Pick one, or let us advise.',
  cta: 'View all warehouses',
  hint: 'Tap a pin or a region to zoom in',
  viewWarehouse: 'View warehouse',
  mapLabel:
    'Illustrated map of the warehouses, roads, rivers and districts, with routes from Cat Lai port',
  regions: [
    { name: 'All', x: 250, y: 200, z: 1 },
    { name: 'Ho Chi Minh City', x: 165, y: 285, z: 2.2 },
    { name: 'Former Binh Duong', x: 275, y: 160, z: 2.2 },
    { name: 'Dong Nai', x: 390, y: 225, z: 2.2 },
  ],
  /**
   * Vị trí ghim trên hình /home-map.svg (viewBox 500 x 400), theo mã kho.
   * Hình đã vẽ sẵn tuyến từ cảng tới đúng các điểm này, nên toạ độ đi cùng hình, không để ở Sanity.
   * Kho có trong Sanity mà không có ở đây thì không có ghim.
   */
  pins: {
    AS: { x: 140, y: 245, chip: 'Ho Chi Minh City' },
    DG: { x: 168, y: 300, chip: 'Ho Chi Minh City' },
    HP: { x: 215, y: 338, chip: 'Ho Chi Minh City' },
    ST1: { x: 243, y: 200, chip: 'Former Binh Duong' },
    ST3: { x: 268, y: 178, chip: 'Former Binh Duong' },
    LD: { x: 402, y: 262, chip: 'Dong Nai' },
  } as Record<string, { x: number; y: number; chip: string }>,
  legend: ['Warehouse', 'Port', 'Route from port', 'Road', 'River', 'Province'],
};

export const steps = {
  title: 'How it works.',
  items: [
    {
      title: 'Tell us what you need',
      text: 'Space, cargo, route and dates. Two minutes on our form.',
    },
    { title: 'Get a quote by email', text: 'By email, with every fee written out.' },
    { title: 'We store and move it', text: 'One contact the whole way, from inbound to delivery.' },
  ],
};

export const values = {
  eyebrow: 'What you can hold us to',
  title: 'Every promise has proof on the back.',
  lead: 'Fair, accountable, caring and transparent. Four values behind how we store, move and report on your goods, whatever your size.',
  // Gợi ý lật thẻ (SPEC R8 Đợt 4, mục 5): màn cảm ứng "Tap", có chuột "Click".
  hintTouch: 'Tap a card to see the proof',
  hintPointer: 'Click a card to see the proof',
  cards: [
    {
      word: 'Fair',
      title: 'Know the price before the pallet moves.',
      text: 'Rates are on this site from day one and match the service you actually use. No surprise lines on the invoice.',
      tag: 'PRICE SHOWN FIRST',
      icon: 'wingx-instant-quote-light.svg',
    },
    {
      word: 'Accountable',
      title: 'A name, not a hotline.',
      text: 'One coordinator owns your order from intake to delivery.',
      tag: 'ONE NAMED CONTACT',
      icon: 'wingx-coordinator-light.svg',
    },
    {
      word: 'Caring',
      title: 'Fifty m² or five thousand, the same care.',
      text: 'Every customer gets the same team, the same process and the same reply time. Your size never decides how you are treated.',
      tag: 'SAME TEAM, ANY SIZE',
      icon: 'wingx-2h-reply-light.svg',
    },
    {
      word: 'Transparent',
      title: 'See it all before you sign.',
      text: 'Real warehouse photos, free space with the date we checked it, and a clear list of what we cannot do yet.',
      tag: 'REAL PHOTOS, REAL SPACE',
      icon: 'wingx-location-light.svg',
    },
  ],
};
