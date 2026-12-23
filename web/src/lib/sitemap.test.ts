import { describe, expect, it } from 'vitest';
import { contentLastmod, postLastmod, sitemapUrls, withLanguages, withLastmod } from './sitemap';

describe('sitemapUrls', () => {
  it('8 trang chính + trang kho, có dấu / cuối, không có Tracking', () => {
    expect(sitemapUrls('https://wingx-logistics.vn', ['an-suong', 'long-duc'])).toEqual([
      'https://wingx-logistics.vn/en/',
      'https://wingx-logistics.vn/en/warehouse/',
      'https://wingx-logistics.vn/en/transport/',
      'https://wingx-logistics.vn/en/all-in-one/',
      'https://wingx-logistics.vn/en/about/',
      'https://wingx-logistics.vn/en/quote/',
      'https://wingx-logistics.vn/en/careers/',
      // SPEC R18 mục 3: trang Liên hệ; trang đã gửi, lỗi không có.
      'https://wingx-logistics.vn/en/contact/',
      'https://wingx-logistics.vn/en/warehouse/an-suong/',
      'https://wingx-logistics.vn/en/warehouse/long-duc/',
    ]);
  });

  it('có trang Privacy đã duyệt thì thêm /privacy/', () => {
    expect(sitemapUrls('https://wingx-logistics.vn', [], true)).toContain(
      'https://wingx-logistics.vn/en/privacy/',
    );
    expect(sitemapUrls('https://wingx-logistics.vn', [])).not.toContain(
      'https://wingx-logistics.vn/en/privacy/',
    );
  });

  it('Điều khoản và Khiếu nại chỉ có trong sitemap khi đã có ngày đăng (SPEC R21)', () => {
    const root = 'https://wingx-logistics.vn';
    const urls = sitemapUrls(root, [], false, undefined, [], true);
    expect(urls).toContain(`${root}/en/terms/`);
    expect(urls).toContain(`${root}/en/complaints/`);
    expect(sitemapUrls(root, []).join()).not.toMatch(/terms|complaints/);
  });

  it('vị trí đang Open có trang riêng; trang sent, error không có (SPEC R15)', () => {
    const urls = sitemapUrls('https://wingx-logistics.vn', [], false, undefined, [
      'marketing-intern',
    ]);
    expect(urls).toContain('https://wingx-logistics.vn/en/careers/marketing-intern/');
    expect(urls.filter((u) => u.includes('/en/careers/'))).toHaveLength(2);
  });

  it('bỏ dấu / thừa ở cuối địa chỉ gốc', () => {
    expect(sitemapUrls('https://wingx-logistics.vn/', [])[0]).toBe(
      'https://wingx-logistics.vn/en/',
    );
  });
});

// SPEC R9: mọi bài đều có trong sitemap.xml, kèm /blog/ và trang chủ đề.
describe('sitemapUrls: blog', () => {
  it('có bài: thêm /blog/, trang chủ đề và trang bài', () => {
    const urls = sitemapUrls('https://wingx-logistics.vn', [], false, {
      topics: ['market-news'],
      posts: ['hcmc-warehouses-full'],
    });
    expect(urls.slice(-3)).toEqual([
      'https://wingx-logistics.vn/en/blog/',
      'https://wingx-logistics.vn/en/blog/topic/market-news/',
      'https://wingx-logistics.vn/en/blog/hcmc-warehouses-full/',
    ]);
  });

  it('chưa có bài: không có link blog nào', () => {
    const urls = sitemapUrls('https://wingx-logistics.vn', [], false, { topics: [], posts: [] });
    expect(urls.some((u) => u.includes('/en/blog/'))).toBe(false);
  });
});

describe('withLastmod (SPEC R16 mục 7)', () => {
  const root = 'https://wingx-logistics.vn';
  const en = [
    { slug: 'a', publishedAt: '2026-12-18', updatedAt: '2026-12-22' },
    { slug: 'b', publishedAt: '2026-12-19' },
  ];
  const vi = [{ slug: 'a-vi', publishedAt: '2026-12-18', updatedAt: null }];

  it('trang bài có lastmod: ngày cập nhật, không có thì ngày đăng; mỗi bản ngôn ngữ riêng', () => {
    const dates = postLastmod(root, { en, vi });
    expect(dates).toEqual({
      [`${root}/en/blog/a/`]: '2026-12-22',
      [`${root}/en/blog/b/`]: '2026-12-19',
      [`${root}/blog/a-vi/`]: '2026-12-18',
    });
  });

  // SPEC R20 mục 4.
  it('trang kho, vị trí tuyển dụng, chính sách bảo mật: lần sửa cuối thật, cả hai ngôn ngữ', () => {
    expect(
      contentLastmod(`${root}/`, {
        warehouses: [
          { slug: 'an-suong', updatedAt: '2026-12-20T15:01:48Z' },
          { slug: 'long-duc', updatedAt: null },
        ],
        jobs: [{ slug: 'marketing-intern', updatedAt: '2026-12-20T07:09:55Z' }],
        privacyUpdatedAt: '2026-12-18',
        legalUpdatedAt: '2026-12-24',
      }),
    ).toEqual({
      [`${root}/en/warehouse/an-suong/`]: '2026-12-20',
      [`${root}/kho-bai/an-suong/`]: '2026-12-20',
      [`${root}/en/careers/marketing-intern/`]: '2026-12-20',
      [`${root}/tuyen-dung/marketing-intern/`]: '2026-12-20',
      [`${root}/en/privacy/`]: '2026-12-18',
      [`${root}/chinh-sach-bao-mat/`]: '2026-12-18',
      [`${root}/en/terms/`]: '2026-12-24',
      [`${root}/dieu-khoan-su-dung/`]: '2026-12-24',
      [`${root}/en/complaints/`]: '2026-12-24',
      [`${root}/khieu-nai/`]: '2026-12-24',
    });
  });

  it('chỉ gắn lastmod cho URL có ngày, URL khác giữ nguyên', () => {
    const entries = withLastmod(
      [{ url: `${root}/en/blog/a/` }, { url: `${root}/en/about/` }],
      postLastmod(root, { en, vi }),
    );
    expect(entries).toEqual([
      { url: `${root}/en/blog/a/`, lastModified: '2026-12-22' },
      { url: `${root}/en/about/` },
    ]);
  });
});

describe('withLanguages (SPEC R14 mục 5)', () => {
  const base = 'https://wingx-logistics.vn';
  const urls = [`${base}/en/`, `${base}/en/about/`, `${base}/en/warehouse/an-suong/`];

  it('chưa có bản tiếng Việt: giữ nguyên, không có alternates', () => {
    expect(withLanguages(urls, base, { viPages: new Set() })).toEqual(urls.map((url) => ({ url })));
  });

  it('có bản tiếng Việt: thêm URL /vi/, mỗi URL kèm đủ en, vi', () => {
    const out = withLanguages(urls, base, { viPages: new Set(['home', 'warehouse'] as const) });
    expect(out).toEqual([
      { url: `${base}/en/`, alternates: { languages: { en: `${base}/en/`, vi: `${base}/` } } },
      { url: `${base}/en/about/` },
      {
        url: `${base}/en/warehouse/an-suong/`,
        alternates: {
          languages: { en: `${base}/en/warehouse/an-suong/`, vi: `${base}/kho-bai/an-suong/` },
        },
      },
      { url: `${base}/`, alternates: { languages: { en: `${base}/en/`, vi: `${base}/` } } },
      {
        url: `${base}/kho-bai/an-suong/`,
        alternates: {
          languages: { en: `${base}/en/warehouse/an-suong/`, vi: `${base}/kho-bai/an-suong/` },
        },
      },
    ]);
  });
});
