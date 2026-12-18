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

export interface SanityData {
  priceTable: WarehousePriceTable | null;
  warehouses: WarehouseInfo[];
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
 * Email nháp báo giá kho. MẪU TẠM: chờ Nhi gửi mẫu chính thức (SPEC R5, "Cần Nhi cung cấp").
 * Chỉ nằm trong sheet, không gửi đi ở R5a.
 */
export function warehouseDraft(lead: Lead, data: SanityData, r: WarehouseResult) {
  if (r.monthly === undefined || r.rate === undefined) return { subject: '', body: '' };
  const wh = data.warehouses.find((w) => w.slug === str(lead.wh_warehouse));
  const months = Number(str(lead.wh_months));
  const name = str(lead.name);
  const subject = `WingX Logistics: warehouse quote ${str(lead.ref)}`.trim();
  const body = [
    `Dear ${name},`,
    '',
    `Thank you for your request ${str(lead.ref)}. Here is our quote for warehouse space.`,
    '',
    `Warehouse: ${wh ? `${wh.code} ${wh.name}` : 'we will advise the best fit'}`,
    `Area: ${fmt(Number(str(lead.wh_qty)))} m²`,
    `Duration: ${months} months`,
    `Services: ${str(lead.wh_services)}`,
    `Rate: ${fmt(r.rate)} VND/m²/month`,
    `Monthly total: ${fmt(r.monthly)} VND, excl. VAT`,
    '',
    'You are welcome to visit the warehouse before you book. Reply to this email and we will arrange it.',
    '',
    'WingX Logistics',
    'info@wingx-logistics.vn',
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
