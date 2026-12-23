// Tiêu đề, mô tả và thẻ chia sẻ link (Open Graph) cho mọi trang. SPEC R8 Đợt 1, mục 1 và 2.
// Test: seo.test.ts.
import type { Metadata } from 'next';
import type { WarehousePriceTable } from '@wingx/pricing';
import { SANITY_CDN } from './warehouse-view';
import { OG_LOCALE, type Locale } from './i18n/locales';
import { counterpartPath, localeOfPath, PAGE_PATHS } from './i18n/routes';

export const SITE_NAME = 'WingX Logistics';

export const siteDescription =
  'Warehousing and transport for SMEs in Ho Chi Minh City and Dong Nai. Warehousing, transport and customs from one partner, with one invoice.';

export const homeTitle = 'Warehouse & transport in Ho Chi Minh City | WingX Logistics';

/** Tiêu đề và mô tả trang chủ theo ngôn ngữ (SPEC R14 mục 5). */
export const seoText: Record<Locale, { homeTitle: string; siteDescription: string }> = {
  en: { homeTitle, siteDescription },
  vi: {
    homeTitle: 'Cho thuê kho bãi và vận tải tại TP.HCM | WingX Logistics',
    siteDescription:
      'Kho bãi và vận tải cho doanh nghiệp vừa và nhỏ tại TP.HCM và Đồng Nai. Kho bãi, vận tải và thông quan từ một đối tác, một hóa đơn.',
  },
};

export interface OgImage {
  url: string;
  width: number;
  height: number;
  alt: string;
}

/** Ảnh chia sẻ chung, sinh bằng scripts/og-image.mjs. */
export const OG_IMAGE: OgImage = {
  url: '/og.png',
  width: 1200,
  height: 630,
  alt: 'WingX Logistics: warehousing and transport in Ho Chi Minh City and Dong Nai',
};

/** Google cắt tiêu đề ở khoảng 60 đến 65 ký tự (SPEC R20 mục 1). */
export const MAX_TITLE = 65;

/** "<title> | WingX Logistics". Ghép xong dài quá MAX_TITLE thì bỏ đuôi, giữ nguyên tên trang (SPEC R20). */
export function brandedTitle(title: string): string {
  const full = `${title} | ${SITE_NAME}`;
  return full.length <= MAX_TITLE ? full : title;
}

interface PageMetaInput {
  /** Tên trang; ghép đuôi bằng brandedTitle trừ khi absoluteTitle. */
  title: string;
  absoluteTitle?: boolean;
  description: string;
  /** Đường dẫn canonical, ví dụ "/about/". */
  path: string;
  image?: OgImage;
  /**
   * Trang tương ứng ở ngôn ngữ kia (SPEC R14). Bỏ trống thì tự tìm trong bảng địa chỉ;
   * null là không có. Bài blog truyền vào vì cần ô "Bản dịch".
   */
  counterpart?: string | null;
}

/** canonical trỏ chính trang; có bản dịch thì thêm hreflang en, vi, x-default (bản tiếng Việt, SPEC R18 mục 2). */
export function alternatesFor(path: string, counterpart: string | null) {
  if (!counterpart) return { canonical: path };
  const en = localeOfPath(path) === 'en' ? path : counterpart;
  const vi = en === path ? counterpart : path;
  return { canonical: path, languages: { en, vi, 'x-default': vi } };
}

export function pageMeta({
  title,
  absoluteTitle = false,
  description,
  path,
  image = OG_IMAGE,
  counterpart,
}: PageMetaInput): Metadata {
  const fullTitle = absoluteTitle ? title : brandedTitle(title);
  return {
    // Tiêu đề không có đuôi phải khai absolute, nếu không khung ở app/layout.tsx tự ghép lại.
    title: fullTitle === title ? { absolute: title } : title,
    description,
    alternates: alternatesFor(
      path,
      counterpart === undefined ? counterpartPath(path) : counterpart,
    ),
    openGraph: {
      title: fullTitle,
      description,
      url: path,
      type: 'website',
      siteName: SITE_NAME,
      locale: OG_LOCALE[localeOfPath(path)],
      images: [image],
    },
    twitter: { card: 'summary_large_image', title: fullTitle, description, images: [image] },
  };
}

/** Ảnh chia sẻ của trang kho: ảnh đầu tiên trong Sanity, cắt 1200×630; không có thì ảnh chung. */
export function warehouseOgImage(photos: { url: string; alt: string }[], name: string): OgImage {
  const first = photos[0];
  if (!first || !first.url.startsWith(SANITY_CDN)) return OG_IMAGE;
  return {
    url: `${first.url}?w=1200&h=630&fit=crop&auto=format&q=80`,
    width: 1200,
    height: 630,
    alt: first.alt || `${name} warehouse, ${SITE_NAME}`,
  };
}

/** Ảnh chia sẻ của bài blog: ảnh bìa cắt 1200×630 (SPEC R9); không có thì ảnh chung. */
export function postOgImage(cover: { url: string; alt: string } | null, title: string): OgImage {
  if (!cover || !cover.url.startsWith(SANITY_CDN)) return OG_IMAGE;
  return {
    url: `${cover.url}?w=1200&h=630&fit=crop&auto=format&q=80`,
    width: 1200,
    height: 630,
    alt: cover.alt || title,
  };
}

interface ArticleInput {
  title: string;
  description: string;
  slug: string;
  publishedAt: string;
  /** Ngày cập nhật của bản này (SPEC R16 mục 7). */
  updatedAt?: string | null | undefined;
  cover: { url: string; alt: string } | null;
}

/** Schema Article cho trang bài (SPEC R9). Địa chỉ đều tuyệt đối. */
export function articleJsonLd(post: ArticleInput, siteUrl: string, l: Locale = 'en') {
  const root = siteUrl.replace(/\/+$/, '');
  const abs = (u: string) => (u.startsWith('http') ? u : root + u);
  const org = { '@id': orgId(root) };
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.description,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt || post.publishedAt,
    mainEntityOfPage: `${root}${PAGE_PATHS.blog[l]}${post.slug}/`,
    inLanguage: l,
    image: [abs(postOgImage(post.cover, post.title).url)],
    author: org,
    publisher: org,
  };
}

/** Ô trong siteSettings dùng cho Organization (SPEC R11). */
export interface OrgSettings {
  email: string;
  hotline: string | null;
  legalName: string | null;
  /** Tên pháp nhân tiếng Việt, dùng cho bản Việt (SPEC R20 mục 3). */
  legalNameVi?: string | null;
  taxCode: string | null;
  address: string | null;
  linkedinUrl: string | null;
  facebookUrl: string | null;
  gbpUrl: string | null;
}

export const orgId = (root: string) => `${root}/#organization`;

/** Chữ một dòng, bỏ khoảng trắng thừa; rỗng thì undefined để JSON bỏ ô đó. */
const clean = (v: string | null | undefined) => v?.replace(/\s+/g, ' ').trim() || undefined;

/** Số điện thoại dạng quốc tế: "0389001004" → "+84389001004". Số đã có mã nước thì chỉ bỏ khoảng trắng. */
export function phoneE164(v: string | null | undefined): string | undefined {
  const digits = v?.replace(/[^\d+]/g, '');
  if (!digits) return undefined;
  return digits.startsWith('0') ? `+84${digits.slice(1)}` : digits;
}

/**
 * PostalAddress từ dòng địa chỉ trong Sanity ("số nhà đường, phường, thành phố, Việt Nam"):
 * phần cuối trước tên nước là thành phố (SPEC R20 mục 3).
 */
export function postalAddress(line: string | null | undefined) {
  const text = clean(line);
  if (!text) return undefined;
  const parts = text.split(/\s*,\s*/).filter((p) => !/^vi[eệ]t\s?nam$/i.test(p));
  const city = parts.length > 1 ? parts.pop() : undefined;
  return {
    '@type': 'PostalAddress',
    streetAddress: parts.join(', '),
    ...(city ? { addressLocality: city } : {}),
    addressCountry: 'VN',
  };
}

/** Khu vực WingX phục vụ, dùng chung cho Organization và Service. */
const servedAreas = (l: Locale) => {
  const [city, province] =
    l === 'vi' ? ['TP. Hồ Chí Minh', 'Đồng Nai'] : ['Ho Chi Minh City', 'Dong Nai'];
  return [
    { '@type': 'City', name: city },
    { '@type': 'AdministrativeArea', name: province },
  ];
};

/** Giờ mở cửa văn phòng cho schema: các ngày trong tuần (tên schema.org) và giờ dạng 24h. */
export interface OfficeHours {
  days: readonly string[];
  opens: string;
  closes: string;
}

/**
 * Schema Organization ở trang chủ (SPEC R11): WingX là ai, lấy từ siteSettings.
 * Ô trống thì bỏ. Không có alternateName (Nhi bỏ tên cũ, 19/12/2026).
 * Không có geo: chưa kiểm được tọa độ đúng số nhà 22C (SPEC R20 mục 3).
 */
export function organizationJsonLd(
  s: OrgSettings | null,
  siteUrl: string,
  l: Locale = 'en',
  hours: OfficeHours | null = null,
) {
  const root = siteUrl.replace(/\/+$/, '');
  const sameAs = [s?.linkedinUrl, s?.facebookUrl, s?.gbpUrl].filter(
    (u): u is string => typeof u === 'string' && /^https:\/\/[^\s]+$/.test(u.trim()),
  );
  const ld = {
    '@context': 'https://schema.org',
    // SPEC R13: cùng một thực thể, kiêm LocalBusiness (văn phòng có địa chỉ, hotline).
    '@type': ['Organization', 'LocalBusiness'],
    '@id': orgId(root),
    name: SITE_NAME,
    url: `${root}/`,
    logo: `${root}/logo.svg`,
    image: `${root}${OG_IMAGE.url}`,
    email: clean(s?.email),
    telephone: phoneE164(s?.hotline),
    legalName: (l === 'vi' ? clean(s?.legalNameVi) : undefined) ?? clean(s?.legalName),
    taxID: clean(s?.taxCode),
    address: postalAddress(s?.address),
    areaServed: servedAreas(l),
    openingHoursSpecification: hours
      ? {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: hours.days,
          opens: hours.opens,
          closes: hours.closes,
        }
      : undefined,
    sameAs: sameAs.length ? sameAs.map((u) => u.trim()) : undefined,
  };
  // Bỏ hẳn ô rỗng khỏi object, không để key mang giá trị undefined.
  return Object.fromEntries(Object.entries(ld).filter(([, v]) => v !== undefined)) as Partial<
    typeof ld
  >;
}

/** JSON cho thẻ <script type="application/ld+json">, chặn "</script>" trong chữ. */
export const jsonLdScript = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');

export interface Crumb {
  name: string;
  path: string;
}

/** BreadcrumbList (SPEC R13): Home rồi các bậc trong `trail`; địa chỉ tuyệt đối. */
export function breadcrumbJsonLd(trail: Crumb[], siteUrl: string, l: Locale = 'en') {
  const root = siteUrl.replace(/\/+$/, '');
  const home = { name: l === 'vi' ? 'Trang chủ' : 'Home', path: PAGE_PATHS.home[l] };
  const items = [home, ...trail];
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: root + c.path,
    })),
  };
}

/** Giá thuê thấp nhất trong bảng giá (VND/m²/tháng, chưa VAT); chưa có bảng thì null. */
export function lowestRate(table: WarehousePriceTable | null): number | null {
  const rates = (table?.tiers ?? []).flatMap((t) => t.rates).filter((r) => r > 0);
  return rates.length ? Math.min(...rates) : null;
}

interface ServiceInput {
  name: string;
  serviceType: string;
  path: string;
  description: string;
  /** Giá từ, VND/m²/tháng chưa VAT (chỉ dịch vụ kho). */
  priceFrom?: number | null;
  /**
   * Trang từng kho (SPEC R20 mục 3): dòng khu vực đang hiện trên trang. Kho là của chủ kho đối tác
   * nên chỉ là nơi có dịch vụ, không khai chi nhánh hay LocalBusiness của WingX.
   */
  place?: string | null;
}

/** Schema Service cho trang dịch vụ (SPEC R13), trỏ về Organization qua @id. */
export function serviceJsonLd(s: ServiceInput, siteUrl: string, l: Locale = 'en') {
  const root = siteUrl.replace(/\/+$/, '');
  const place = clean(s.place);
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: s.name,
    serviceType: s.serviceType,
    url: root + s.path,
    description: s.description,
    inLanguage: l,
    provider: { '@id': orgId(root) },
    areaServed: place ? { '@type': 'Place', name: place } : servedAreas(l),
    ...(s.priceFrom
      ? {
          offers: {
            '@type': 'Offer',
            priceCurrency: 'VND',
            priceSpecification: {
              '@type': 'UnitPriceSpecification',
              minPrice: s.priceFrom,
              priceCurrency: 'VND',
              unitText: 'm² per month',
              valueAddedTaxIncluded: false,
            },
          },
        }
      : {}),
  };
}
