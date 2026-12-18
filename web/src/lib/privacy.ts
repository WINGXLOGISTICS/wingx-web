// Trang Privacy policy (SPEC R8 Đợt 3, mục 3). Nội dung trong Sanity, document "privacyPolicy".

export interface PrivacySection {
  heading: string;
  body: string;
}

export interface PrivacyPolicy {
  /** Ngày cập nhật hiện trên trang, dạng 2026-12-18. */
  updatedAt: string | null;
  /** Ngày Nhi hoặc người tư vấn duyệt. Chưa có thì web thật không hiện trang. */
  approvedAt: string | null;
  sections: PrivacySection[];
}

export type PrivacyState = 'live' | 'draft' | 'hidden';

/** live: hiện bình thường. draft: chỉ staging và máy, có dòng "bản nháp". hidden: không có trang. */
export function privacyState(doc: PrivacyPolicy | null, env: string): PrivacyState {
  if (!doc?.updatedAt || doc.sections.length === 0) return 'hidden';
  if (doc.approvedAt) return 'live';
  return env === 'production' ? 'hidden' : 'draft';
}

/** Tách địa chỉ email trong đoạn văn để hiện thành link mailto. */
export function splitEmail(text: string): (string | { email: string })[] {
  return text
    .split(/([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/)
    .filter((part) => part !== '')
    .map((part) => (/^[\w.+-]+@[\w-]+(?:\.[\w-]+)+$/.test(part) ? { email: part } : part));
}
