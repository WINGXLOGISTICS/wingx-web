import { describe, expect, it } from 'vitest';
import {
  articleJsonLd,
  jsonLdScript,
  OG_IMAGE,
  pageMeta,
  postOgImage,
  siteDescription,
  warehouseOgImage,
} from './seo';

// SPEC R8 Đợt 1, mục 1 và 2: thẻ chia sẻ link và tiêu đề trang chủ.

describe('pageMeta', () => {
  it('trang thường: tiêu đề theo mẫu, og:title đủ tên web, đủ thẻ chia sẻ', () => {
    const m = pageMeta({ title: 'About us', description: 'We run the service.', path: '/about/' });
    expect(m.title).toBe('About us');
    expect(m.description).toBe('We run the service.');
    expect(m.alternates).toEqual({ canonical: '/about/' });
    expect(m.openGraph).toEqual({
      title: 'About us | WingX Logistics',
      description: 'We run the service.',
      url: '/about/',
      type: 'website',
      siteName: 'WingX Logistics',
      locale: 'en_US',
      images: [OG_IMAGE],
    });
    expect(m.twitter).toEqual({
      card: 'summary_large_image',
      title: 'About us | WingX Logistics',
      description: 'We run the service.',
      images: [OG_IMAGE],
    });
  });

  it('trang chủ: tiêu đề đầy đủ, không ghép mẫu', () => {
    const m = pageMeta({
      title: 'Warehouse & transport in Ho Chi Minh City | WingX Logistics',
      absoluteTitle: true,
      description: siteDescription,
      path: '/',
    });
    expect(m.title).toEqual({
      absolute: 'Warehouse & transport in Ho Chi Minh City | WingX Logistics',
    });
    expect(m.openGraph?.title).toBe('Warehouse & transport in Ho Chi Minh City | WingX Logistics');
    expect(
      'Warehouse & transport in Ho Chi Minh City | WingX Logistics'.length,
    ).toBeLessThanOrEqual(60);
  });

  it('dùng ảnh riêng khi có', () => {
    const image = { url: 'https://cdn.sanity.io/x.jpg', width: 1200, height: 630, alt: 'Dock' };
    const m = pageMeta({ title: 'A', description: 'B', path: '/a/', image });
    expect(m.openGraph?.images).toEqual([image]);
    expect(m.twitter?.images).toEqual([image]);
  });
});

describe('ảnh chung', () => {
  it('1200×630, có alt', () => {
    expect(OG_IMAGE).toMatchObject({ url: '/og.png', width: 1200, height: 630 });
    expect(OG_IMAGE.alt.length).toBeGreaterThan(10);
  });
});

describe('warehouseOgImage', () => {
  const cdn = 'https://cdn.sanity.io/images/p/production/abc-1200x1600.jpg';

  it('ảnh Sanity: cắt 1200×630, alt của ảnh', () => {
    expect(warehouseOgImage([{ url: cdn, alt: 'Loading dock' }], 'An Suong')).toEqual({
      url: `${cdn}?w=1200&h=630&fit=crop&auto=format&q=80`,
      width: 1200,
      height: 630,
      alt: 'Loading dock',
    });
  });

  it('ảnh không có alt: alt theo tên kho', () => {
    expect(warehouseOgImage([{ url: cdn, alt: '' }], 'An Suong').alt).toBe(
      'An Suong warehouse, WingX Logistics',
    );
  });

  it('không có ảnh, hoặc ảnh không phải Sanity: dùng ảnh chung', () => {
    expect(warehouseOgImage([], 'An Suong')).toBe(OG_IMAGE);
    expect(warehouseOgImage([{ url: '/local.jpg', alt: 'x' }], 'An Suong')).toBe(OG_IMAGE);
  });
});

// SPEC R9: ảnh chia sẻ của bài là ảnh bìa.
describe('postOgImage', () => {
  it('ảnh bìa Sanity cắt 1200×630, alt lấy từ ảnh bìa', () => {
    const img = postOgImage(
      {
        url: 'https://cdn.sanity.io/images/p/production/c.jpg',
        alt: 'Racks',
      },
      'Post',
    );
    expect(img).toEqual({
      url: 'https://cdn.sanity.io/images/p/production/c.jpg?w=1200&h=630&fit=crop&auto=format&q=80',
      width: 1200,
      height: 630,
      alt: 'Racks',
    });
  });

  it('không có ảnh bìa Sanity thì dùng ảnh chung', () => {
    expect(postOgImage(null, 'Post')).toBe(OG_IMAGE);
  });
});

// SPEC R9: mỗi bài có schema Article.
describe('articleJsonLd', () => {
  const ld = articleJsonLd(
    {
      title: 'HCMC warehouses are 99.1% full',
      description: 'What to do before Tet.',
      slug: 'hcmc-full',
      publishedAt: '2026-12-18',
      cover: { url: 'https://cdn.sanity.io/images/p/production/c.jpg', alt: 'Racks' },
    },
    'https://wingx-logistics.vn/',
  );

  it('đủ trường Google cần, địa chỉ tuyệt đối', () => {
    expect(ld).toEqual({
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: 'HCMC warehouses are 99.1% full',
      description: 'What to do before Tet.',
      datePublished: '2026-12-18',
      mainEntityOfPage: 'https://wingx-logistics.vn/blog/hcmc-full/',
      image: [
        'https://cdn.sanity.io/images/p/production/c.jpg?w=1200&h=630&fit=crop&auto=format&q=80',
      ],
      author: {
        '@type': 'Organization',
        name: 'WingX Logistics',
        url: 'https://wingx-logistics.vn/',
      },
      publisher: {
        '@type': 'Organization',
        name: 'WingX Logistics',
        logo: { '@type': 'ImageObject', url: 'https://wingx-logistics.vn/logo.svg' },
      },
    });
  });

  it('không có ảnh bìa thì dùng ảnh chia sẻ chung, địa chỉ tuyệt đối', () => {
    const noCover = articleJsonLd(
      { title: 'T', description: 'D', slug: 's', publishedAt: '2026-12-18', cover: null },
      'https://wingx-logistics.vn',
    );
    expect(noCover.image).toEqual(['https://wingx-logistics.vn/og.png']);
  });

  it('jsonLdScript chặn </script> trong chữ', () => {
    expect(jsonLdScript({ a: '</script><x>' })).toBe('{"a":"\\u003c/script>\\u003cx>"}');
  });
});
