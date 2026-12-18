// Hàm thuần cho trang Kho và Chi tiết kho. Test: warehouse-view.test.ts.

export const SANITY_CDN = 'https://cdn.sanity.io/';

/** Ảnh Sanity ở bề rộng cần dùng (CDN tự đổi sang WebP/AVIF). Ảnh khác giữ nguyên. */
export function photoSrc(url: string, width: number): string {
  if (!url.startsWith(SANITY_CDN)) return url;
  return `${url}?w=${width}&fit=max&auto=format&q=75`;
}

export function photoSrcSet(url: string, widths: number[]): string | undefined {
  if (!url.startsWith(SANITY_CDN)) return undefined;
  return widths.map((w) => `${photoSrc(url, w)} ${w}w`).join(', ');
}

/** Nút trước/sau của ảnh: quay vòng. */
export const stepPhoto = (index: number, count: number, delta: number) =>
  (index + delta + count) % count;

export const otherWarehouses = <T extends { slug: string }>(list: T[], slug: string) =>
  list.filter((w) => w.slug !== slug);

export const eyebrow = (w: { code: string; region: string }) =>
  `${w.code} · ${w.region.toUpperCase()}`;

/** Bộ lọc "What do you store?" ở trang Kho: theo trường "Loại hàng nhận" trong Sanity. */
export const matchWarehouses = <T extends { cargoTypes: string[] }>(list: T[], type: string) =>
  list.filter((w) => w.cargoTypes.includes(type));

export const matchLine = (n: number) => (n === 1 ? '1 WAREHOUSE FITS' : `${n} WAREHOUSES FIT`);
