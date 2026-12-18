// Hàm thuần cho khối dịch vụ vận tải (Transport, All in one) và dải số liệu.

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

export function serviceCta(s: ServiceLike, page: 'transport' | 'all-in-one') {
  if (s.status === 'soon')
    return page === 'transport' ? 'Join the waiting list' : 'Tell me when it opens';
  return page === 'transport' ? `Get a ${s.name.toLowerCase()} quote` : 'Get a quote';
}

/** Dòng chi tiết của dịch vụ, bỏ ô trống trong Sanity. */
export function serviceRows(s: ServiceLike): [string, string][] {
  const rows: [string, string | null | undefined][] = [
    ['Coverage', s.coverage],
    ['Vehicle', s.vehicle],
    ['Priced', s.pricing],
    ['Best for', s.bestFor],
  ];
  return rows.filter((r): r is [string, string] => Boolean(r[1]));
}

export const statsFor = <T extends { page: string }>(stats: T[], page: string) =>
  stats.filter((s) => s.page === page);
