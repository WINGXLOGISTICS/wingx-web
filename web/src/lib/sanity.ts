import { createClient } from '@sanity/client';
import { postTranslations, type PostSummary, type PostTranslations } from './blog';
import type { JobOpening } from './careers';
import type { BodyBlock } from './post-body';
import type { PrivacyPolicy } from './privacy';
import type { WarehousePriceTable } from '@wingx/pricing';
import { site } from './site';
import type { HubDistance, ServiceCode } from './warehouse-services';
import type { WarehouseSpecs, WarehouseStory } from './warehouse-story';
import type { Locale } from './i18n/locales';
import { localizeSiteData, type RawSiteData } from './i18n/localize';

// Đọc lúc build (trang tĩnh). Dataset công khai nên không cần token.
const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? 'zr3zhc01',
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET ?? 'production',
  apiVersion: '2025-01-01',
  useCdn: false,
  perspective: 'published',
});

export interface MapWarehouse {
  code: string;
  name: string;
  slug: string;
  region: string;
  /** Khu vực ngắn cho ô chọn kho, ví dụ "Di An". */
  locality: string | null;
  short: string | null;
  dangerousGoods: boolean;
}

export interface WarehousePhoto {
  url: string;
  alt: string;
  width: number;
  height: number;
}

export interface WarehouseService {
  name: string;
  code: string | null;
}

/** Đủ dữ liệu cho trang Kho và Chi tiết kho. Trường nào trống trong Sanity thì là null. */
export interface Warehouse extends MapWarehouse {
  area: string | null;
  mapUrl: string | null;
  photos: WarehousePhoto[];
  fire: string | null;
  security: string | null;
  loading: string | null;
  cargo: string | null;
  systems: string | null;
  cargoTypes: string[];
  /** Chỉ có khi Sanity có cả số và ngày (quy tắc số liệu). */
  availableArea: number | null;
  /** Ngày kiểm tra diện tích trống, dạng 2026-12-18. */
  availableAreaAsOf: string | null;
  /** Ô "Khoảng cách" (SPEC R13 mục 5), ví dụ "25 km to Cat Lai port". */
  distances: string[] | null;
  services: WarehouseService[];
  note: string | null;
  /** SPEC R18 mục 17: mã dịch vụ (nhãn, bộ lọc). Dữ liệu cũ chưa có ô thì []. */
  serviceTags: ServiceCode[];
  /** SPEC R18 mục 16: khoảng cách tới 4 điểm. Chỉ có khi Sanity có ngày đo. */
  hubDistances: HubDistance[];
  /** Nguồn đo theo ngôn ngữ trang. Null khi không có khoảng cách. */
  distancesSource: string | null;
  /** Ngày đo khoảng cách, dạng 2026-12-21. Null khi không có khoảng cách. */
  distancesAsOf: string | null;
  /** SPEC R18 mục 19: thời gian thuê tối thiểu (tháng). */
  minLeaseMonths: number | null;
  /** SPEC R18 mục 17: diện tích viết bằng chữ, ví dụ "Flexible to your needs". */
  areaNote: string | null;
  /** SPEC R23: phần giới thiệu riêng. Chưa có tiêu đề trong Sanity thì null. */
  story: WarehouseStory | null;
  /** SPEC R23: mô tả trên Google viết riêng, thay câu dựng tự động. */
  seoDescription: string | null;
  /** SPEC R25: dòng lớn đầu trang kho. Trống thì trang dùng tên kho. */
  pageHeading: string | null;
  /** SPEC R25: câu mở đầu ngay dưới dòng lớn. */
  pageIntro: string | null;
  /** SPEC R23: thông số kho (lib/warehouse-story.ts, warehouseSpecs). */
  specs: WarehouseSpecs | null;
  /** Lần sửa cuối trong Sanity, cho lastmod ở sitemap (SPEC R20 mục 4). */
  updatedAt?: string | null;
}

export interface TransportService {
  name: string;
  code: string;
  status: 'live' | 'soon';
  summary: string | null;
  coverage: string | null;
  vehicle: string | null;
  pricing: string | null;
  bestFor: string | null;
  icon: string;
}

/** Số liệu có nguồn và ngày trong Sanity (nguồn, ngày không hiện trên trang). */
export interface Stat {
  page: string;
  value: number;
  unit: string | null;
  label: string;
}

export interface SiteSettings {
  email: string;
  hotline: string | null;
  legalName: string | null;
  /** Tên pháp nhân tiếng Việt (SPEC R18 mục 5). */
  legalNameVi?: string | null;
  taxCode: string | null;
  address: string | null;
  headOffice: string | null;
  transportLicence: string | null;
  linkedinUrl: string | null;
  facebookUrl: string | null;
  /** Link Google Business Profile (SPEC R11). */
  gbpUrl: string | null;
}

export interface SiteData {
  warehouses: Warehouse[];
  priceTable: WarehousePriceTable | null;
  transportServices: TransportService[];
  stats: Stat[];
  settings: SiteSettings | null;
  privacy: PrivacyPolicy | null;
  /** Bài blog đã Publish của ngôn ngữ đang dựng (SPEC R9, R14). */
  posts: PostSummary[];
  /** Vị trí tuyển dụng đang "Open", mới đăng trước (SPEC R15). */
  jobs: JobOpening[];
}

// Bài blog đã Publish, cả hai ngôn ngữ (SPEC R9, R14). Mỗi trang lọc theo ngôn ngữ của trang.
const POST_FILTER =
  '_type == "post" && language in ["en", "vi"] && defined(slug.current) && defined(publishedAt)';
const POST_SUMMARY = `title, "slug": slug.current, description, publishedAt, topic, language,
    updatedAt, series, seriesPart,
    "translation": translation->slug.current,
    "cover": select(defined(coverImage.asset) => {
      "url": coverImage.asset->url, "alt": coverImage.alt, "credit": coverImage.credit,
      "width": coverImage.asset->metadata.dimensions.width,
      "height": coverImage.asset->metadata.dimensions.height
    }, null),
    "text": coalesce(pt::text(body), ""),
    "recommended": coalesce(recommended[]->slug.current, [])`;

const query = `{
  "warehouses": *[_type == "warehouse" && defined(slug.current)] | order(order asc) {
    _id, code, name, "slug": slug.current, region, locality, short,
    "dangerousGoods": coalesce(dangerousGoods, false),
    area, mapUrl, fire, security, loading, cargo, systems, note,
    "cargoTypes": coalesce(cargoTypes, []),
    "availableArea": select(defined(availableAreaAsOf) => availableArea, null),
    "availableAreaAsOf": select(defined(availableArea) => availableAreaAsOf, null),
    distances,
    serviceTags, hubDistances[]{ target, km }, distancesSource, distancesAsOf, minLeaseMonths, areaNote, "updatedAt": _updatedAt,
    storyTitle, storyIntro, storySections[]{ heading, body }, seoDescription, pageHeading, pageIntro,
    "readMore": readMore[defined(@->publishedAt)]->{
      "slug": slug.current, title, language,
      "translation": select(defined(translation->publishedAt) => translation->{ "slug": slug.current, title }, null)
    },
    specs{ stackHeight, floorLoad, dockDoors, racking, receivingHours, "asOf": select(defined(source) => asOf, null) },
    "services": coalesce(services[]{ name, code }, []),
    "photos": coalesce(photos[defined(asset)]{
      alt,
      "url": asset->url,
      "width": asset->metadata.dimensions.width,
      "height": asset->metadata.dimensions.height
    }, [])
  },
  "priceTable": *[_id == "warehousePriceTable" && defined(confirmedAt)][0]{ durationBands, "tiers": tiers[]{ minArea, maxArea, rates } },
  "transportServices": *[_type == "transportService" && defined(icon)] | order(order asc) {
    _id, name, code, "status": coalesce(status, "live"), summary, coverage, vehicle, pricing, bestFor, icon
  },
  "stats": *[_type == "stat" && defined(source) && defined(asOf) && defined(value)] | order(order asc) {
    _id, page, value, unit, label
  },
  "privacy": *[_id == "privacyPolicy"][0]{ updatedAt, approvedAt, "sections": coalesce(sections[]{ heading, body }, []) },
  "posts": *[${POST_FILTER}] | order(publishedAt desc) {
    ${POST_SUMMARY}
  },
  "jobs": *[_type == "jobOpening" && status == "open" && defined(slug.current) && defined(postedAt)] | order(postedAt desc, title asc) {
    title, subtitle, "slug": slug.current, team, employmentType, experience, pay, hours, workMode, summary, about,
    "duties": coalesce(duties, []), "requirements": coalesce(requirements, []),
    "niceToHave": coalesce(niceToHave, []), "benefits": coalesce(benefits, []), postedAt, "updatedAt": _updatedAt
  },
  "settings": *[_id == "siteSettings"][0]{ email, hotline, legalName, legalNameVi, taxCode, address, headOffice, transportLicence, linkedinUrl, facebookUrl, gbpUrl }
}`;

async function fetchRaw(): Promise<RawSiteData> {
  // Chỉ cho test và xem thử ở máy: dữ liệu mẫu, giá lấy từ mockup, chưa phải giá đã duyệt.
  if (process.env.WINGX_FIXTURE === 'home') {
    if (site.env !== 'local') throw new Error('WINGX_FIXTURE chỉ dùng ở máy (SITE_ENV=local).');
    const fixture = await import('../../../tests/fixtures/home.json');
    // 11 bài tiếng Anh thêm cho test "Xem thêm" và "Most read" (SPEC R16).
    const { extraPosts } = await import('../../../tests/fixtures/blog-extra');
    const data = fixture.default as unknown as RawSiteData;
    return { ...data, posts: [...data.posts, ...(extraPosts as unknown as PostSummary[])] };
  }
  return client.fetch<RawSiteData>(query);
}

/** Ô đã báo thiếu bản tiếng Việt, để mỗi ô chỉ in một lần trong log build. */
const reported = new Set<string>();

/**
 * Mọi dữ liệu Sanity của web theo ngôn ngữ, đọc lúc build. Ô chưa có bản tiếng Việt thì dùng
 * tạm bản tiếng Anh và in tên ô ra log build để bổ sung trong Studio (SPEC R14 mục 4).
 */
export async function getSiteData(locale: Locale = 'en'): Promise<SiteData> {
  const raw = await fetchRaw();
  const { data, missing } = localizeSiteData(
    { ...raw, posts: raw.posts.filter((p) => (p.language ?? 'en') === locale) },
    locale,
  );
  const fresh = missing.filter((m) => !reported.has(m));
  if (fresh.length > 0) {
    fresh.forEach((m) => reported.add(m));
    console.warn(`i18n: ${fresh.length} ô Sanity chưa có bản tiếng Việt: ${fresh.join(', ')}`);
  }
  return data;
}

export interface PostSource {
  title: string;
  publisher: string;
  date: string | null;
  url: string | null;
}

export interface Post extends PostSummary {
  body: BodyBlock[];
  sources: PostSource[];
}

const postQuery = `*[${POST_FILTER} && language == $lang && slug.current == $slug][0]{
  ${POST_SUMMARY},
  "body": coalesce(body[]{
    ...,
    _type in ["figure", "card"] => {
      "image": select(defined(image.asset) => {
        "url": image.asset->url,
        "width": image.asset->metadata.dimensions.width,
        "height": image.asset->metadata.dimensions.height
      }, null)
    }
  }, []),
  "sources": coalesce(sources[]{ title, publisher, date, url }, [])
}`;

/**
 * Bản dịch của mọi bài, đủ hai chiều: "en:slug" → slug bản vi, "vi:slug" → slug bản en.
 * Dùng cho nút EN | VI, hreflang và sitemap (SPEC R14 mục 7).
 */
export async function getPostTranslations(): Promise<PostTranslations> {
  const { posts } = await fetchRaw();
  return postTranslations(posts);
}

/** Một bài đủ nội dung, cho trang bài. Không có thì null. */
export async function getPost(slug: string, locale: Locale = 'en'): Promise<Post | null> {
  if (process.env.WINGX_FIXTURE === 'home') {
    const { posts } = await getSiteData(locale);
    return ((posts as Post[]).find((p) => p.slug === slug) ?? null) as Post | null;
  }
  return client.fetch<Post | null>(postQuery, { slug, lang: locale });
}
