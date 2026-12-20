/**
 * Hồ sơ ứng tuyển từ api/apply.php thành một dòng của sheet "Applicants" (SPEC R15 mục 6, bước 3).
 * Không gọi dịch vụ Google ở đây để test được bằng Vitest.
 */
import { safeCell } from './lead';

export interface Application {
  ref?: string;
  job_slug?: string;
  job_title?: string;
  name?: string;
  phone?: string;
  email?: string;
  link?: string;
  why?: string;
  found_via?: string;
  created_at?: string;
  env?: string;
}

export const APPLICANT_SHEET = 'Applicants';

export const APPLICANT_HEADERS = [
  'Mã hồ sơ',
  'Nộp lúc',
  'Môi trường',
  'Vị trí',
  'Họ tên',
  'Điện thoại',
  'Email',
  'Link',
  'Lý do phù hợp',
  'Biết vị trí qua',
  'CV',
] as const;

const s = (v: string | undefined) => (v ?? '').trim();

/** Mã hồ sơ hợp lệ: UV-<yymm>-<số>. Dùng làm tên file nên kiểm tra kỹ. */
export const isRef = (v: string | undefined) => /^UV-\d{4}-\d{4,}$/.test(s(v));

/** Tên file CV trong Drive: mã hồ sơ và tên ứng viên, bỏ ký tự không hợp tên file. */
export function cvFileName(app: Application): string {
  const name = s(app.name)
    .replace(/[\\/:*?"<>|\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .slice(0, 80)
    .trim();
  return `${s(app.ref)}${name ? ` ${name}` : ''}.pdf`;
}

/** Thư mục con trong "Applicants": mỗi vị trí một thư mục, đặt theo tên vị trí. */
/** Tên thư mục Drive gốc của CV, theo tên sheet lead: sheet thử (staging) thì thư mục thử. */
export function applicantsFolderName(sheetName: string): string {
  return /staging/i.test(sheetName) ? 'Applicants (staging)' : 'Applicants';
}

export function roleFolderName(app: Application): string {
  return s(app.job_title) || s(app.job_slug) || 'Other';
}

export function applicantRow(app: Application, cvUrl: string): string[] {
  const values = [
    s(app.ref),
    s(app.created_at),
    s(app.env),
    s(app.job_title),
    s(app.name),
    s(app.phone),
    s(app.email),
    s(app.link),
    s(app.why),
    s(app.found_via),
    cvUrl,
  ];
  return values.map(safeCell);
}

/** Hồ sơ ứng tuyển giữ 12 tháng từ ngày nộp (SPEC R15 mục 7; Privacy "Job applicants"). */
export const APPLICANT_MONTHS = 12;

export function applicantCutoff(now: Date): Date {
  const d = new Date(now.getTime());
  d.setUTCMonth(d.getUTCMonth() - APPLICANT_MONTHS);
  return d;
}

/** Số dòng sheet Applicants (dòng tiêu đề là 1) quá hạn, xếp từ dưới lên để xóa không lệch. */
export function expiredApplicantRows(values: string[][], now: Date): number[] {
  const [head, ...rows] = values;
  const col = head ? head.indexOf('Nộp lúc') : -1;
  if (col < 0) return [];
  const limit = applicantCutoff(now).getTime();
  const out: number[] = [];
  rows.forEach((r, i) => {
    const t = Date.parse(r[col] ?? '');
    if (!Number.isNaN(t) && t < limit) out.push(i + 2);
  });
  return out.reverse();
}
