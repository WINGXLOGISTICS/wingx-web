// Link tới form báo giá có sẵn lựa chọn của khách (SPEC R8 Đợt 2, mục 1).
// Chỉ chứa lựa chọn dịch vụ, không có thông tin cá nhân. Test: quote-link.test.ts.
import { isValidArea, isValidMonths, MAX_AREA, MAX_MONTHS } from '@wingx/pricing';
import { quoteOptions } from '@wingx/quote';
import { LOCALES, type Locale } from './i18n/locales';
import { localizedPath } from './i18n/routes';

type Service = (typeof quoteOptions.service)[number];

export interface QuoteLinkInput {
  service?: Service | undefined;
  /** Slug kho. */
  warehouse?: string | undefined;
  area?: number | undefined;
  months?: number | undefined;
  /** Mã dịch vụ vận tải (FCL, LCL, FTL, LTL). Mã khác (dịch vụ "soon") bị bỏ. */
  tr?: string | undefined;
}

const isService = (v: string | null): v is Service =>
  (quoteOptions.service as readonly string[]).includes(v ?? '');
const isTr = (v: string) => (quoteOptions.tr as readonly string[]).includes(v);
/** Cùng luật với form (packages/quote): số nguyên, diện tích 1..1,000,000, tháng 1..120. */
const okArea = (n: number) => isValidArea(n) && n <= MAX_AREA;
const okMonths = (n: number) => isValidMonths(n) && n <= MAX_MONTHS;

export function quoteHref(input: QuoteLinkInput = {}, l: Locale = 'en'): string {
  const base = localizedPath('quote', l);
  const q = new URLSearchParams();
  if (input.service) q.set('service', input.service);
  if (input.warehouse) q.set('warehouse', input.warehouse);
  if (input.area !== undefined && okArea(input.area)) {
    q.set('unit', 'm2');
    q.set('qty', String(input.area));
  }
  if (input.months !== undefined && okMonths(input.months)) q.set('months', String(input.months));
  if (input.tr && isTr(input.tr)) q.set('tr', input.tr);
  const s = q.toString();
  return s ? `${base}?${s}` : base;
}

export interface QuotePrefill {
  service?: Service;
  warehouse?: string;
  unit?: 'm2';
  qty?: string;
  months?: string;
  tr: string[];
}

/** Đọc link, giữ giá trị hợp lệ, bỏ qua phần còn lại. */
export function readQuoteLink(search: string, warehouseSlugs: readonly string[]): QuotePrefill {
  const q = new URLSearchParams(search);
  const out: QuotePrefill = { tr: [] };
  const service = q.get('service');
  if (isService(service)) out.service = service;
  const wh = q.get('warehouse');
  if (wh && warehouseSlugs.includes(wh)) out.warehouse = wh;
  if (q.get('unit') === 'm2') out.unit = 'm2';
  const qty = q.get('qty') ?? '';
  if (/^\d+$/.test(qty) && okArea(Number(qty))) out.qty = qty;
  const months = q.get('months') ?? '';
  if (/^\d+$/.test(months) && okMonths(Number(months))) out.months = months;
  out.tr = q.getAll('tr').filter(isTr);
  // Thứ tự khóa cố định cho dễ so sánh trong test.
  return Object.fromEntries(
    Object.entries(out).filter(([k, v]) => k === 'tr' || v !== undefined),
  ) as unknown as QuotePrefill;
}

/** Địa chỉ (pathname) là trang báo giá của một ngôn ngữ nào đó (popup báo giá, SPEC R18 mục 8). */
export const isQuotePath = (pathname: string): boolean =>
  LOCALES.some((l) => localizedPath('quote', l) === pathname);
