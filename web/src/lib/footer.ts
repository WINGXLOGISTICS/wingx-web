import type { SiteSettings } from './sanity';
import type { Locale } from './i18n/locales';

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

/** Các dòng thông tin pháp lý ở chân trang (SPEC "Yêu cầu chung"). Ô trống thì bỏ. */
export function footerLines(s: SiteSettings | null, l: Locale = 'en'): string[] {
  if (!s) return [];
  const t = LABELS[l];
  const one = (v: string | null | undefined) => v?.replace(/\s*,?\s*\n\s*/g, ', ').trim() || null;
  const company = [one(s.legalName), s.taxCode ? `${t.tax} ${s.taxCode.trim()}` : null]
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
