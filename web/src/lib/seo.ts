// Tiêu đề, mô tả và thẻ chia sẻ link (Open Graph) cho mọi trang. SPEC R8 Đợt 1, mục 1 và 2.
// Test: seo.test.ts.
import type { Metadata } from 'next';
import { SANITY_CDN } from './warehouse-view';

export const SITE_NAME = 'WingX Logistics';

export const siteDescription =
  'Warehousing and transport for SMEs in Ho Chi Minh City and Dong Nai. See warehouse prices instantly, or talk to a real person.';

export const homeTitle = 'Warehouse & transport in Ho Chi Minh City | WingX Logistics';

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
}

export function pageMeta({
  title,
  absoluteTitle = false,
  description,
  path,
  image = OG_IMAGE,
}: PageMetaInput): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: fullTitle,
      description,
      url: path,
      type: 'website',
      siteName: SITE_NAME,
      locale: 'en_US',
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
  cover: { url: string; alt: string } | null;
}

/** Schema Article cho trang bài (SPEC R9). Địa chỉ đều tuyệt đối. */
export function articleJsonLd(post: ArticleInput, siteUrl: string) {
  const root = siteUrl.replace(/\/+$/, '');
  const abs = (u: string) => (u.startsWith('http') ? u : root + u);
  const org = { '@type': 'Organization', name: SITE_NAME };
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.description,
    datePublished: post.publishedAt,
    mainEntityOfPage: `${root}/blog/${post.slug}/`,
    image: [abs(postOgImage(post.cover, post.title).url)],
    author: { ...org, url: `${root}/` },
    publisher: { ...org, logo: { '@type': 'ImageObject', url: `${root}/logo.svg` } },
  };
}

/** JSON cho thẻ <script type="application/ld+json">, chặn "</script>" trong chữ. */
export const jsonLdScript = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');
