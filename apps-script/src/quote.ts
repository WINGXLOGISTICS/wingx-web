/**
 * Báo giá cho 1 lead: các dòng giá và email gửi khách (bản chữ + HTML).
 * Dùng chung cho email nháp trong sheet (R5a) và dashboard (R5b). Mẫu: artboard Dashboard trong demo.
 */
import { needsAio, needsTransport, needsWarehouse, optionLabel } from '@wingx/quote';
import type { Lead, SiteSettings } from './lead';

export type Kind = 'wh' | 'tr' | 'both';

/** Ngôn ngữ email gửi khách: theo trang khách đã gửi form (ô lang của lead, SPEC R14). */
export type Lang = 'en' | 'vi';

export interface QuoteLine {
  /** Tên dòng trên dashboard (tiếng Việt). */
  vi: string;
  /** Tên dòng trong email, theo ngôn ngữ của khách. */
  label: string;
  unit: string;
  qty: number;
  qtyLabel: string;
  /** true: tính theo tháng (cộng vào "Monthly total"). */
  monthly: boolean;
  /** Giá điền sẵn (VND, chưa VAT), null nếu sales phải điền. */
  price: number | null;
}

export interface Quote {
  ref: string;
  name: string;
  kind: Kind;
  lang: Lang;
  /** Yêu cầu của khách theo ngôn ngữ của khách, hiện trong email. */
  request: { k: string; v: string }[];
  lines: QuoteLine[];
  handlingIncluded: boolean;
}

const str = (v: Lead[string]) => (Array.isArray(v) ? v.join(', ') : (v ?? '')).trim();
const list = (v: Lead[string]) => (Array.isArray(v) ? v : v ? [v] : []);
const int = (v: Lead[string]) => {
  const n = Number(str(v));
  return Number.isInteger(n) && n > 0 ? n : 0;
};
/** Số có dấu tách nghìn: 1,000 (tiếng Anh), 1.000 (tiếng Việt). */
export const fmt = (n: number, lang: Lang = 'en') =>
  String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'vi' ? '.' : ',');
const plural = (n: number, one: string, many: string) => `${fmt(n)} ${n === 1 ? one : many}`;

/**
 * Trọn gói cần thêm gì (SPEC R18 mục 9b): hải quan, kéo container từ cảng về kho.
 * Lead cũ (thiếu ô) và dịch vụ khác: rỗng. Cảng "Other" hoặc chưa chọn thì không ghi tên cảng.
 */
export function aioNeeds(lead: Lead, lang: Lang): string[] {
  if (!needsAio(str(lead.service))) return [];
  const port = str(lead.aio_port);
  const named = port !== '' && port !== 'Other';
  const out: string[] = [];
  if (str(lead.aio_customs) === 'yes')
    out.push(lang === 'vi' ? 'Thủ tục hải quan' : 'Customs clearance');
  if (str(lead.aio_haulage) === 'yes')
    out.push(
      lang === 'vi'
        ? `Kéo container từ cảng ${named ? `${port} ` : ''}về kho`
        : `Container haulage from ${named ? `${port} ` : ''}port to warehouse`,
    );
  return out;
}

/** Chữ phần "yêu cầu" và các dòng giá. Giá trị lựa chọn (tiếng Anh) đổi sang tiếng Việt qua OPTION_VI. */
const WORDS = {
  en: {
    opt: (v: string) => v,
    service: 'Service',
    whOnly: 'Warehouse only',
    whTr: 'Warehouse + transport',
    allInOne: 'All in one',
    trOnly: 'Transport only',
    rentBy: 'Rent by',
    pallet: 'Pallet',
    pallets: 'Pallets',
    area: 'Area',
    duration: 'Duration',
    months: (m: string) => `${m} months`,
    cargo: 'Cargo',
    trCargo: 'Cargo',
    alsoNeeded: 'Also needed',
    services: 'Services',
    warehouse: 'Warehouse',
    weAdvise: 'We advise',
    palletQty: (n: number) => plural(n, 'pallet', 'pallets'),
    storage: 'Storage',
    unitPallet: 'VND/pallet/month',
    unitM2: 'VND/m²/month',
    route: (a: string, b: string) => `${a} to ${b}`,
    to: (b: string) => `to ${b}`,
    // Bản tiếng Anh không ghi đơn vị.
    aMonth: (n: number) => `${n} a month`,
    tripsAMonth: (n: number) => `${n} trips a month`,
    perShipment: (v: string) => `${v} m³ per shipment`,
    reqKey: { FCL: 'FCL', LCL: 'LCL', FTL: 'FTL', LTL: 'LTL' },
    fcl: (size: string, route: string) => `Full container (FCL) ${size}, ${route}`,
    lcl: (route: string, vol: string) => `Shared container (LCL), ${route}, ${vol} m³`,
    ftl: (truck: string, to: string) => `Full truckload (FTL) ${truck}, to ${to}`,
    ltl: (route: string) => `Part load (LTL), ${route}`,
    containers: (n: number) => plural(n, 'container', 'containers'),
    shipments: (n: number) => plural(n, 'shipment', 'shipments'),
    trips: (n: number) => plural(n, 'trip', 'trips'),
    monthly: (s: string) => `${s} a month`,
    unitContainer: 'VND/container',
    unitShipment: 'VND/shipment',
    unitTrip: 'VND/trip',
    firstPickup: 'First pickup',
    date: (d: string) => d,
  },
  vi: {
    opt: (v: string) => optionLabel(v, 'vi'),
    service: 'Dịch vụ',
    whOnly: 'Chỉ thuê kho',
    whTr: 'Kho + vận tải',
    allInOne: 'Trọn gói',
    trOnly: 'Chỉ vận tải',
    rentBy: 'Thuê theo',
    pallet: 'Pallet',
    pallets: 'Số pallet',
    area: 'Diện tích',
    duration: 'Thời gian thuê',
    months: (m: string) => `${m} tháng`,
    cargo: 'Hàng lưu kho',
    trCargo: 'Hàng vận chuyển',
    alsoNeeded: 'Cần thêm',
    services: 'Dịch vụ kho',
    warehouse: 'Kho',
    weAdvise: 'WingX tư vấn',
    palletQty: (n: number) => `${fmt(n, 'vi')} pallet`,
    storage: 'Lưu kho',
    unitPallet: 'VND/pallet/tháng',
    unitM2: 'VND/m²/tháng',
    route: (a: string, b: string) => `${a} đi ${b}`,
    to: (b: string) => `đi ${b}`,
    aMonth: (n: number, unit: 'container' | 'shipment') =>
      `${n} ${unit === 'container' ? 'container' : 'lô'} mỗi tháng`,
    tripsAMonth: (n: number) => `${n} chuyến mỗi tháng`,
    perShipment: (v: string) => `${v} m³ mỗi lô`,
    reqKey: {
      FCL: 'FCL (Full Container Load, hàng nguyên container)',
      LCL: 'LCL (Less than Container Load, hàng lẻ ghép container)',
      FTL: 'FTL (Full Truckload, thuê nguyên xe)',
      LTL: 'LTL (Less than Truckload, hàng lẻ ghép xe)',
    },
    fcl: (size: string, route: string) => `Hàng nguyên container (FCL) ${size}, ${route}`,
    lcl: (route: string, vol: string) => `Hàng lẻ ghép container (LCL), ${route}, ${vol} m³`,
    ftl: (truck: string, to: string) => `Thuê nguyên xe (FTL) ${truck}, đi ${to}`,
    ltl: (route: string) => `Hàng lẻ ghép xe (LTL), ${route}`,
    containers: (n: number) => `${fmt(n, 'vi')} container`,
    shipments: (n: number) => `${fmt(n, 'vi')} lô`,
    trips: (n: number) => `${fmt(n, 'vi')} chuyến`,
    monthly: (s: string) => `${s} mỗi tháng`,
    unitContainer: 'VND/container',
    unitShipment: 'VND/lô',
    unitTrip: 'VND/chuyến',
    firstPickup: 'Ngày lấy hàng đầu tiên',
    // 2027-01-05 thành 05/01/2027; chữ khác giữ nguyên.
    date: (d: string) => d.replace(/^(\d{4})-(\d{2})-(\d{2})$/, '$3/$2/$1'),
  },
};

export interface WarehouseQuoteInput {
  name: string;
  rate: number | null;
}

export function quoteFromLead(lead: Lead, wh: WarehouseQuoteInput | null): Quote {
  const lang: Lang = str(lead.lang) === 'vi' ? 'vi' : 'en';
  const w = WORDS[lang];
  const o = (v: Lead[string]) => list(v).map(w.opt).join(', ');
  const service = str(lead.service);
  const kind: Kind = !needsWarehouse(service) ? 'tr' : needsTransport(service) ? 'both' : 'wh';
  const request: Quote['request'] = [];
  const lines: QuoteLine[] = [];
  const services = str(lead.wh_services);

  if (kind !== 'tr') {
    const pallet = str(lead.wh_unit) === 'pallet';
    const qty = int(lead.wh_qty);
    const label = pallet ? w.palletQty(qty) : `${fmt(qty, lang)} m²`;
    request.push(
      {
        k: w.service,
        v: kind === 'wh' ? w.whOnly : service === 'all-in-one' ? w.allInOne : w.whTr,
      },
      { k: w.rentBy, v: pallet ? w.pallet : 'm²' },
      { k: pallet ? w.pallets : w.area, v: label },
      { k: w.duration, v: w.months(str(lead.wh_months)) },
    );
    if (str(lead.wh_cargo)) request.push({ k: w.cargo, v: o(lead.wh_cargo) });
    request.push(
      { k: w.services, v: o(lead.wh_services) },
      { k: w.warehouse, v: wh?.name || w.weAdvise },
    );
    lines.push({
      vi: pallet ? 'Lưu kho theo pallet' : 'Lưu kho',
      label: `${w.storage}${wh?.name ? `, ${wh.name}` : ''}`,
      unit: pallet ? w.unitPallet : w.unitM2,
      qty,
      qtyLabel: label,
      monthly: true,
      price: wh?.rate ?? null,
    });
  }

  if (kind !== 'wh') {
    if (kind === 'tr') request.push({ k: w.service, v: w.trOnly });
    for (const s of list(lead.tr)) {
      if (s === 'FCL') {
        const n = int(lead.fcl_qty);
        const route = w.route(o(lead.fcl_from), o(lead.fcl_to));
        const sizes = str(lead.fcl_size) === 'Both' ? ['20ft', '40ft'] : [str(lead.fcl_size)];
        request.push({
          k: w.reqKey.FCL,
          v: `${o(lead.fcl_size)}, ${route}${n ? `, ${w.aMonth(n, 'container')}` : ''}`,
        });
        for (const size of sizes)
          lines.push({
            vi: `FCL ${size}`,
            label: w.fcl(w.opt(size), route),
            unit: w.unitContainer,
            qty: n || 1,
            qtyLabel: n ? w.monthly(w.containers(n)) : w.containers(1),
            monthly: n > 0,
            price: null,
          });
      }
      if (s === 'LCL') {
        const n = int(lead.lcl_qty);
        const route = w.route(o(lead.lcl_from), o(lead.lcl_to));
        request.push({
          k: w.reqKey.LCL,
          v: `${route}, ${w.perShipment(str(lead.lcl_vol))}${n ? `, ${w.aMonth(n, 'shipment')}` : ''}`,
        });
        lines.push({
          vi: 'LCL',
          label: w.lcl(route, str(lead.lcl_vol)),
          unit: w.unitShipment,
          qty: n || 1,
          qtyLabel: n ? w.monthly(w.shipments(n)) : w.shipments(1),
          monthly: n > 0,
          price: null,
        });
      }
      if (s === 'FTL') {
        const n = int(lead.ftl_trips);
        request.push({
          k: w.reqKey.FTL,
          v: `${o(lead.ftl_truck)}, ${w.to(o(lead.ftl_to))}${n ? `, ${w.tripsAMonth(n)}` : ''}`,
        });
        lines.push({
          vi: `Xe ${str(lead.ftl_truck)} đi ${str(lead.ftl_to)}`,
          label: w.ftl(o(lead.ftl_truck), o(lead.ftl_to)),
          unit: w.unitTrip,
          qty: n || 1,
          qtyLabel: n ? w.monthly(w.trips(n)) : w.trips(1),
          monthly: n > 0,
          price: null,
        });
      }
      if (s === 'LTL') {
        request.push({ k: w.reqKey.LTL, v: `${o(lead.ltl_route)}, ${str(lead.ltl_load)}` });
        lines.push({
          vi: `LTL ${str(lead.ltl_route)}`,
          label: w.ltl(o(lead.ltl_route)),
          unit: w.unitShipment,
          qty: 1,
          qtyLabel: w.shipments(1),
          monthly: false,
          price: null,
        });
      }
    }
    if (str(lead.tr_date)) request.push({ k: w.firstPickup, v: w.date(str(lead.tr_date)) });
    const cargo = [...list(lead.cargo), ...list(lead.special)].map(w.opt).join(', ');
    if (cargo) request.push({ k: w.trCargo, v: cargo });
  }
  const extras = aioNeeds(lead, lang);
  if (extras.length) request.push({ k: w.alsoNeeded, v: extras.join('; ') });

  return {
    ref: str(lead.ref),
    name: str(lead.name),
    kind,
    lang,
    request,
    lines,
    handlingIncluded: kind === 'tr' || /handling|fulfillment/i.test(services),
  };
}

const TEXT = {
  en: {
    wh: {
      subject: 'warehouse quote',
      intro:
        'Thanks for your request. Here is your warehouse quote, based on the details you sent.',
      next: [
        'Reply to this email to book a visit or hold the space.',
        'We sign one contract and you move in on your chosen date.',
      ],
    },
    tr: {
      subject: 'transport quote',
      intro:
        'Thanks for your request. Here is your transport quote, based on the details you sent.',
      next: [
        'Reply to this email to confirm the pickup date.',
        'Your contact books the vehicle and confirms the pickup time.',
      ],
    },
    both: {
      subject: 'warehouse and transport quote',
      intro:
        'Thanks for your request. Here is one quote for storage and transport, on one contract and one invoice.',
      next: [
        'Reply to this email to book a visit or hold the space.',
        'Confirm your first pickup date and we book the trucks.',
        'One contact handles both, from inbound to delivery.',
      ],
    },
    subject: (what: string, ref: string) => `Your WingX Logistics ${what}, ${ref}`,
    hi: (name: string) => `Hi ${name},`,
    request: 'Your request',
    quote: 'Your quote',
    nextSteps: 'Next steps',
    monthlyTotal: 'Monthly total',
    total: 'Total',
    oneOff: 'One-off charges',
    vat: 'Prices exclude VAT, charged at the current rate.',
    valid: 'Quote valid for 14 days.',
    handling: 'Handling is quoted separately.',
    team: 'The WingX Logistics team',
  },
  vi: {
    wh: {
      subject: 'kho',
      intro:
        'Cảm ơn anh/chị đã gửi yêu cầu. WingX Logistics gửi anh/chị báo giá kho theo thông tin anh/chị cung cấp.',
      next: [
        'Trả lời email này để hẹn xem kho hoặc giữ chỗ.',
        'Hai bên ký một hợp đồng, anh/chị chuyển hàng vào kho đúng ngày đã chọn.',
      ],
    },
    tr: {
      subject: 'vận tải',
      intro:
        'Cảm ơn anh/chị đã gửi yêu cầu. WingX Logistics gửi anh/chị báo giá vận tải theo thông tin anh/chị cung cấp.',
      next: [
        'Trả lời email này để xác nhận ngày lấy hàng.',
        'Người phụ trách của WingX đặt xe và báo lại giờ lấy hàng.',
      ],
    },
    both: {
      subject: 'kho và vận tải',
      intro:
        'Cảm ơn anh/chị đã gửi yêu cầu. Đây là báo giá chung cho lưu kho và vận tải, trên một hợp đồng và một hóa đơn.',
      next: [
        'Trả lời email này để hẹn xem kho hoặc giữ chỗ.',
        'Xác nhận ngày lấy hàng đầu tiên, WingX sẽ đặt xe.',
        'Một người phụ trách lo cả hai việc, từ nhập kho đến giao hàng.',
      ],
    },
    subject: (what: string, ref: string) => `Báo giá ${what} từ WingX Logistics, ${ref}`,
    hi: (name: string) => `Chào anh/chị ${name},`,
    request: 'Yêu cầu của anh/chị',
    quote: 'Báo giá',
    nextSteps: 'Bước tiếp theo',
    monthlyTotal: 'Tổng mỗi tháng',
    total: 'Tổng',
    oneOff: 'Phí một lần',
    vat: 'Giá chưa gồm VAT (Value Added Tax, thuế giá trị gia tăng), tính theo thuế suất hiện hành.',
    valid: 'Báo giá có hiệu lực 14 ngày.',
    handling: 'Phí bốc xếp báo riêng.',
    team: 'Đội ngũ WingX Logistics',
  },
} as const;

export interface QuoteEmail {
  subject: string;
  text: string;
  html: string;
}

/** Giá theo thứ tự dòng; null nếu chưa điền. Trả về null khi còn dòng chưa có giá. */
export function buildEmail(
  q: Quote,
  prices: (number | null)[],
  s: SiteSettings | null | undefined,
): QuoteEmail | null {
  if (q.lines.length === 0 || q.lines.some((_, i) => !(prices[i]! > 0))) return null;
  const L = TEXT[q.lang];
  const t = L[q.kind];
  const n = (x: number) => fmt(x, q.lang);
  const rows = q.lines.map((l, i) => ({
    label: l.label,
    detail: `${n(prices[i]!)} ${l.unit} × ${l.qtyLabel}`,
    amount: prices[i]! * l.qty,
    monthly: l.monthly,
  }));
  const totals: { k: string; v: string }[] = [];
  for (const [monthly, k] of [
    [true, L.monthlyTotal],
    [false, q.kind === 'tr' && rows.every((r) => !r.monthly) ? L.total : L.oneOff],
  ] as const) {
    const rs = rows.filter((r) => r.monthly === monthly);
    if (rs.length) totals.push({ k, v: `${n(rs.reduce((a, r) => a + r.amount, 0))} VND` });
  }
  const terms = [L.vat, L.valid, q.handlingIncluded ? '' : L.handling].filter(Boolean).join(' ');
  const contact = ['info@wingx-logistics.vn', s?.hotline].filter(Boolean).join(' · ');
  const company = [s?.legalName, s?.address?.replace(/\s*\n\s*/g, ', ')]
    .filter(Boolean)
    .join(' · ');
  const subject = L.subject(t.subject, q.ref);

  const text = [
    L.hi(q.name),
    '',
    t.intro,
    '',
    L.request.toUpperCase(),
    ...q.request.map((r) => `${r.k}: ${r.v}`),
    '',
    L.quote.toUpperCase(),
    ...rows.map((r) => `${r.label}: ${r.detail} = ${n(r.amount)} VND`),
    ...totals.map((x) => `${x.k}: ${x.v}`),
    terms,
    '',
    L.nextSteps.toUpperCase(),
    ...t.next.map((n, i) => `0${i + 1} ${n}`),
    '',
    L.team,
    contact,
    ...(company ? [company] : []),
  ].join('\n');

  const e = escapeHtml;
  const mono = "font-family:'JetBrains Mono',Consolas,monospace";
  const head = (h: string) =>
    `<p style="margin:20px 0 6px;font-size:12px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:#4A5170">${h}</p>`;
  const kv = (k: string, v: string) =>
    `<tr><td style="padding:6px 0;border-bottom:1px solid #F3F3F5;color:#4A5170">${e(k)}</td><td style="padding:6px 0;border-bottom:1px solid #F3F3F5;text-align:right;font-weight:500">${e(v)}</td></tr>`;
  const html = `<!doctype html><html lang="${q.lang}"><body style="margin:0;background:#F4F3EF">
<div style="max-width:600px;margin:0 auto;background:#fff;padding:24px;font-family:'Be Vietnam Pro',Arial,sans-serif;font-size:14px;line-height:1.6;color:#0E1430">
<table role="presentation" width="100%" style="border-bottom:2px solid #F24405;padding-bottom:14px"><tr><td style="font-weight:700;font-size:18px">WingX Logistics</td><td style="text-align:right;${mono};font-size:12px;color:#4A5170">${e(q.ref)}</td></tr></table>
<p>${e(L.hi(q.name))}</p>
<p>${e(t.intro)}</p>
${head(L.request)}<table role="presentation" width="100%" style="border-collapse:collapse">${q.request.map((r) => kv(r.k, r.v)).join('')}</table>
${head(L.quote)}<table role="presentation" width="100%" style="border-collapse:collapse;background:#F4F3EF;border-radius:8px">
${rows.map((r) => `<tr><td style="padding:10px 14px;border-bottom:1px solid #CFD0D6"><span style="display:block;font-weight:500">${e(r.label)}</span><span style="display:block;${mono};font-size:12px;color:#4A5170">${e(r.detail)}</span></td><td style="padding:10px 14px;border-bottom:1px solid #CFD0D6;text-align:right;white-space:nowrap;${mono};font-size:13px">${n(r.amount)} VND</td></tr>`).join('')}
${totals.map((x) => `<tr><td style="padding:10px 14px;font-weight:600">${e(x.k)}</td><td style="padding:10px 14px;text-align:right;white-space:nowrap;${mono};font-size:14px;color:#C43A0E">${e(x.v)}</td></tr>`).join('')}
</table>
<p style="font-size:13px;color:#4A5170">${e(terms)}</p>
${head(L.nextSteps)}${t.next.map((n, i) => `<p style="margin:4px 0"><span style="${mono};font-size:12px;color:#C43A0E">0${i + 1}</span>&nbsp; ${e(n)}</p>`).join('')}
<p style="border-top:1px solid #CFD0D6;padding-top:14px;margin-top:20px"><b style="font-weight:600">${e(L.team)}</b><br><span style="color:#4A5170">${e(contact)}</span></p>
${company ? `<p style="font-size:12px;color:#565B6E">${e(company)}</p>` : ''}
</div></body></html>`;

  return { subject, text, html };
}

export function escapeHtml(s: string): string {
  return s.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!,
  );
}
