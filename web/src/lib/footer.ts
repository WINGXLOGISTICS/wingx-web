import type { SiteSettings } from './sanity';

/** Các dòng thông tin pháp lý ở chân trang (SPEC "Yêu cầu chung"). Ô trống thì bỏ. */
export function footerLines(s: SiteSettings | null): string[] {
  if (!s) return [];
  const one = (v: string | null | undefined) => v?.replace(/\s*,?\s*\n\s*/g, ', ').trim() || null;
  const company = [one(s.legalName), s.taxCode ? `Tax code ${s.taxCode.trim()}` : null]
    .filter(Boolean)
    .join(', ');
  return [
    company || null,
    one(s.headOffice) && `Head office: ${one(s.headOffice)}`,
    one(s.address) && `Office: ${one(s.address)}`,
    one(s.transportLicence) && `Road freight transport licence ${one(s.transportLicence)}`,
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
