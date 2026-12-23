import type { Locale } from './i18n/locales';

/**
 * Thời gian thuê kho tối thiểu chung, tháng (Nhi chốt 23/12/2026: kho nào cũng từ 3 tháng, SPEC R20).
 * Mọi chỗ trên web ghi thời gian thuê đều lấy từ đây. Không lấy cột đầu bảng giá trong Sanity: bảng đó
 * còn cột 1 tháng, chỉ dùng để tính giá.
 */
export const MIN_LEASE_MONTHS = 3;

/** Kho có ô "Thời gian thuê tối thiểu" dài hơn mức chung thì dùng số của kho. */
export const minLeaseMonths = (w: { minLeaseMonths: number | null }): number =>
  Math.max(w.minLeaseMonths ?? 0, MIN_LEASE_MONTHS);

export const leaseText = (n: number, l: Locale): string =>
  l === 'vi' ? `${n} tháng` : `${n} month${n === 1 ? '' : 's'}`;
