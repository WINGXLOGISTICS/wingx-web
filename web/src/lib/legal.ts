// Trang Điều khoản sử dụng, Phản ánh và khiếu nại (SPEC R21). Chữ ở content/legal.ts; dữ liệu công ty
// (tên, địa chỉ, mã số thuế, giấy phép, hotline, email) chỉ nằm trong Sanity "Thông tin chung".
// Test: legal.test.ts.
import { oneLine } from './footer';
import type { Locale } from './i18n/locales';
import { localizedPath, PAGE_PATHS, type PageKey } from './i18n/routes';
import { splitEmail, type PrivacyState } from './privacy';
import type { SiteSettings } from './sanity';
import { site } from './site';

/** Chưa có ngày đăng thì chỉ staging và máy có hai trang (bản xem trước), như trang bảo mật. */
export function legalState(updatedAt: string | null, env: string): PrivacyState {
  if (updatedAt) return 'live';
  return env === 'production' ? 'hidden' : 'draft';
}

export interface CompanyFacts {
  nameVi: string;
  nameEn: string;
  taxCode: string | null;
  headOffice: string | null;
  office: string | null;
  licence: string | null;
  phone: string | null;
  email: string;
}

const withoutCountry = (v: string | null) => v?.replace(/,\s*vi[eệ]t\s?nam$/i, '') ?? null;

export function companyFacts(s: SiteSettings | null): CompanyFacts {
  return {
    nameVi: oneLine(s?.legalNameVi) ?? 'Công ty Cổ phần Đầu tư WingX',
    nameEn: oneLine(s?.legalName) ?? 'WINGX INVESTMENT JOINT STOCK COMPANY',
    taxCode: oneLine(s?.taxCode),
    headOffice: withoutCountry(oneLine(s?.headOffice)),
    office: withoutCountry(oneLine(s?.address)),
    licence: oneLine(s?.transportLicence),
    phone: oneLine(s?.hotline),
    email: oneLine(s?.email) ?? site.email,
  };
}

export interface TextLink {
  label: string;
  href: string;
}

/**
 * Tách link trong một câu: [[<trang>|chữ]] hoặc [[<trang>#<neo>|chữ]] với <trang> là khóa trong bảng
 * địa chỉ, [[tel|số]] và địa chỉ email viết thẳng.
 */
export function splitLinks(text: string, l: Locale): (string | TextLink)[] {
  return text
    .split(/(\[\[[^\]]+\]\])/)
    .filter((part) => part !== '')
    .flatMap((part): (string | TextLink)[] => {
      const m = /^\[\[([^|#]+)(#[\w-]+)?\|(.+)\]\]$/.exec(part);
      if (!m)
        return splitEmail(part).map((p) =>
          typeof p === 'string' ? p : { label: p.email, href: `mailto:${p.email}` },
        );
      const [, key, anchor = '', label] = m as unknown as [string, string, string?, string?];
      if (key === 'tel') return [{ label: label!, href: `tel:${label!.replace(/[^\d+]/g, '')}` }];
      if (!(key in PAGE_PATHS)) throw new Error(`Link tới trang không có: ${key}`);
      return [{ label: label!, href: localizedPath(key as PageKey, l) + anchor }];
    });
}
