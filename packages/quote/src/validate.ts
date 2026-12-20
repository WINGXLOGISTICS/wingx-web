/**
 * Kiểm tra form báo giá. Bản PHP (api/src/QuoteRules.php) làm đúng các bước này;
 * cả hai chạy chung bộ ca packages/quote/cases.json.
 */
import options from '../options.json' with { type: 'json' };

export type QuoteInput = Record<string, string | string[] | undefined>;

/** Thứ tự ô trong danh sách lỗi (cũng là thứ tự trên form). */
export const FIELD_ORDER = [
  'service',
  'cargo',
  'special',
  'wh_unit',
  'wh_qty',
  'wh_months',
  'wh_cargo',
  'wh_services',
  'wh_movein',
  'wh_warehouse',
  'wh_notes',
  'tr',
  'fcl_route',
  'fcl_size',
  'fcl_qty',
  'lcl_route',
  'lcl_vol',
  'lcl_qty',
  'ftl_to',
  'ftl_truck',
  'ftl_trips',
  'ltl_route',
  'ltl_load',
  'tr_date',
  'tr_start',
  'tr_volume',
  'need',
  'aio_customs',
  'aio_haulage',
  'aio_port',
  'name',
  'department',
  'company',
  'phone',
  'email',
  'channel',
  'consent',
] as const;
export type QuoteField = (typeof FIELD_ORDER)[number];

const MAX_TEXT = 1500;
const str = (v: QuoteInput[string]) => (typeof v === 'string' ? v.trim() : '');
const list = (v: QuoteInput[string]) =>
  Array.isArray(v) ? v : typeof v === 'string' && v ? [v] : [];
const oneOf = (v: string, allowed: readonly string[]) => allowed.includes(v);
const posInt = (v: string, max: number) => /^\d+$/.test(v) && Number(v) >= 1 && Number(v) <= max;
const optInt = (v: string) => v === '' || posInt(v, 100000);
const optDate = (v: string) => v === '' || /^\d{4}-\d{2}-\d{2}$/.test(v);

export const isVnMobile = (v: string) =>
  /^(0|\+?84)(3|5|7|8|9)\d{8}$/.test(v.replace(/[\s.\-()]/g, ''));
export const isEmail = (v: string) => v.length <= 200 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

/** Dịch vụ có phần kho / phần vận tải: danh sách trong options.json, chung với PHP và Apps Script. */
export const needsWarehouse = (service: string) => oneOf(service, options.service_warehouse);
export const needsTransport = (service: string) => oneOf(service, options.service_transport);
/** Dịch vụ hỏi thêm hải quan, kéo container từ cảng (SPEC R18 mục 9b): danh sách service_aio. */
export const needsAio = (service: string) => oneOf(service, options.service_aio);
/** Ô tick: không gửi (client cũ) hoặc rỗng là không cần, "yes" là cần. */
const flag = (v: string) => v === '' || v === 'yes';

/** Trả về các ô sai theo FIELD_ORDER; rỗng là hợp lệ. */
export function validateQuote(input: QuoteInput): QuoteField[] {
  const bad = new Set<QuoteField>();
  const s = (k: string) => str(input[k]);
  const service = s('service');

  if (!oneOf(service, options.service)) bad.add('service');

  if (needsWarehouse(service)) {
    if (!oneOf(s('wh_unit'), options.wh_unit)) bad.add('wh_unit');
    if (!posInt(s('wh_qty'), 1_000_000)) bad.add('wh_qty');
    if (!posInt(s('wh_months'), 120)) bad.add('wh_months');
    if (service === 'warehouse' && !oneOf(s('wh_cargo'), options.wh_cargo)) bad.add('wh_cargo');
    if (!oneOf(s('wh_services'), options.wh_services)) bad.add('wh_services');
    if (!optDate(s('wh_movein'))) bad.add('wh_movein');
    if (!/^([a-z0-9-]{1,60})?$/.test(s('wh_warehouse'))) bad.add('wh_warehouse');
    if (s('wh_notes').length > MAX_TEXT) bad.add('wh_notes');
  }

  if (needsTransport(service)) {
    const tr = list(input.tr);
    if (tr.length === 0 || !tr.every((t) => oneOf(t, options.tr))) bad.add('tr');
    const route = (from: string, to: string) =>
      oneOf(from, options.city) && oneOf(to, options.city) && from !== to;
    if (tr.includes('FCL')) {
      if (!route(s('fcl_from'), s('fcl_to'))) bad.add('fcl_route');
      if (!oneOf(s('fcl_size'), options.fcl_size)) bad.add('fcl_size');
      if (!optInt(s('fcl_qty'))) bad.add('fcl_qty');
    }
    if (tr.includes('LCL')) {
      if (!route(s('lcl_from'), s('lcl_to'))) bad.add('lcl_route');
      if (s('lcl_vol').length < 1 || s('lcl_vol').length > 100) bad.add('lcl_vol');
      if (!optInt(s('lcl_qty'))) bad.add('lcl_qty');
    }
    if (tr.includes('FTL')) {
      if (!oneOf(s('ftl_to'), options.ftl_to)) bad.add('ftl_to');
      if (!oneOf(s('ftl_truck'), options.ftl_truck)) bad.add('ftl_truck');
      if (!optInt(s('ftl_trips'))) bad.add('ftl_trips');
    }
    if (tr.includes('LTL')) {
      if (!oneOf(s('ltl_route'), options.ltl_route)) bad.add('ltl_route');
      if (s('ltl_load').length < 2 || s('ltl_load').length > 100) bad.add('ltl_load');
    }
    if (!optDate(s('tr_date'))) bad.add('tr_date');
    if (!oneOf(s('tr_start'), options.tr_start)) bad.add('tr_start');
    if (!oneOf(s('tr_volume'), options.tr_volume)) bad.add('tr_volume');

    const cargo = list(input.cargo);
    if (
      cargo.length === 0 ||
      !cargo.every((c) => oneOf(c, options.cargo)) ||
      (cargo.includes('Other') && s('cargo_other').length < 2)
    ) {
      bad.add('cargo');
    }
    if (!list(input.special).every((c) => oneOf(c, options.special))) bad.add('special');
    if (s('need').length < 10 || s('need').length > MAX_TEXT) bad.add('need');
  }

  if (needsAio(service)) {
    if (!flag(s('aio_customs'))) bad.add('aio_customs');
    if (!flag(s('aio_haulage'))) bad.add('aio_haulage');
    if (s('aio_port') !== '' && !oneOf(s('aio_port'), options.aio_port)) bad.add('aio_port');
  }

  if (s('name').length < 2 || s('name').length > 100) bad.add('name');
  if (s('department') !== '' && !oneOf(s('department'), options.department)) bad.add('department');
  if (s('company').length < 2 || s('company').length > 200) bad.add('company');
  if (!isVnMobile(s('phone'))) bad.add('phone');
  if (!isEmail(s('email'))) bad.add('email');
  if (!oneOf(s('channel'), options.channel)) bad.add('channel');
  if (s('consent') !== 'yes') bad.add('consent');

  return FIELD_ORDER.filter((f) => bad.has(f));
}
