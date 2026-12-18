/**
 * Xử lý một lead từ api/lead.php thành một dòng của sheet "Leads".
 * Không gọi dịch vụ Google ở đây để test được bằng Vitest.
 */
import { estimateWarehouse, type WarehousePriceTable } from '@wingx/pricing';

export type Lead = Record<string, string | string[] | undefined>;

export interface WarehouseInfo {
  slug: string;
  code: string;
  name: string;
  dangerousGoods: boolean;
}

export interface SiteSettings {
  hotline?: string | null;
  legalName?: string | null;
  address?: string | null;
}

export interface SanityData {
  priceTable: WarehousePriceTable | null;
  warehouses: WarehouseInfo[];
  settings?: SiteSettings | null;
}

export const STATUS = {
  draft: 'Có nháp',
  review: 'Cần xem lại',
  transport: 'Chờ báo giá',
} as const;

export const HEADERS = [
  'Mã',
  'Nhận lúc',
  'Môi trường',
  'Dịch vụ',
  'Trạng thái',
  'Lý do',
  'Công ty',
  'Họ tên',
  'Bộ phận',
  'Điện thoại',
  'Email',
  'Liên hệ qua',
  'Kho',
  'Vận tải',
  'Hàng hóa',
  'Ghi chú',
  'Ước tính (VND/tháng, chưa VAT)',
  'Tiêu đề email nháp',
  'Email nháp',
  'Dữ liệu gốc',
] as const;

const DANGEROUS = 'Chemicals or dangerous goods (MSDS needed)';
const fmt = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const str = (v: Lead[string]) => (Array.isArray(v) ? v.join(', ') : (v ?? '')).trim();
const list = (v: Lead[string]) => (Array.isArray(v) ? v : v ? [v] : []);

/** Chặn công thức: ô bắt đầu bằng = + - @ sẽ được Sheets chạy như công thức. */
export function safeCell(value: string): string {
  return /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
}

interface WarehouseResult {
  status: (typeof STATUS)[keyof typeof STATUS];
  reason: string;
  monthly?: number;
  rate?: number;
}

function warehousePart(lead: Lead, data: SanityData): WarehouseResult {
  const cargo = [str(lead.wh_cargo), ...list(lead.special)];
  if (cargo.includes(DANGEROUS))
    return { status: STATUS.review, reason: 'Hàng nguy hiểm, cần MSDS' };
  if (str(lead.wh_unit) === 'pallet') return { status: STATUS.review, reason: 'Thuê theo pallet' };
  if (!data.priceTable) return { status: STATUS.review, reason: 'Chưa có bảng giá trên Sanity' };
  const wh = data.warehouses.find((w) => w.slug === str(lead.wh_warehouse));
  const area = Number(str(lead.wh_qty));
  const months = Number(str(lead.wh_months));
  const result = estimateWarehouse(data.priceTable, {
    area,
    months,
    dangerousGoods: wh?.dangerousGoods ?? false,
  });
  if (result.kind === 'estimate') {
    return {
      status: STATUS.draft,
      reason: '',
      monthly: result.monthlyTotal,
      rate: result.ratePerM2,
    };
  }
  const reasons = {
    'dangerous-goods': 'Kho hàng nguy hiểm, báo giá riêng',
    'below-min-area': 'Diện tích dưới bậc nhỏ nhất',
    'outside-tiers': 'Diện tích nằm giữa hai bậc giá',
    'invalid-input': 'Diện tích hoặc số tháng không hợp lệ',
  } as const;
  return { status: STATUS.review, reason: reasons[result.reason] };
}

/**
 * Email nháp báo giá kho, theo mẫu "Email khách sẽ nhận" trong demo (artboard Dashboard).
 * Chỉ nằm trong sheet, không gửi đi ở R5a. Thiếu hotline, địa chỉ trên Sanity thì bỏ dòng đó.
 */
export function warehouseDraft(lead: Lead, data: SanityData, r: WarehouseResult) {
  if (r.monthly === undefined || r.rate === undefined) return { subject: '', body: '' };
  const wh = data.warehouses.find((w) => w.slug === str(lead.wh_warehouse));
  const whName = wh ? `${wh.code} ${wh.name}` : '';
  const area = Number(str(lead.wh_qty));
  const months = Number(str(lead.wh_months));
  const services = str(lead.wh_services);
  const ref = str(lead.ref);
  const s = data.settings ?? {};
  const cargo = str(lead.wh_cargo);
  const subject = `Your WingX Logistics warehouse quote, ${ref}`;
  const terms = [
    'Prices exclude VAT, charged at the current rate.',
    'Quote valid for 14 days.',
    /handling|fulfillment/i.test(services) ? '' : 'Handling is quoted separately.',
  ]
    .filter(Boolean)
    .join(' ');
  const body = [
    `Hi ${str(lead.name)},`,
    '',
    'Thanks for your request. Here is your warehouse quote, based on the details you sent.',
    '',
    'YOUR REQUEST',
    'Service: Warehouse only',
    'Rent by: m²',
    `Area: ${fmt(area)} m²`,
    `Duration: ${months} months`,
    ...(cargo ? [`Cargo: ${cargo}`] : []),
    `Services: ${services}`,
    `Warehouse: ${whName || 'We advise'}`,
    '',
    'YOUR QUOTE',
    `Storage${whName ? `, ${whName}` : ''}: ${fmt(r.rate)} VND/m²/month × ${fmt(area)} m² = ${fmt(r.monthly)} VND`,
    `Monthly total: ${fmt(r.monthly)} VND`,
    terms,
    '',
    'NEXT STEPS',
    '01 Reply to this email to book a visit or hold the space.',
    '02 We sign one contract and you move in on your chosen date.',
    '',
    'The WingX Logistics team',
    ['info@wingx-logistics.vn', s.hotline].filter(Boolean).join(' · '),
    ...(s.legalName || s.address
      ? [[s.legalName, s.address?.replace(/\s*\n\s*/g, ', ')].filter(Boolean).join(' · ')]
      : []),
  ].join('\n');
  return { subject, body };
}

function transportSummary(lead: Lead): string {
  const parts: string[] = [];
  for (const s of list(lead.tr)) {
    if (s === 'FCL')
      parts.push(
        `FCL ${str(lead.fcl_from)} → ${str(lead.fcl_to)}, ${str(lead.fcl_size)}, ${str(lead.fcl_qty) || '?'}/tháng`,
      );
    if (s === 'LCL')
      parts.push(
        `LCL ${str(lead.lcl_from)} → ${str(lead.lcl_to)}, ${str(lead.lcl_vol)}, ${str(lead.lcl_qty) || '?'}/tháng`,
      );
    if (s === 'FTL')
      parts.push(
        `FTL → ${str(lead.ftl_to)}, ${str(lead.ftl_truck)}, ${str(lead.ftl_trips) || '?'} chuyến/tháng`,
      );
    if (s === 'LTL') parts.push(`LTL ${str(lead.ltl_route)}, ${str(lead.ltl_load)}`);
  }
  const when = [str(lead.tr_date), str(lead.tr_start), str(lead.tr_volume)]
    .filter(Boolean)
    .join(', ');
  return [...parts, when].filter(Boolean).join('\n');
}

/** Một dòng cho sheet Leads, theo đúng thứ tự HEADERS. */
export function leadRow(lead: Lead, data: SanityData): string[] {
  const service = str(lead.service);
  const hasWh = service === 'warehouse' || service === 'all-in-one';
  const hasTr = service === 'transport' || service === 'all-in-one';
  const wh = hasWh ? warehousePart(lead, data) : undefined;
  const status = hasTr ? STATUS.transport : (wh?.status ?? STATUS.review);
  const draft =
    service === 'warehouse' && wh ? warehouseDraft(lead, data, wh) : { subject: '', body: '' };
  const whSummary = hasWh
    ? [
        `${str(lead.wh_qty)} ${str(lead.wh_unit) === 'pallet' ? 'pallet' : 'm²'}, ${str(lead.wh_months)} tháng`,
        str(lead.wh_services),
        str(lead.wh_warehouse) || 'Chưa chọn kho',
        str(lead.wh_movein),
      ]
        .filter(Boolean)
        .join(', ')
    : '';
  const cargo = [str(lead.wh_cargo), str(lead.cargo), str(lead.cargo_other), str(lead.special)]
    .filter(Boolean)
    .join('; ');
  const notes = [str(lead.wh_notes), str(lead.need)].filter(Boolean).join('\n');
  const row = [
    str(lead.ref),
    str(lead.created_at),
    str(lead.env),
    service,
    status,
    wh?.reason ?? '',
    str(lead.company),
    str(lead.name),
    str(lead.department),
    str(lead.phone),
    str(lead.email),
    str(lead.channel),
    whSummary,
    hasTr ? transportSummary(lead) : '',
    cargo,
    notes,
    wh?.monthly !== undefined ? fmt(wh.monthly) : '',
    draft.subject,
    draft.body,
    JSON.stringify(lead),
  ];
  return row.map(safeCell);
}
