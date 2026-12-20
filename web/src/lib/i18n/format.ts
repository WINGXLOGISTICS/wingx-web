// Định dạng số và ngày theo ngôn ngữ (SPEC R14 mục 3). Mọi chỗ hiện số trên web dùng hàm ở đây.
// Test: format.test.ts.
import type { Locale } from './locales';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** 150000 → "150,000" (en) hoặc "150.000" (vi). */
export function formatNumber(n: number, l: Locale = 'en'): string {
  return n.toLocaleString(l === 'vi' ? 'vi-VN' : 'en-US');
}

/** "2026-12-17" (ngày Sanity) → "17 Dec 2026" (en) hoặc "17/12/2026" (vi). */
export function formatDate(date: string, l: Locale = 'en'): string {
  const [y, m, d] = date.split('-').map(Number);
  if (l === 'vi') return `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`;
  return `${d} ${MONTHS[(m ?? 1) - 1]} ${y}`;
}

/** Khoảng cách ước tính (SPEC R18 mục 16): 35 → "about 35 km" (en) hoặc "khoảng 35 km" (vi). */
export function approxKm(km: number, l: Locale = 'en'): string {
  return `${l === 'vi' ? 'khoảng' : 'about'} ${formatNumber(km, l)} km`;
}
