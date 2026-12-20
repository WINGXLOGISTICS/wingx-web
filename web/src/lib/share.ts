// Nút chia sẻ trong bài blog (SPEC R16 mục 5). Chỉ link chữ, không tải script của Facebook,
// LinkedIn hay Zalo. Test: share.test.ts.

/**
 * Mã Zalo Official Account. Trống: nút Zalo mở bảng chia sẻ của máy (Web Share), không có thì
 * sao chép link. Điền mã (không phải bí mật) thì nút Zalo thành nút chia sẻ chính thức của Zalo
 * và chỉ lúc đó trang bài mới tải script Zalo. Khi bật: chạy lại Lighthouse, xem lại Privacy.
 */
export const ZALO_OA_ID = '';

export const ZALO_SDK = 'https://sp.zalo.me/plugins/sdk.js';

export type ShareNetwork = 'facebook' | 'linkedin' | 'zalo' | 'copy';

/** Link bài có UTM theo bảng mẫu R12, để lead từ bài được chia sẻ hiện nguồn trong sheet. */
export function withUtm(url: string, source: 'facebook' | 'linkedin' | 'zalo'): string {
  const u = new URL(url);
  u.searchParams.set('utm_source', source);
  u.searchParams.set('utm_medium', 'social');
  u.searchParams.set('utm_campaign', 'blog-share');
  return u.toString();
}

/** Trang chia sẻ của Facebook, LinkedIn (link thường, mở tab mới, chạy khi tắt JavaScript). */
export function shareHref(url: string, network: 'facebook' | 'linkedin'): string {
  const target = encodeURIComponent(withUtm(url, network));
  return network === 'facebook'
    ? `https://www.facebook.com/sharer/sharer.php?u=${target}`
    : `https://www.linkedin.com/sharing/share-offsite/?url=${target}`;
}

/** Cách nút Zalo chạy: 'official' khi có mã OA, không thì 'device' (bảng chia sẻ hoặc sao chép). */
export function zaloMode(oaId: string = ZALO_OA_ID): 'official' | 'device' {
  return oaId.trim() ? 'official' : 'device';
}
