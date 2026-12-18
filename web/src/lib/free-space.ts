// Diện tích trống có ngày kiểm tra (SPEC R8 Đợt 3, mục 2). Web là trang tĩnh dựng lúc build,
// nên việc ẩn số cũ chạy lại trên trình duyệt khách (xem components/warehouse/FreeSpace.tsx).

export const MAX_AGE_DAYS = 60;
const DAY = 24 * 60 * 60 * 1000;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2026-12-18" (ngày Sanity) thành mốc 00:00 giờ Việt Nam. */
function parse(asOf: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(asOf)) return null;
  const t = Date.parse(`${asOf}T00:00:00+07:00`);
  return Number.isNaN(t) ? null : t;
}

/** "2026-12-18" thành "18 Dec 2026" (web tiếng Anh). */
export function dayLabel(date: string): string {
  const [y, m, d] = date.split('-').map(Number);
  return `${d} ${MONTHS[(m ?? 1) - 1]} ${y}`;
}

export function checkedLabel(asOf: string): string {
  return `Checked ${dayLabel(asOf)}`;
}

/** Con số diện tích nếu còn mới (tối đa 60 ngày), không thì null. */
export function freshArea(
  area: number | null | undefined,
  asOf: string | null | undefined,
  now: Date,
): number | null {
  if (area == null || !asOf) return null;
  const t = parse(asOf);
  if (t === null) return null;
  return now.getTime() - t <= (MAX_AGE_DAYS + 1) * DAY ? area : null;
}
