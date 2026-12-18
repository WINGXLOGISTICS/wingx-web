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
