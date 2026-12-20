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

/**
 * Hình đồ họa trong bài blog (biểu đồ, infographic có chữ và nét mảnh): giữ PNG, không để CDN
 * đổi sang WebP/AVIF nén mất dữ liệu làm mờ chữ. fit=max: không phóng to quá ảnh gốc.
 * Hình JPG là ảnh chụp: dùng như photoSrc. Ảnh chụp (kho, ảnh bìa, thẻ) vẫn dùng photoSrc.
 */
export function graphicSrc(url: string, width: number): string {
  if (!url.startsWith(SANITY_CDN)) return url;
  if (!url.endsWith('.png')) return photoSrc(url, width);
  return `${url}?w=${width}&fit=max&fm=png`;
}

export function graphicSrcSet(url: string, widths: number[]): string | undefined {
  if (!url.startsWith(SANITY_CDN)) return undefined;
  return widths.map((w) => `${graphicSrc(url, w)} ${w}w`).join(', ');
}

/**
 * Ảnh lớn trang chi tiết kho. Điện thoại (đến 900px) tải một bản 640px, kể cả màn mật độ cao,
 * để LCP dưới 2.5 s (SPEC R8 Đợt 4, mục 9). Máy tính chọn theo bề rộng như trước.
 */
export const STAGE_MOBILE_MEDIA = '(max-width: 900px)';

export function stageSources(url: string): {
  mobile: string | null;
  desktopSrcSet: string | undefined;
} {
  if (!url.startsWith(SANITY_CDN)) return { mobile: null, desktopSrcSet: undefined };
  return { mobile: photoSrc(url, 640), desktopSrcSet: photoSrcSet(url, [960, 1280, 1600]) };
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

export const matchLine = (n: number, l: 'en' | 'vi' = 'en') =>
  l === 'vi' ? `${n} KHO PHÙ HỢP` : n === 1 ? '1 WAREHOUSE FITS' : `${n} WAREHOUSES FIT`;
