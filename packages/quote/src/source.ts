import options from '../options.json' with { type: 'json' };

/**
 * Ô nguồn của lead (SPEC R12 Đợt 1). Danh sách nằm trong options.json, dùng chung với PHP
 * (api/src/LeadSource.php); cả hai chạy bộ ca source-cases.json.
 */
export const SOURCE_FIELDS: readonly string[] = options.source_fields;

export type LeadSource = Record<string, string>;

const MAX = 100;
const UTM = /^[A-Za-z0-9._-]+$/;
const PATH = /^\/(?!\/)[A-Za-z0-9/._~%-]*$/;
const HOST = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/;

function cleanOne(field: string, raw: unknown): string {
  if (typeof raw !== 'string') return '';
  let v = raw.trim();
  if (field === 'landing_page') v = v.split(/[?#]/)[0] ?? '';
  if (field === 'referrer_host') v = v.toLowerCase();
  v = v.slice(0, MAX);
  const rule = field === 'landing_page' ? PATH : field === 'referrer_host' ? HOST : UTM;
  return rule.test(v) ? v : '';
}

/** Lọc ô nguồn: chỉ giữ ô trong danh sách, giá trị không hợp lệ thành chuỗi rỗng. */
export function cleanSource(raw: Record<string, unknown>): LeadSource {
  return Object.fromEntries(SOURCE_FIELDS.map((f) => [f, cleanOne(f, raw[f])]));
}
