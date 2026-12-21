/**
 * Xử lý một lead từ api/lead.php thành một dòng của sheet "Leads".
 * Không gọi dịch vụ Google ở đây để test được bằng Vitest.
 */
import { estimateWarehouse, type WarehousePriceTable } from '@wingx/pricing';
import { needsTransport, needsWarehouse } from '@wingx/quote';
import { aioNeeds, buildEmail, quoteFromLead } from './quote';

export { aioNeeds };

export type Lead = Record<string, string | string[] | undefined>;

export interface WarehouseInfo {
  slug: string;
  code: string;
  name: string;
  /** Tên kho bản Việt (R14 g); thiếu thì dùng name. */
  nameVi?: string | null;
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
  sent: 'Đã gửi',
  rejected: 'Từ chối',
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
  'Biết WingX qua',
  'Kho',
  'Vận tải',
  'Hàng hóa',
  'Ghi chú',
  'Ước tính (VND/tháng, chưa VAT)',
  'Tiêu đề email nháp',
  'Email nháp',
  'Dữ liệu gốc',
  // SPEC R12 Đợt 1: thêm vào cuối để không lệch cột của sheet đang dùng.
  'Nguồn (UTM)',
  'Trang vào đầu tiên',
  'Đến từ',
  'Kết quả',
  // SPEC R14 mục 6: khách gửi từ trang tiếng Anh hay tiếng Việt.
  'Ngôn ngữ',
] as const;

/** Lựa chọn của cột "Kết quả" (Nhi hoặc sale điền khi lead có tiến triển). SPEC R12 Đợt 1. */
export const OUTCOMES = ['Đang trao đổi', 'Đã ký', 'Không chốt'] as const;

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
    'above-max-area': 'Diện tích lớn hơn mức máy tính giá nhận',
    'invalid-area': 'Diện tích không hợp lệ',
    'invalid-months': 'Số tháng không hợp lệ',
  } as const;
  return { status: STATUS.review, reason: reasons[result.reason] };
}

/**
 * Email nháp báo giá kho (chỉ nằm trong sheet). Cùng mẫu với email dashboard gửi: xem quote.ts.
 */
export function warehouseDraft(lead: Lead, data: SanityData, r: WarehouseResult) {
  if (r.monthly === undefined || r.rate === undefined) return { subject: '', body: '' };
  const wh = data.warehouses.find((w) => w.slug === str(lead.wh_warehouse));
  const whName = wh && (str(lead.lang) === 'vi' ? wh.nameVi || wh.name : wh.name);
  const q = quoteFromLead(lead, { name: wh ? `${wh.code} ${whName}` : '', rate: r.rate });
  const email = buildEmail(q, [r.rate], data.settings);
  return email ? { subject: email.subject, body: email.text } : { subject: '', body: '' };
}

/** Dòng kho cho dashboard: tên kho, giá điền sẵn (nếu tính được) và lời gợi ý. */
export function warehouseQuoteInput(lead: Lead, data: SanityData) {
  const wh = data.warehouses.find((w) => w.slug === str(lead.wh_warehouse));
  const r = warehousePart(lead, data);
  return {
    name: wh ? `${wh.code} ${wh.name}` : '',
    rate: r.rate ?? null,
    hint: r.rate !== undefined ? 'Tự tính theo bảng giá m² trên Sanity.' : r.reason,
  };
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
  const extras = aioNeeds(lead, 'vi');
  const also = extras.length ? `Cần thêm: ${extras.join('; ')}` : '';
  return [...parts, when, also].filter(Boolean).join('\n');
}

/** "source / medium / campaign", phần thiếu ghi "-"; không có UTM thì trống. */
export function utmLabel(lead: Lead): string {
  const parts = [str(lead.utm_source), str(lead.utm_medium), str(lead.utm_campaign)];
  return parts.some(Boolean) ? parts.map((p) => p || '-').join(' / ') : '';
}

/** Một dòng cho sheet Leads, theo đúng thứ tự HEADERS. */
export function leadRow(lead: Lead, data: SanityData): string[] {
  const service = str(lead.service);
  const hasWh = needsWarehouse(service);
  const hasTr = needsTransport(service);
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
    str(lead.found_via),
    whSummary,
    hasTr ? transportSummary(lead) : '',
    cargo,
    notes,
    wh?.monthly !== undefined ? fmt(wh.monthly) : '',
    draft.subject,
    draft.body,
    JSON.stringify(lead),
    utmLabel(lead),
    str(lead.landing_page),
    str(lead.referrer_host),
    '',
    str(lead.lang) === 'vi' ? 'Tiếng Việt' : 'Tiếng Anh',
  ];
  return row.map(safeCell);
}

/**
 * Ước tính VND/tháng của một dòng (cột "Ước tính"), dạng "36,000,000"; rỗng nếu không tính được.
 * doPost trả về cho api/lead.php để thư báo lead mới gửi info@ có dòng ước tính.
 */
export function rowEstimate(row: string[]): string {
  return row[HEADERS.indexOf('Ước tính (VND/tháng, chưa VAT)')] ?? '';
}

/**
 * Xếp dòng theo tiêu đề đang có trong sheet, theo tên cột chứ không theo vị trí.
 * Sheet cũ thiếu cột mới (ví dụ "Biết WingX qua", SPEC R10) thì thêm cột đó vào cuối,
 * để không đè lên cột của dashboard. Sheet trống thì tiêu đề là HEADERS.
 */
export function alignRow(head: string[], row: string[]): { head: string[]; values: string[] } {
  const cols = head.length === 0 ? [...HEADERS] : [...head];
  for (const h of HEADERS) if (!cols.includes(h)) cols.push(h);
  const values = cols.map((h) => {
    const i = (HEADERS as readonly string[]).indexOf(h);
    return i >= 0 ? (row[i] ?? '') : '';
  });
  return { head: cols, values };
}
