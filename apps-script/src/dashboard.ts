/**
 * Logic của dashboard duyệt báo giá (SPEC R5b), không gọi dịch vụ Google để test được bằng Vitest.
 * Đọc sheet Leads theo tên cột, nên thêm cột mới không làm lệch dữ liệu cũ.
 */
import {
  STATUS,
  aioNeeds,
  utmLabel,
  warehouseQuoteInput,
  type Lead,
  type SanityData,
} from './lead';
import { quoteFromLead, type Quote } from './quote';

/** Cột dashboard ghi thêm vào sheet Leads (thêm vào cuối nếu chưa có). */
export const DASH_HEADERS = ['Giá sales điền', 'Người xử lý', 'Xử lý lúc'] as const;

/** Giờ làm việc dùng để tính "Hạn trả lời" (chỉ hiện nội bộ): thứ 2 đến thứ 6, 8:00 đến 17:00 giờ VN. */
export const WORK = { days: [1, 2, 3, 4, 5], start: 8, end: 17, replyHours: 2 } as const;

export function isAllowed(email: string, salesEmails: string | null): boolean {
  const e = email.trim().toLowerCase();
  if (!e || !salesEmails) return false;
  return salesEmails
    .split(/[\s,;]+/)
    .map((x) => x.trim().toLowerCase())
    .includes(e);
}

/** Cộng `hours` giờ làm việc vào thời điểm `from` (tính theo giờ VN, UTC+7, không có giờ mùa hè). */
export function addWorkHours(from: Date, hours: number): Date {
  const VN = 7 * 3600e3;
  let t = new Date(from.getTime() + VN); // đọc bằng getUTC* = giờ VN
  let left = hours * 3600e3;
  for (let guard = 0; guard < 60 && left > 0; guard++) {
    const day = t.getUTCDay();
    const dayStart = Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate(), WORK.start);
    const dayEnd = Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate(), WORK.end);
    const next = new Date(
      Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate() + 1, WORK.start),
    );
    if (!(WORK.days as readonly number[]).includes(day) || t.getTime() >= dayEnd) {
      t = next;
      continue;
    }
    const begin = Math.max(t.getTime(), dayStart);
    const use = Math.min(left, dayEnd - begin);
    left -= use;
    t = left > 0 ? next : new Date(begin + use);
  }
  return new Date(t.getTime() - VN);
}

const VI: Record<string, string> = {
  warehouse: 'Chỉ kho',
  transport: 'Chỉ vận tải',
  'warehouse-transport': 'Kho + vận tải',
  'all-in-one': 'Trọn gói',
  m2: 'm²',
  pallet: 'Pallet',
  'General cargo': 'Hàng thường',
  'Dry food': 'Thực phẩm khô',
  'Chemicals or dangerous goods (MSDS needed)': 'Hàng nguy hiểm (cần MSDS)',
  'Other, describe below': 'Khác',
  'Storage only': 'Chỉ lưu kho',
  'Storage + handling': 'Lưu kho và bốc xếp',
  Fulfillment: 'Fulfillment',
};
const vi = (v: string) => VI[v] ?? v;
const str = (v: Lead[string]) => (Array.isArray(v) ? v.join(', ') : (v ?? '')).trim();

/** "Khách điền", tiếng Việt, chỉ các ô khách đã điền. */
export function customerFields(lead: Lead): { k: string; v: string }[] {
  const rows: [string, string][] = [
    ['Dịch vụ', vi(str(lead.service))],
    ['Thuê theo', vi(str(lead.wh_unit))],
    [
      str(lead.wh_unit) === 'pallet' ? 'Số pallet' : 'Diện tích',
      str(lead.wh_qty) && `${str(lead.wh_qty)} ${str(lead.wh_unit) === 'pallet' ? 'pallet' : 'm²'}`,
    ],
    ['Thời hạn', str(lead.wh_months) && `${str(lead.wh_months)} tháng`],
    ['Loại hàng (kho)', vi(str(lead.wh_cargo))],
    [
      'Dịch vụ kho',
      (Array.isArray(lead.wh_services) ? lead.wh_services : [str(lead.wh_services)])
        .filter(Boolean)
        .map(vi)
        .join(', '),
    ],
    ['Kho', str(lead.wh_warehouse) || (str(lead.wh_qty) ? 'Nhờ tư vấn' : '')],
    ['Ngày vào kho', str(lead.wh_movein)],
    ['Vận tải', str(lead.tr)],
    [
      'FCL',
      str(lead.fcl_size) &&
        `${str(lead.fcl_size)}, ${str(lead.fcl_from)} đi ${str(lead.fcl_to)}, ${str(lead.fcl_qty) || '?'} cont/tháng`,
    ],
    [
      'LCL',
      str(lead.lcl_vol) &&
        `${str(lead.lcl_from)} đi ${str(lead.lcl_to)}, ${str(lead.lcl_vol)} m³, ${str(lead.lcl_qty) || '?'} lô/tháng`,
    ],
    [
      'FTL',
      str(lead.ftl_truck) &&
        `${str(lead.ftl_truck)} đi ${str(lead.ftl_to)}, ${str(lead.ftl_trips) || '?'} chuyến/tháng`,
    ],
    ['LTL', str(lead.ltl_route) && `${str(lead.ltl_route)}, ${str(lead.ltl_load)}`],
    // SPEC R18 mục 9b: trọn gói cần thêm hải quan, kéo container.
    ['Cần thêm', aioNeeds(lead, 'vi').join('; ')],
    ['Ngày lấy hàng', str(lead.tr_date)],
    ['Bắt đầu', str(lead.tr_start)],
    ['Khối lượng', str(lead.tr_volume)],
    ['Loại hàng', [str(lead.cargo), str(lead.cargo_other)].filter(Boolean).join(', ')],
    ['Lưu ý', str(lead.special)],
    ['Ghi chú', [str(lead.wh_notes), str(lead.need)].filter(Boolean).join(' / ')],
    ['Liên hệ qua', str(lead.channel)],
    ['Biết WingX qua', str(lead.found_via)],
    ['Nguồn (UTM)', utmLabel(lead)],
    ['Trang vào đầu tiên', str(lead.landing_page)],
    ['Đến từ', str(lead.referrer_host)],
  ];
  return rows.filter(([, v]) => v).map(([k, v]) => ({ k, v }));
}

export interface DashLead {
  ref: string;
  status: string;
  reason: string;
  receivedAt: string;
  /** Hạn trả lời nội bộ (ISO), rỗng khi đã xử lý. */
  deadline: string;
  company: string;
  contact: string;
  email: string;
  service: string;
  summary: string;
  fields: { k: string; v: string }[];
  quote: Quote;
  /** Giá cho từng dòng của quote: giá đã lưu, nếu không có thì giá điền sẵn. */
  prices: (number | null)[];
  hints: string[];
  handledBy: string;
  handledAt: string;
  /** Môi trường gửi lead (production, staging). */
  env: string;
  /** Nguồn gộp, xem sourceOf. */
  source: string;
  /** Cột "Kết quả" trong sheet. */
  outcome: string;
}

export type Row = Record<string, string>;

export function rowsToObjects(values: string[][]): Row[] {
  const [head, ...rest] = values;
  if (!head) return [];
  return rest.map((r) => Object.fromEntries(head.map((h, i) => [h, String(r[i] ?? '')])));
}

export function dashLead(row: Row, data: SanityData): DashLead | null {
  const g = (k: string) => row[k] ?? '';
  let lead: Lead;
  try {
    lead = JSON.parse(g('Dữ liệu gốc') || '');
  } catch {
    return null;
  }
  if (!lead || typeof lead !== 'object' || !g('Mã')) return null;
  lead.ref = g('Mã');
  const service = str(lead.service);
  const wh = service === 'transport' ? null : warehouseQuoteInput(lead, data);
  const quote = quoteFromLead(lead, wh && { name: wh.name, rate: wh.rate });
  let saved: unknown = null;
  try {
    saved = JSON.parse(g('Giá sales điền') || 'null');
  } catch {
    saved = null;
  }
  const prices = quote.lines.map((l, i) => {
    const s = Array.isArray(saved) ? saved[i] : undefined;
    return typeof s === 'number' && s > 0 ? s : l.price;
  });
  const hints = quote.lines.map((l, i) =>
    i === 0 && wh ? wh.hint : l.price === null ? 'Chưa có giá tham khảo. Sales tự điền giá.' : '',
  );
  const status = g('Trạng thái') || '';
  const done = status === STATUS.sent || status === STATUS.rejected;
  const received = new Date(g('Nhận lúc'));
  const summary = quote.lines.map((l) => `${l.vi} × ${l.qtyLabel}`).join('; ');
  return {
    ref: g('Mã'),
    status,
    reason: g('Lý do') || '',
    receivedAt: g('Nhận lúc'),
    deadline:
      done || isNaN(received.getTime())
        ? ''
        : addWorkHours(received, WORK.replyHours).toISOString(),
    company: g('Công ty') || g('Họ tên'),
    contact: [g('Họ tên'), g('Điện thoại')].filter(Boolean).join(', '),
    email: g('Email'),
    service: vi(service),
    summary,
    fields: customerFields(lead).map((f) =>
      f.k === 'Kho' && wh?.name ? { k: 'Kho', v: wh.name } : f,
    ),
    quote,
    prices,
    hints,
    handledBy: g('Người xử lý') || '',
    handledAt: g('Xử lý lúc') || '',
    env: str(lead.env),
    source: sourceOf(lead),
    outcome: g('Kết quả') || '',
  };
}

/** Giá do dashboard gửi lên: đúng số dòng, số nguyên dương hoặc null. */
export function cleanPrices(input: unknown, lines: number): (number | null)[] | null {
  if (!Array.isArray(input) || input.length !== lines) return null;
  const out = input.map((p) =>
    typeof p === 'number' && Number.isInteger(p) && p > 0 && p < 1e12 ? p : null,
  );
  return input.every((p, i) => p === null || out[i] !== null) ? out : null;
}

/**
 * Nguồn gộp của lead (SPEC R12 Đợt 1): mã UTM trong link (do WingX gắn nên chắc nhất),
 * rồi câu trả lời "Biết WingX qua" của khách, rồi tên miền dẫn tới.
 */
export function sourceOf(lead: Lead): string {
  return str(lead.utm_source) || str(lead.found_via) || str(lead.referrer_host) || 'Không rõ';
}

export interface StatRow {
  k: string;
  last30: number;
  total: number;
}

/** Đếm lead theo nguồn và theo kết quả, 30 ngày qua và tất cả. Bỏ lead từ staging. */
export function sourceStats(
  leads: DashLead[],
  now: Date,
): { source: StatRow[]; outcome: StatRow[] } {
  const since = now.getTime() - 30 * 24 * 3600e3;
  const real = leads.filter((l) => l.env !== 'staging');
  const count = (key: (l: DashLead) => string) => {
    const m = new Map<string, StatRow>();
    for (const l of real) {
      const k = key(l);
      const r = m.get(k) ?? { k, last30: 0, total: 0 };
      r.total++;
      if (new Date(l.receivedAt).getTime() >= since) r.last30++;
      m.set(k, r);
    }
    return [...m.values()].sort((a, b) => b.total - a.total);
  };
  return { source: count((l) => l.source), outcome: count((l) => l.outcome || 'Chưa điền') };
}
