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

interface PageMetaInput {
  /** Tên trang; ghép thành "<title> | WingX Logistics" trừ khi absoluteTitle. */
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
  const fullTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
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
  taxCode: string | null;
  address: string | null;
  linkedinUrl: string | null;
  facebookUrl: string | null;
  gbpUrl: string | null;
}

export const orgId = (root: string) => `${root}/#organization`;

/** Chữ một dòng, bỏ khoảng trắng thừa; rỗng thì undefined để JSON bỏ ô đó. */
const clean = (v: string | null | undefined) => v?.replace(/\s+/g, ' ').trim() || undefined;

/**
 * Schema Organization ở trang chủ (SPEC R11): WingX là ai, lấy từ siteSettings.
 * Ô trống thì bỏ. Không có alternateName (Nhi bỏ tên cũ, 19/12/2026).
 */
export function organizationJsonLd(s: OrgSettings | null, siteUrl: string) {
  const root = siteUrl.replace(/\/+$/, '');
  const address = clean(s?.address);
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
    telephone: clean(s?.hotline),
    legalName: clean(s?.legalName),
    taxID: clean(s?.taxCode),
    address: address && { '@type': 'PostalAddress', streetAddress: address, addressCountry: 'VN' },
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
}

/** Schema Service cho trang dịch vụ (SPEC R13), trỏ về Organization qua @id. */
export function serviceJsonLd(s: ServiceInput, siteUrl: string, l: Locale = 'en') {
  const root = siteUrl.replace(/\/+$/, '');
  const areas = l === 'vi' ? ['TP. Hồ Chí Minh', 'Đồng Nai'] : ['Ho Chi Minh City', 'Dong Nai'];
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: s.name,
    serviceType: s.serviceType,
    url: root + s.path,
    description: s.description,
    inLanguage: l,
    provider: { '@id': orgId(root) },
    areaServed: [
      { '@type': 'City', name: areas[0] },
      { '@type': 'AdministrativeArea', name: areas[1] },
    ],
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
