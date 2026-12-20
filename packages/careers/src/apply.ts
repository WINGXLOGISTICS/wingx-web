/**
 * Kiểm tra form ứng tuyển (SPEC R15 mục 5). Bản PHP (api/src/ApplyRules.php) làm đúng các bước này;
 * cả hai chạy chung bộ ca packages/careers/apply-cases.json.
 */
import rules from '../apply.json' with { type: 'json' };

export const APPLY_RULES = rules;
export const FOUND_VIA = rules.foundVia;

/** Thứ tự ô trong danh sách lỗi (cũng là thứ tự trên form). */
export const APPLY_FIELDS = [
  'name',
  'phone',
  'email',
  'cv',
  'link',
  'why',
  'found_via',
  'consent',
] as const;
export type ApplyField = (typeof APPLY_FIELDS)[number];

export type ApplyInput = Partial<Record<Exclude<ApplyField, 'cv'>, string>>;
/** File CV: cỡ (byte) và vài byte đầu đọc thành chuỗi latin1. null là không có file. */
export type CvInfo = { size: number; head: string } | null;

const chars = (v: string) => [...v].length;

export const isPhone = (v: string) => /^\+?\d{8,15}$/.test(v.replace(/[\s.\-()]/g, ''));
export const isEmail = (v: string) => v.length <= 200 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
export const isLink = (v: string) =>
  v.length <= rules.linkMax && /^https?:\/\/[^\s/?#]+\.[^\s/?#]{2,}([/?#]\S*)?$/i.test(v);
/** PDF thật bắt đầu bằng "%PDF-"; không tin đuôi file. */
export const isPdfHead = (head: string) => head.startsWith('%PDF-');
export const cvProblem = (cv: CvInfo): 'missing' | 'type' | 'size' | null => {
  if (!cv || cv.size <= 0) return 'missing';
  if (cv.size > rules.cvMaxBytes) return 'size';
  if (!isPdfHead(cv.head)) return 'type';
  return null;
};

/** Trả về các ô sai theo APPLY_FIELDS; rỗng là hợp lệ. */
export function validateApplication(input: ApplyInput, cv: CvInfo): ApplyField[] {
  const s = (k: keyof ApplyInput) => (input[k] ?? '').trim();
  const bad: ApplyField[] = [];
  if (s('name') === '' || chars(s('name')) > rules.nameMax) bad.push('name');
  if (!isPhone(s('phone'))) bad.push('phone');
  if (!isEmail(s('email'))) bad.push('email');
  if (cvProblem(cv)) bad.push('cv');
  if (s('link') !== '' && !isLink(s('link'))) bad.push('link');
  if (chars(s('why')) > rules.whyMax) bad.push('why');
  if (!rules.foundVia.includes(s('found_via'))) bad.push('found_via');
  if (s('consent') !== 'yes') bad.push('consent');
  return bad;
}
