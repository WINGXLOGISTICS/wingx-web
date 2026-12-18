/**
 * Xóa lead quá hạn trong sheet Leads (SPEC R8 Đợt 3, mục 3; trang Privacy, "How long we keep it").
 * Lần liên hệ cuối = muộn nhất của "Nhận lúc" (khách gửi form) và "Xử lý lúc" (gửi báo giá hoặc từ chối).
 */
export const RETENTION_MONTHS = 24;

export function cutoff(now: Date): Date {
  const d = new Date(now.getTime());
  d.setUTCMonth(d.getUTCMonth() - RETENTION_MONTHS);
  return d;
}

/** Số dòng (đánh số như trên sheet, dòng tiêu đề là 1) cần xóa, xếp từ dưới lên để xóa không lệch. */
export function expiredRows(values: string[][], now: Date): number[] {
  const [head, ...rows] = values;
  if (!head) return [];
  const received = head.indexOf('Nhận lúc');
  const handled = head.indexOf('Xử lý lúc');
  if (received < 0) return [];
  const limit = cutoff(now).getTime();
  const out: number[] = [];
  rows.forEach((r, i) => {
    const times = [r[received], handled >= 0 ? r[handled] : '']
      .filter((v): v is string => Boolean(v))
      .map((v) => Date.parse(v));
    if (times.length === 0 || times.some(Number.isNaN)) return;
    if (Math.max(...times) < limit) out.push(i + 2);
  });
  return out.reverse();
}
