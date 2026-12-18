// Chữ trang Báo giá (Quote.dc.html, TransportForm.dc.html). Lựa chọn của form nằm trong packages/quote/options.json.
import type { QuoteField } from '@wingx/quote';

export const quote = {
  eyebrow: 'Get a quote',
  title: 'Tell us what you need. We reply by email.',
  pick: {
    title: 'What do you need?',
    lead: "Need space, transport, or both? We take care of it all, with one team, one contact and one invoice. Just pick what fits and we'll handle the rest.",
    options: [
      {
        value: 'warehouse',
        name: 'Warehouse only',
        desc: 'Store by m² or by pallet at one of our warehouses.',
        icon: 'warehouse',
      },
      {
        value: 'transport',
        name: 'Transport only',
        desc: 'Full container (FCL), less than container (LCL), full truckload or shared truckload.',
        icon: 'trucking',
      },
      {
        value: 'all-in-one',
        name: 'All in one',
        desc: 'Storage and transport on one contract and one invoice.',
        icon: 'one-invoice',
      },
    ],
  },
  cargo: {
    title: 'Cargo',
    leadBoth:
      'One answer for both warehouse and transport. Pick the type that makes up most of your goods. Mixed goods? Pick more than one. We handle dry cargo at normal temperature only.',
    leadTransport:
      'Pick the type that makes up most of your load. Mixed load? Pick more than one. Then tick anything that needs extra care. We carry dry cargo at normal temperature only.',
    special: 'Anything special?',
    specialNote:
      'Special cargo: our team may check the goods before quoting, so your quote can take longer.',
    otherPlaceholder: 'Describe the cargo',
  },
  warehouse: {
    titleOnly: 'Space and cargo',
    titleBoth: 'Warehouse space',
    lead: 'Fill what you know. Rough numbers are fine.',
    units: { m2: 'm²', pallet: 'Pallet' },
    qtyLabel: { m2: 'Area (m²)', pallet: 'Number of pallets' },
    anyWarehouse: 'Not sure yet, advise me',
    notesPlaceholder: 'Racking, labelling, packing, delivery window',
  },
  transport: {
    title: 'Transport service',
    lead: 'Pick one or more. Our transport team prices each route by hand and emails you as soon as possible.',
    services: {
      FCL: 'Full container. A whole 20ft or 40ft container between Ho Chi Minh City, Hanoi and Hai Phong.',
      LCL: 'Less than container. Share a container and pay by m³.',
      FTL: 'A whole truck from Ho Chi Minh City, up to 200 km.',
      LTL: 'Shared truck by kg or m³. Ho Chi Minh City and Can Tho.',
      'Last mile': 'Door delivery to your customers.',
      Express: 'Fast parcel delivery nationwide.',
    } as Record<string, string>,
    soon: 'COMING SOON',
    icons: {
      FCL: 'container',
      LCL: 'container',
      FTL: 'trucking',
      LTL: 'pallet',
      'Last mile': 'last-mile',
      Express: 'route',
    } as Record<string, string>,
  },
  route: {
    title: 'Route and load',
    lead: 'Fill what you know. Rough numbers are fine.',
    FCL: 'FULL CONTAINER (FCL)',
    LCL: 'LESS THAN CONTAINER (LCL)',
    FTL: 'FULL TRUCKLOAD, FROM HO CHI MINH CITY',
    LTL: 'SHARED TRUCKLOAD',
  },
  need: {
    title: 'Shipment details',
    lead: 'Tell us what to move and how often.',
    label: 'Describe your shipment',
    placeholder:
      'e.g. Electronics, about 20 tonnes a week from Ho Chi Minh City to Hanoi, starting in January',
  },
  contact: {
    title: 'Contact',
    lead: 'Used only to send your quote and follow up.',
    consent:
      'I agree that WingX Logistics stores this information to send me a quote and contact me about it.',
    privacy: 'Read how we handle your data (opens in a new tab)',
  },
  submit: {
    warehouse: 'Send request',
    transport: 'Send transport request',
    both: 'Send warehouse and transport request',
    sending: 'Sending…',
    pickFirst: 'Pick one service above to see the questions.',
    hasErrors: 'Some answers need a fix. They are marked in red above.',
    tooFast: 'That was quick. Wait a few seconds, then send again.',
    rate: 'Too many requests from this connection. Try again in an hour, or email info@wingx-logistics.vn.',
    server: 'We could not send your request. Try again, or email info@wingx-logistics.vn.',
  },
  sent: {
    ref: 'REFERENCE',
    title: (name: string) =>
      name ? `Thanks, ${name}. We have your request.` : 'Thanks. We have your request.',
    lead: (email: string) =>
      email
        ? `A quote will reach ${email} as soon as possible.`
        : 'A quote will reach you by email as soon as possible.',
    sooner: (hotline: string) => `Need it sooner? Call ${hotline}.`,
    steps: ['We check your details', 'You get the quote by email', 'Visit the warehouse or book'],
    browse: 'Browse warehouses',
    again: 'Send another request',
  },
  errorPage: {
    title: 'Some answers need a fix.',
    lead: 'Go back to the form, check the marked answers and send again. Or email info@wingx-logistics.vn.',
    back: 'Back to the form',
  },
} as const;

export const fieldErrors: Record<QuoteField, string> = {
  service: 'Pick one service.',
  wh_unit: 'Pick how you rent.',
  wh_qty: 'Give a whole number above 0.',
  wh_months: 'Give the number of months, from 1 to 120.',
  wh_cargo: 'Pick a cargo type.',
  wh_services: 'Pick the services you need.',
  wh_movein: 'Pick a date.',
  wh_warehouse: 'Pick a warehouse from the list.',
  wh_notes: 'Keep it under 1,500 characters.',
  tr: 'Pick at least one service.',
  fcl_route: 'From and To must be different cities.',
  fcl_size: 'Pick a container size.',
  fcl_qty: 'Give a whole number above 0, or leave it empty.',
  lcl_route: 'From and To must be different cities.',
  lcl_vol: 'Give a volume in m³.',
  lcl_qty: 'Give a whole number above 0, or leave it empty.',
  ftl_to: 'Pick a destination.',
  ftl_truck: 'Pick a truck size.',
  ftl_trips: 'Give a whole number above 0, or leave it empty.',
  ltl_route: 'Pick a route.',
  ltl_load: 'Give a weight or a volume.',
  tr_date: 'Pick a date.',
  tr_start: 'Pick an option.',
  tr_volume: 'Pick an option.',
  cargo: 'Pick a cargo type. If you pick Other, describe it.',
  special: 'Pick from the list.',
  need: 'Write at least 10 characters, and under 1,500.',
  name: 'Enter your name.',
  department: 'Pick from the list.',
  company: 'Enter your company name.',
  phone: 'Use a Vietnamese mobile number, e.g. 0901 234 567.',
  email: 'Check the email address. Your quote is sent here.',
  channel: 'Pick from the list.',
  consent: 'Tick this box to send your request.',
};
