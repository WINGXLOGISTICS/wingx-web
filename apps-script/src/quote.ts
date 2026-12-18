/**
 * Báo giá cho 1 lead: các dòng giá và email gửi khách (bản chữ + HTML).
 * Dùng chung cho email nháp trong sheet (R5a) và dashboard (R5b). Mẫu: artboard Dashboard trong demo.
 */
import type { Lead, SiteSettings } from './lead';

export type Kind = 'wh' | 'tr' | 'both';

export interface QuoteLine {
  /** Tên dòng trên dashboard (tiếng Việt). */
  vi: string;
  /** Tên dòng trong email (tiếng Anh). */
  en: string;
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
  /** Yêu cầu của khách, tiếng Anh, hiện trong email. */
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
export const fmt = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const plural = (n: number, one: string, many: string) => `${fmt(n)} ${n === 1 ? one : many}`;

export interface WarehouseQuoteInput {
  name: string;
  rate: number | null;
}

export function quoteFromLead(lead: Lead, wh: WarehouseQuoteInput | null): Quote {
  const service = str(lead.service);
  const kind: Kind = service === 'transport' ? 'tr' : service === 'all-in-one' ? 'both' : 'wh';
  const request: Quote['request'] = [];
  const lines: QuoteLine[] = [];
  const services = str(lead.wh_services);

  if (kind !== 'tr') {
    const pallet = str(lead.wh_unit) === 'pallet';
    const qty = int(lead.wh_qty);
    const label = pallet ? plural(qty, 'pallet', 'pallets') : `${fmt(qty)} m²`;
    request.push(
      { k: 'Service', v: kind === 'wh' ? 'Warehouse only' : 'Warehouse + Transport' },
      { k: 'Rent by', v: pallet ? 'Pallet' : 'm²' },
      { k: pallet ? 'Pallets' : 'Area', v: label },
      { k: 'Duration', v: `${str(lead.wh_months)} months` },
    );
    if (str(lead.wh_cargo)) request.push({ k: 'Cargo', v: str(lead.wh_cargo) });
    request.push({ k: 'Services', v: services }, { k: 'Warehouse', v: wh?.name || 'We advise' });
    lines.push({
      vi: pallet ? 'Lưu kho theo pallet' : 'Lưu kho',
      en: `Storage${wh?.name ? `, ${wh.name}` : ''}`,
      unit: pallet ? 'VND/pallet/month' : 'VND/m²/month',
      qty,
      qtyLabel: label,
      monthly: true,
      price: wh?.rate ?? null,
    });
  }

  if (kind !== 'wh') {
    if (kind === 'tr') request.push({ k: 'Service', v: 'Transport only' });
    for (const s of list(lead.tr)) {
      if (s === 'FCL') {
        const n = int(lead.fcl_qty);
        const route = `${str(lead.fcl_from)} to ${str(lead.fcl_to)}`;
        const sizes = str(lead.fcl_size) === 'Both' ? ['20ft', '40ft'] : [str(lead.fcl_size)];
        request.push({
          k: 'FCL',
          v: `${str(lead.fcl_size)}, ${route}${n ? `, ${n} a month` : ''}`,
        });
        for (const size of sizes)
          lines.push({
            vi: `FCL ${size}`,
            en: `Full container (FCL) ${size}, ${route}`,
            unit: 'VND/container',
            qty: n || 1,
            qtyLabel: n ? `${plural(n, 'container', 'containers')} a month` : '1 container',
            monthly: n > 0,
            price: null,
          });
      }
      if (s === 'LCL') {
        const n = int(lead.lcl_qty);
        const route = `${str(lead.lcl_from)} to ${str(lead.lcl_to)}`;
        request.push({
          k: 'LCL',
          v: `${route}, ${str(lead.lcl_vol)} m³ per shipment${n ? `, ${n} a month` : ''}`,
        });
        lines.push({
          vi: 'LCL',
          en: `Shared container (LCL), ${route}, ${str(lead.lcl_vol)} m³`,
          unit: 'VND/shipment',
          qty: n || 1,
          qtyLabel: n ? `${plural(n, 'shipment', 'shipments')} a month` : '1 shipment',
          monthly: n > 0,
          price: null,
        });
      }
      if (s === 'FTL') {
        const n = int(lead.ftl_trips);
        request.push({
          k: 'FTL',
          v: `${str(lead.ftl_truck)}, to ${str(lead.ftl_to)}${n ? `, ${n} trips a month` : ''}`,
        });
        lines.push({
          vi: `Xe ${str(lead.ftl_truck)} đi ${str(lead.ftl_to)}`,
          en: `Full truckload (FTL) ${str(lead.ftl_truck)}, to ${str(lead.ftl_to)}`,
          unit: 'VND/trip',
          qty: n || 1,
          qtyLabel: n ? `${plural(n, 'trip', 'trips')} a month` : '1 trip',
          monthly: n > 0,
          price: null,
        });
      }
      if (s === 'LTL') {
        request.push({ k: 'LTL', v: `${str(lead.ltl_route)}, ${str(lead.ltl_load)}` });
        lines.push({
          vi: `LTL ${str(lead.ltl_route)}`,
          en: `Part load (LTL), ${str(lead.ltl_route)}`,
          unit: 'VND/shipment',
          qty: 1,
          qtyLabel: '1 shipment',
          monthly: false,
          price: null,
        });
      }
    }
    if (str(lead.tr_date)) request.push({ k: 'First pickup', v: str(lead.tr_date) });
    const cargo = [...list(lead.cargo), ...list(lead.special)].join(', ');
    if (cargo) request.push({ k: 'Cargo', v: cargo });
  }

  return {
    ref: str(lead.ref),
    name: str(lead.name),
    kind,
    request,
    lines,
    handlingIncluded: kind === 'tr' || /handling|fulfillment/i.test(services),
  };
}

const TEXT = {
  wh: {
    subject: 'warehouse quote',
    intro: 'Thanks for your request. Here is your warehouse quote, based on the details you sent.',
    next: [
      'Reply to this email to book a visit or hold the space.',
      'We sign one contract and you move in on your chosen date.',
    ],
  },
  tr: {
    subject: 'transport quote',
    intro: 'Thanks for your request. Here is your transport quote, based on the details you sent.',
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
  const t = TEXT[q.kind];
  const rows = q.lines.map((l, i) => ({
    label: l.en,
    detail: `${fmt(prices[i]!)} ${l.unit} × ${l.qtyLabel}`,
    amount: prices[i]! * l.qty,
    monthly: l.monthly,
  }));
  const totals: { k: string; v: string }[] = [];
  for (const [monthly, k] of [
    [true, 'Monthly total'],
    [false, q.kind === 'tr' && rows.every((r) => !r.monthly) ? 'Total' : 'One-off charges'],
  ] as const) {
    const rs = rows.filter((r) => r.monthly === monthly);
    if (rs.length) totals.push({ k, v: `${fmt(rs.reduce((a, r) => a + r.amount, 0))} VND` });
  }
  const terms = [
    'Prices exclude VAT, charged at the current rate.',
    'Quote valid for 14 days.',
    q.handlingIncluded ? '' : 'Handling is quoted separately.',
  ]
    .filter(Boolean)
    .join(' ');
  const contact = ['info@wingx-logistics.vn', s?.hotline].filter(Boolean).join(' · ');
  const company = [s?.legalName, s?.address?.replace(/\s*\n\s*/g, ', ')]
    .filter(Boolean)
    .join(' · ');
  const subject = `Your WingX Logistics ${t.subject}, ${q.ref}`;

  const text = [
    `Hi ${q.name},`,
    '',
    t.intro,
    '',
    'YOUR REQUEST',
    ...q.request.map((r) => `${r.k}: ${r.v}`),
    '',
    'YOUR QUOTE',
    ...rows.map((r) => `${r.label}: ${r.detail} = ${fmt(r.amount)} VND`),
    ...totals.map((x) => `${x.k}: ${x.v}`),
    terms,
    '',
    'NEXT STEPS',
    ...t.next.map((n, i) => `0${i + 1} ${n}`),
    '',
    'The WingX Logistics team',
    contact,
    ...(company ? [company] : []),
  ].join('\n');

  const e = escapeHtml;
  const mono = "font-family:'JetBrains Mono',Consolas,monospace";
  const head = (h: string) =>
    `<p style="margin:20px 0 6px;font-size:12px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:#4A5170">${h}</p>`;
  const kv = (k: string, v: string) =>
    `<tr><td style="padding:6px 0;border-bottom:1px solid #F3F3F5;color:#4A5170">${e(k)}</td><td style="padding:6px 0;border-bottom:1px solid #F3F3F5;text-align:right;font-weight:500">${e(v)}</td></tr>`;
  const html = `<!doctype html><html lang="en"><body style="margin:0;background:#F4F3EF">
<div style="max-width:600px;margin:0 auto;background:#fff;padding:24px;font-family:'Be Vietnam Pro',Arial,sans-serif;font-size:14px;line-height:1.6;color:#0E1430">
<table role="presentation" width="100%" style="border-bottom:2px solid #F24405;padding-bottom:14px"><tr><td style="font-weight:700;font-size:18px">WingX Logistics</td><td style="text-align:right;${mono};font-size:12px;color:#4A5170">${e(q.ref)}</td></tr></table>
<p>Hi ${e(q.name)},</p>
<p>${e(t.intro)}</p>
${head('Your request')}<table role="presentation" width="100%" style="border-collapse:collapse">${q.request.map((r) => kv(r.k, r.v)).join('')}</table>
${head('Your quote')}<table role="presentation" width="100%" style="border-collapse:collapse;background:#F4F3EF;border-radius:8px">
${rows.map((r) => `<tr><td style="padding:10px 14px;border-bottom:1px solid #CFD0D6"><span style="display:block;font-weight:500">${e(r.label)}</span><span style="display:block;${mono};font-size:12px;color:#4A5170">${e(r.detail)}</span></td><td style="padding:10px 14px;border-bottom:1px solid #CFD0D6;text-align:right;white-space:nowrap;${mono};font-size:13px">${fmt(r.amount)} VND</td></tr>`).join('')}
${totals.map((x) => `<tr><td style="padding:10px 14px;font-weight:600">${e(x.k)}</td><td style="padding:10px 14px;text-align:right;white-space:nowrap;${mono};font-size:14px;color:#C43A0E">${e(x.v)}</td></tr>`).join('')}
</table>
<p style="font-size:13px;color:#4A5170">${e(terms)}</p>
${head('Next steps')}${t.next.map((n, i) => `<p style="margin:4px 0"><span style="${mono};font-size:12px;color:#C43A0E">0${i + 1}</span>&nbsp; ${e(n)}</p>`).join('')}
<p style="border-top:1px solid #CFD0D6;padding-top:14px;margin-top:20px"><b style="font-weight:600">The WingX Logistics team</b><br><span style="color:#4A5170">${e(contact)}</span></p>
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
