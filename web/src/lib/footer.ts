import type { SiteSettings } from './sanity';
import type { Locale } from './i18n/locales';
import type { ContactChannel } from './analytics';
import { mapsProfile } from './company-links';
import { site } from './site';

const LABELS = {
  en: {
    tax: 'Tax code',
    head: 'Head office',
    office: 'Office',
    licence: 'Road freight transport licence',
  },
  vi: {
    tax: 'mã số thuế',
    head: 'Trụ sở chính',
    office: 'Văn phòng',
    licence: 'Giấy phép kinh doanh vận tải bằng xe ô tô số',
  },
} as const;

/** Các dòng thông tin pháp lý đầy đủ (trang Privacy). Chân trang dùng footerDetails (SPEC R18). */
export function footerLines(s: SiteSettings | null, l: Locale = 'en'): string[] {
  if (!s) return [];
  const t = LABELS[l];
  const one = (v: string | null | undefined) => v?.replace(/\s*,?\s*\n\s*/g, ', ').trim() || null;
  // Bản Việt ghi tên pháp nhân tiếng Việt (SPEC R21 mục 5); chưa có thì dùng tên đăng ký tiếng Anh.
  const name = (l === 'vi' ? one(s.legalNameVi) : null) ?? one(s.legalName);
  const company = [name, s.taxCode ? `${t.tax} ${s.taxCode.trim()}` : null]
    .filter(Boolean)
    .join(', ');
  return [
    company || null,
    one(s.headOffice) && `${t.head}: ${one(s.headOffice)}`,
    one(s.address) && `${t.office}: ${one(s.address)}`,
    one(s.transportLicence) && `${t.licence} ${one(s.transportLicence)}`,
  ].filter((x): x is string => Boolean(x));
}

const SOCIAL = [
  { key: 'linkedinUrl', label: 'LinkedIn', host: 'linkedin.com' },
  { key: 'facebookUrl', label: 'Facebook', host: 'facebook.com' },
] as const;

/** Link mạng xã hội ở chân trang: chỉ nhận https và đúng tên miền của mạng đó. */
export function socialLinks(s: SiteSettings | null): { label: string; href: string }[] {
  return SOCIAL.flatMap(({ key, label, host }) => {
    const raw = s?.[key]?.trim();
    if (!raw) return [];
    try {
      const u = new URL(raw);
      const ok =
        u.protocol === 'https:' && (u.hostname === host || u.hostname.endsWith(`.${host}`));
      return ok ? [{ label, href: u.href }] : [];
    } catch {
      return [];
    }
  });
}

// SPEC R18 mục 5: chân trang gọn. Tên công ty mẹ khi Sanity chưa có ô (bản Việt: legalNameVi).
const PARENT = {
  en: {
    name: 'WingX Investment Joint Stock Company',
    line: (name: string) => `WingX Logistics is part of ${name}`,
    office: 'Office',
    tax: 'Tax code',
  },
  vi: {
    name: 'Công ty Cổ phần Đầu tư WingX',
    line: (name: string) => `WingX Logistics là thương hiệu thuộc ${name}`,
    office: 'Văn phòng',
    tax: 'Mã số thuế',
  },
} as const;

/** Một dòng: bỏ xuống dòng và khoảng trắng thừa (ô nhiều dòng trong Sanity). */
export const oneLine = (v: string | null | undefined) =>
  v
    ?.replace(/\s*,?\s*\n\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim() || null;

/** Tên viết hoa toàn bộ thì đổi sang viết hoa chữ đầu ("WINGX INVESTMENT" → "WingX Investment"). */
function titleCase(v: string): string {
  if (v !== v.toUpperCase()) return v;
  return v
    .toLowerCase()
    .replace(/(^|\s)(\S)/g, (_, sp: string, c: string) => sp + c.toUpperCase())
    .replace(/\bWingx\b/g, 'WingX');
}

/** Dòng "WingX Logistics thuộc Công ty Cổ phần Đầu tư WingX" (SPEC R18 mục 5). */
export function footerParent(s: SiteSettings | null, l: Locale = 'en'): string {
  const t = PARENT[l];
  const raw = l === 'vi' ? oneLine(s?.legalNameVi) : oneLine(s?.legalName);
  return t.line(raw ? (l === 'en' ? titleCase(raw) : raw) : t.name);
}

export interface FooterDetail {
  key: 'office' | 'tax' | 'phone' | 'email';
  text: string;
  href?: string;
}

/**
 * Cụm chữ nhỏ ở chân trang: văn phòng, mã số thuế, điện thoại, email (SPEC R18 mục 5).
 * Không có trụ sở chính và giấy phép vận tải (ô trong Sanity giữ nguyên). Ô trống thì bỏ.
 * Địa chỉ văn phòng là link tới hồ sơ Google Maps khi đã có (SPEC R24 mục 2).
 */
export function footerDetails(s: SiteSettings | null, l: Locale = 'en'): FooterDetail[] {
  const t = PARENT[l];
  const office = oneLine(s?.address);
  const maps = mapsProfile(s);
  const tax = s?.taxCode?.trim();
  const phone = s?.hotline?.trim();
  const email = s?.email?.trim() || site.email;
  const out: (FooterDetail | null)[] = [
    office
      ? { key: 'office', text: `${t.office}: ${office}`, ...(maps ? { href: maps } : {}) }
      : null,
    tax ? { key: 'tax', text: `${t.tax}: ${tax}` } : null,
    phone
      ? { key: 'phone', text: `Hotline: ${phone}`, href: `tel:${phone.replace(/\s+/g, '')}` }
      : null,
    { key: 'email', text: email, href: `mailto:${email}` },
  ];
  return out.filter((x): x is FooterDetail => x !== null);
}

/**
 * Kênh của nút liên hệ nổi (SPEC R18 mục 4): Zalo mở Zalo OA (site.zaloOa, từ 21/12/2026; trước đó
 * theo số hotline), email, LinkedIn, Facebook như chân trang. ZALO_OA_ID trong share.ts là chuyện nút
 * chia sẻ bài blog, giữ nguyên.
 */
export function contactChannels(
  s: SiteSettings | null,
): { channel: Exclude<ContactChannel, 'hotline'>; label: string; href: string }[] {
  const email = s?.email?.trim() || site.email;
  return [
    { channel: 'zalo' as const, label: 'Zalo', href: site.zaloOa },
    { channel: 'email' as const, label: 'Email', href: `mailto:${email}` },
    ...socialLinks(s).map((l) => ({
      channel: l.label === 'LinkedIn' ? ('linkedin' as const) : ('facebook' as const),
      ...l,
    })),
  ];
}
