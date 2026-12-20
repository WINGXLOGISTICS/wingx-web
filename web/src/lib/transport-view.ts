// Hàm thuần cho khối dịch vụ vận tải (Transport, All in one) và dải số liệu.
import type { Locale } from './i18n/locales';

export interface ServiceLike {
  name: string;
  code: string;
  status?: 'live' | 'soon';
  coverage?: string | null;
  vehicle?: string | null;
  pricing?: string | null;
  bestFor?: string | null;
}

const WITH_CODE = ['FCL', 'LCL', 'FTL', 'LTL'];

export const serviceTitle = (s: Pick<ServiceLike, 'name' | 'code'>) =>
  WITH_CODE.includes(s.code) ? `${s.name} (${s.code})` : s.name;

export function serviceCta(s: ServiceLike, page: 'transport' | 'all-in-one', l: Locale = 'en') {
  if (l === 'vi') {
    if (s.status === 'soon') return 'Báo tôi khi mở';
    return page === 'transport' ? `Nhận báo giá ${s.name.toLowerCase()}` : 'Nhận báo giá';
  }
  if (s.status === 'soon')
    return page === 'transport' ? 'Join the waiting list' : 'Tell me when it opens';
  return page === 'transport' ? `Get a ${s.name.toLowerCase()} quote` : 'Get a quote';
}

const ROW_LABELS = {
  en: ['Coverage', 'Vehicle', 'Priced', 'Best for'],
  vi: ['Phạm vi', 'Phương tiện', 'Cách tính giá', 'Phù hợp cho'],
} as const;

/** Dòng chi tiết của dịch vụ, bỏ ô trống trong Sanity. */
export function serviceRows(s: ServiceLike, l: Locale = 'en'): [string, string][] {
  const [coverage, vehicle, priced, bestFor] = ROW_LABELS[l];
  const rows: [string, string | null | undefined][] = [
    [coverage, s.coverage],
    [vehicle, s.vehicle],
    [priced, s.pricing],
    [bestFor, s.bestFor],
  ];
  return rows.filter((r): r is [string, string] => Boolean(r[1]));
}

export const statsFor = <T extends { page: string }>(stats: T[], page: string) =>
  stats.filter((s) => s.page === page);
