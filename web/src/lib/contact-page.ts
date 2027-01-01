import { contactChannels, oneLine, socialLinks } from './footer';
import type { SiteSettings } from './sanity';
import { site } from './site';

export interface ContactInfo {
  email: string;
  /** Hotline và nút Zalo nằm chung một dòng (mẫu A, 20/12/2026); Zalo mở Zalo OA. */
  hotline: { text: string; tel: string; zalo: string } | null;
  office: string | null;
  social: { label: string; href: string }[];
}

/**
 * Thông tin ở thẻ bên trái trang Liên hệ (SPEC R18 mục 3). Cùng nguồn với chân trang và nút liên hệ
 * nổi: Sanity "Thông tin chung"; link Zalo là Zalo OA như contactChannels.
 */
export function contactInfo(s: SiteSettings | null): ContactInfo {
  const phone = s?.hotline?.trim();
  const zalo = contactChannels(s).find((c) => c.channel === 'zalo')?.href;
  return {
    email: s?.email?.trim() || site.email,
    hotline:
      phone && zalo ? { text: phone, tel: `tel:${phone.replace(/[^\d+]/g, '')}`, zalo } : null,
    office: oneLine(s?.address),
    social: socialLinks(s),
  };
}

/**
 * Bản đồ tới văn phòng: link mở Google Maps (tab mới, cũng là đường dự phòng khi tắt JavaScript)
 * và khung nhúng chỉ tải khi khách bấm (SPEC R18 mục 3). Không cần khóa API.
 * `profile` là mapsProfile(settings): có thì mở hồ sơ WingX, không thì tìm theo địa chỉ (SPEC R24).
 */
export function mapLinks(
  address: string | null,
  profile: string | null = null,
): { open: string; embed: string } | null {
  const q = address?.trim();
  if (!q) return null;
  const enc = encodeURIComponent(q);
  const cid = profile && new URL(profile).searchParams.get('cid');
  return {
    open: profile ?? `https://www.google.com/maps/search/?api=1&query=${enc}`,
    embed: `https://www.google.com/maps?${cid ? `cid=${encodeURIComponent(cid)}` : `q=${enc}`}&output=embed`,
  };
}
