import { describe, expect, it } from 'vitest';
import {
  articleJsonLd,
  brandedTitle,
  breadcrumbJsonLd,
  lowestRate,
  serviceJsonLd,
  jsonLdScript,
  OG_IMAGE,
  organizationJsonLd,
  pageMeta,
  phoneE164,
  postalAddress,
  postOgImage,
  siteDescription,
  warehouseOgImage,
} from './seo';

// SPEC R8 Đợt 1, mục 1 và 2: thẻ chia sẻ link và tiêu đề trang chủ.

describe('pageMeta: hai ngôn ngữ (SPEC R14 mục 5)', () => {
  const both = { canonical: '/gioi-thieu/' };
  it('có trang tương ứng: hreflang en, vi và x-default trỏ bản tiếng Việt (SPEC R18 mục 2)', () => {
    const en = pageMeta({
      title: 'About',
      description: 'd',
      path: '/en/about/',
      counterpart: '/gioi-thieu/',
    });
    expect(en.alternates).toEqual({
      canonical: '/en/about/',
      languages: { en: '/en/about/', vi: '/gioi-thieu/', 'x-default': '/gioi-thieu/' },
    });
    const vi = pageMeta({
      title: 'Giới thiệu',
      description: 'd',
      path: '/gioi-thieu/',
      counterpart: '/en/about/',
    });
    expect(vi.alternates).toEqual({
      ...both,
      languages: { en: '/en/about/', vi: '/gioi-thieu/', 'x-default': '/gioi-thieu/' },
    });
  });

  it('trang tiếng Việt: og:locale vi_VN, canonical trỏ chính nó', () => {
    const vi = pageMeta({
      title: 'Giới thiệu',
      description: 'd',
      path: '/gioi-thieu/',
      counterpart: null,
    });
    expect(vi.alternates).toEqual(both);
    expect(vi.openGraph).toMatchObject({ locale: 'vi_VN', url: '/gioi-thieu/' });
  });

  it('không truyền counterpart thì tự tìm trong bảng địa chỉ; chưa có bản vi thì không có hreflang', () => {
    expect(pageMeta({ title: 'A', description: 'd', path: '/en/about/' }).alternates).toEqual({
      canonical: '/en/about/',
      languages: { en: '/en/about/', vi: '/gioi-thieu/', 'x-default': '/gioi-thieu/' },
    });
    // Bài chưa có bản dịch: không có hreflang.
    expect(
      pageMeta({ title: 'A', description: 'd', path: '/en/blog/only-en/' }).alternates,
    ).toEqual({
      canonical: '/en/blog/only-en/',
    });
  });
});

describe('pageMeta', () => {
  it('trang thường: tiêu đề theo mẫu, og:title đủ tên web, đủ thẻ chia sẻ', () => {
    const m = pageMeta({
      title: 'About us',
      description: 'We run the service.',
      path: '/en/about/',
    });
    expect(m.title).toBe('About us');
    expect(m.description).toBe('We run the service.');
    expect(m.alternates).toEqual({
      canonical: '/en/about/',
      languages: { en: '/en/about/', vi: '/gioi-thieu/', 'x-default': '/gioi-thieu/' },
    });
    expect(m.openGraph).toEqual({
      title: 'About us | WingX Logistics',
      description: 'We run the service.',
      url: '/en/about/',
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

  // SPEC R20 mục 4: tiêu đề bài dài thì bỏ đuôi tên web để Google không cắt chữ.
  it('ghép đuôi mà quá 65 ký tự thì bỏ đuôi, og và twitter theo cùng tiêu đề', () => {
    const at65 = 'a'.repeat(65 - ' | WingX Logistics'.length);
    expect(brandedTitle(at65)).toBe(`${at65} | WingX Logistics`);
    expect(brandedTitle(`${at65}a`)).toBe(`${at65}a`);

    const long = 'How to choose a warehouse by product type in Vietnam';
    const m = pageMeta({ title: long, description: 'd', path: '/en/blog/x/' });
    expect(m.title).toEqual({ absolute: long });
    expect(m.openGraph?.title).toBe(long);
    expect(m.twitter?.title).toBe(long);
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
describe('articleJsonLd: dateModified (SPEC R16 mục 7)', () => {
  const base = {
    title: 'T',
    description: 'D',
    slug: 's',
    publishedAt: '2026-12-18',
    cover: null,
  };
  it('có ngày cập nhật thì dùng ngày cập nhật, không thì ngày đăng', () => {
    const site = 'https://wingx-logistics.vn';
    expect(articleJsonLd({ ...base, updatedAt: '2026-12-22' }, site).dateModified).toBe(
      '2026-12-22',
    );
    expect(articleJsonLd({ ...base, updatedAt: null }, site).dateModified).toBe('2026-12-18');
  });
});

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
      dateModified: '2026-12-18',
      mainEntityOfPage: 'https://wingx-logistics.vn/en/blog/hcmc-full/',
      inLanguage: 'en',
      image: [
        'https://cdn.sanity.io/images/p/production/c.jpg?w=1200&h=630&fit=crop&auto=format&q=80',
      ],
      // SPEC R11: trỏ về cùng một Organization của trang chủ.
      author: { '@id': 'https://wingx-logistics.vn/#organization' },
      publisher: { '@id': 'https://wingx-logistics.vn/#organization' },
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

// SPEC R11: khai báo WingX là ai, lấy từ siteSettings trong Sanity.
describe('organizationJsonLd', () => {
  const full = {
    email: 'info@wingx-logistics.vn',
    hotline: '0389001004',
    legalName: 'WINGX INVESTMENT JOINT STOCK COMPANY',
    taxCode: ' 0319776319 ',
    address: '22C Dong Xoai, Tan Binh Ward,\nHo Chi Minh City, Vietnam',
    linkedinUrl: 'https://www.linkedin.com/company/wingx-logistics/',
    facebookUrl: 'https://www.facebook.com/wingxlogistics/',
    gbpUrl: 'https://maps.app.goo.gl/abc',
  };

  it('đủ ô, địa chỉ tuyệt đối, một @id dùng chung', () => {
    expect(organizationJsonLd(full, 'https://wingx-logistics.vn/')).toEqual({
      '@context': 'https://schema.org',
      '@type': ['Organization', 'LocalBusiness'],
      '@id': 'https://wingx-logistics.vn/#organization',
      name: 'WingX Logistics',
      url: 'https://wingx-logistics.vn/',
      logo: 'https://wingx-logistics.vn/logo.svg',
      image: 'https://wingx-logistics.vn/og.png',
      email: 'info@wingx-logistics.vn',
      telephone: '+84389001004',
      legalName: 'WINGX INVESTMENT JOINT STOCK COMPANY',
      taxID: '0319776319',
      address: {
        '@type': 'PostalAddress',
        streetAddress: '22C Dong Xoai, Tan Binh Ward',
        addressLocality: 'Ho Chi Minh City',
        addressCountry: 'VN',
      },
      areaServed: [
        { '@type': 'City', name: 'Ho Chi Minh City' },
        { '@type': 'AdministrativeArea', name: 'Dong Nai' },
      ],
      sameAs: [
        'https://www.linkedin.com/company/wingx-logistics/',
        'https://www.facebook.com/wingxlogistics/',
        'https://maps.app.goo.gl/abc',
      ],
    });
  });

  it('ô trống thì bỏ, không để chữ giữ chỗ', () => {
    const ld = organizationJsonLd(
      { ...full, hotline: null, legalName: '  ', taxCode: null, address: null, gbpUrl: null },
      'https://wingx-logistics.vn',
    );
    expect(ld).not.toHaveProperty('telephone');
    expect(ld).not.toHaveProperty('legalName');
    expect(ld).not.toHaveProperty('taxID');
    expect(ld).not.toHaveProperty('address');
    expect(ld.sameAs).toHaveLength(2);
  });

  it('sameAs chỉ nhận link https; không có link nào thì bỏ', () => {
    const ld = organizationJsonLd(
      { ...full, linkedinUrl: 'http://x.com', facebookUrl: 'javascript:alert(1)', gbpUrl: null },
      'https://wingx-logistics.vn',
    );
    expect(ld).not.toHaveProperty('sameAs');
  });

  it('chưa có siteSettings thì vẫn có tên, web, logo', () => {
    expect(organizationJsonLd(null, 'https://wingx-logistics.vn')).toEqual({
      '@context': 'https://schema.org',
      '@type': ['Organization', 'LocalBusiness'],
      '@id': 'https://wingx-logistics.vn/#organization',
      name: 'WingX Logistics',
      url: 'https://wingx-logistics.vn/',
      logo: 'https://wingx-logistics.vn/logo.svg',
      image: 'https://wingx-logistics.vn/og.png',
      areaServed: [
        { '@type': 'City', name: 'Ho Chi Minh City' },
        { '@type': 'AdministrativeArea', name: 'Dong Nai' },
      ],
    });
  });

  // SPEC R20 mục 3.
  it('bản Việt: tên pháp nhân, thành phố và khu vực tiếng Việt; chưa có tên Việt thì dùng tên Anh', () => {
    const root = 'https://wingx-logistics.vn';
    const viSettings = {
      ...full,
      legalNameVi: 'Công ty Cổ phần Đầu tư WingX',
      address: '22C Đồng Xoài, Phường Tân Bình, Thành phố Hồ Chí Minh, Việt Nam',
    };
    expect(organizationJsonLd(viSettings, root, 'vi')).toMatchObject({
      legalName: 'Công ty Cổ phần Đầu tư WingX',
      address: {
        streetAddress: '22C Đồng Xoài, Phường Tân Bình',
        addressLocality: 'Thành phố Hồ Chí Minh',
      },
      areaServed: [{ name: 'TP. Hồ Chí Minh' }, { name: 'Đồng Nai' }],
    });
    expect(organizationJsonLd(viSettings, root, 'en').legalName).toBe(full.legalName);
    expect(organizationJsonLd(full, root, 'vi').legalName).toBe(full.legalName);
  });

  it('giờ mở cửa chỉ có khi đã cấp; không bao giờ có geo khi chưa kiểm được', () => {
    const root = 'https://wingx-logistics.vn';
    expect(organizationJsonLd(full, root)).not.toHaveProperty('openingHoursSpecification');
    expect(organizationJsonLd(full, root)).not.toHaveProperty('geo');
    const hours = { days: ['Monday', 'Saturday'], opens: '08:00', closes: '17:00' };
    expect(organizationJsonLd(full, root, 'en', hours).openingHoursSpecification).toEqual({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Saturday'],
      opens: '08:00',
      closes: '17:00',
    });
  });

  it('phoneE164: số trong nước đổi sang +84, số đã có mã nước giữ nguyên', () => {
    expect(phoneE164('0389 001 004')).toBe('+84389001004');
    expect(phoneE164('+84 389 001 004')).toBe('+84389001004');
    expect(phoneE164('')).toBeUndefined();
    expect(phoneE164(null)).toBeUndefined();
  });

  it('postalAddress: địa chỉ một phần thì không đoán thành phố', () => {
    expect(postalAddress('22C Dong Xoai')).toEqual({
      '@type': 'PostalAddress',
      streetAddress: '22C Dong Xoai',
      addressCountry: 'VN',
    });
    expect(postalAddress(' ')).toBeUndefined();
  });

  it('không có alternateName (Nhi bỏ tên cũ, 19/12/2026)', () => {
    expect(organizationJsonLd(full, 'https://wingx-logistics.vn')).not.toHaveProperty(
      'alternateName',
    );
  });

  it('chữ trong Sanity không thoát được khỏi thẻ script', () => {
    const html = jsonLdScript(
      organizationJsonLd(
        { ...full, legalName: 'A</script><script>x' },
        'https://wingx-logistics.vn',
      ),
    );
    expect(html).not.toContain('</script>');
  });
});

describe('breadcrumbJsonLd (SPEC R13)', () => {
  it('bắt đầu từ Home, địa chỉ tuyệt đối, đánh số từ 1', () => {
    expect(
      breadcrumbJsonLd(
        [
          { name: 'Warehouses', path: '/en/warehouse/' },
          { name: 'Song Than 3', path: '/en/warehouse/song-than-3/' },
        ],
        'https://wingx-logistics.vn/',
      ),
    ).toEqual({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://wingx-logistics.vn/en/' },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Warehouses',
          item: 'https://wingx-logistics.vn/en/warehouse/',
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: 'Song Than 3',
          item: 'https://wingx-logistics.vn/en/warehouse/song-than-3/',
        },
      ],
    });
  });
});

describe('lowestRate', () => {
  it('giá thấp nhất trong mọi bậc', () => {
    expect(
      lowestRate({
        durationBands: [1, 12],
        tiers: [
          { minArea: 50, rates: [191000, 175000] },
          { minArea: 1050, rates: [163000, 150000] },
        ],
      }),
    ).toBe(150000);
  });

  it('chưa có bảng giá thì null', () => {
    expect(lowestRate(null)).toBeNull();
    expect(lowestRate({ durationBands: [], tiers: [] })).toBeNull();
  });
});

describe('serviceJsonLd (SPEC R13)', () => {
  const base = {
    name: 'Warehousing',
    serviceType: 'Warehousing',
    path: '/en/warehouse/',
    description: 'Warehouses in Ho Chi Minh City and Dong Nai.',
  };

  it('trỏ về Organization, khu vực phục vụ, giá từ', () => {
    expect(serviceJsonLd({ ...base, priceFrom: 150000 }, 'https://wingx-logistics.vn')).toEqual({
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: 'Warehousing',
      serviceType: 'Warehousing',
      url: 'https://wingx-logistics.vn/en/warehouse/',
      description: 'Warehouses in Ho Chi Minh City and Dong Nai.',
      inLanguage: 'en',
      provider: { '@id': 'https://wingx-logistics.vn/#organization' },
      areaServed: [
        { '@type': 'City', name: 'Ho Chi Minh City' },
        { '@type': 'AdministrativeArea', name: 'Dong Nai' },
      ],
      offers: {
        '@type': 'Offer',
        priceCurrency: 'VND',
        priceSpecification: {
          '@type': 'UnitPriceSpecification',
          minPrice: 150000,
          priceCurrency: 'VND',
          unitText: 'm² per month',
          valueAddedTaxIncluded: false,
        },
      },
    });
  });

  // SPEC R20 mục 3: kho của chủ kho đối tác chỉ là nơi có dịch vụ.
  it('trang từng kho: khu vực là địa điểm đang hiện trên trang, không phải LocalBusiness', () => {
    const ld = serviceJsonLd(
      { ...base, place: 'Song Than 1 Industrial Park, Di An' },
      'https://wingx-logistics.vn',
    );
    expect(ld['@type']).toBe('Service');
    expect(ld.areaServed).toEqual({ '@type': 'Place', name: 'Song Than 1 Industrial Park, Di An' });
    expect(JSON.stringify(ld)).not.toContain('LocalBusiness');
  });

  it('không có giá thì bỏ offers', () => {
    expect(serviceJsonLd(base, 'https://wingx-logistics.vn')).not.toHaveProperty('offers');
    expect(
      serviceJsonLd({ ...base, priceFrom: null }, 'https://wingx-logistics.vn'),
    ).not.toHaveProperty('offers');
  });
});
