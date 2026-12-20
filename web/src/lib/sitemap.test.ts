import { describe, expect, it } from 'vitest';
import { postLastmod, sitemapUrls, withLanguages, withLastmod } from './sitemap';

describe('sitemapUrls', () => {
  it('7 trang chính + trang kho, có dấu / cuối, không có Tracking', () => {
    expect(sitemapUrls('https://wingx-logistics.vn', ['an-suong', 'long-duc'])).toEqual([
      'https://wingx-logistics.vn/',
      'https://wingx-logistics.vn/warehouse/',
      'https://wingx-logistics.vn/transport/',
      'https://wingx-logistics.vn/all-in-one/',
      'https://wingx-logistics.vn/about/',
      'https://wingx-logistics.vn/quote/',
      'https://wingx-logistics.vn/careers/',
      'https://wingx-logistics.vn/warehouse/an-suong/',
      'https://wingx-logistics.vn/warehouse/long-duc/',
    ]);
  });

  it('có trang Privacy đã duyệt thì thêm /privacy/', () => {
    expect(sitemapUrls('https://wingx-logistics.vn', [], true)).toContain(
      'https://wingx-logistics.vn/privacy/',
    );
    expect(sitemapUrls('https://wingx-logistics.vn', [])).not.toContain(
      'https://wingx-logistics.vn/privacy/',
    );
  });

  it('vị trí đang Open có trang riêng; trang sent, error không có (SPEC R15)', () => {
    const urls = sitemapUrls('https://wingx-logistics.vn', [], false, undefined, [
      'marketing-intern',
    ]);
    expect(urls).toContain('https://wingx-logistics.vn/careers/marketing-intern/');
    expect(urls.filter((u) => u.includes('/careers/'))).toHaveLength(2);
  });

  it('bỏ dấu / thừa ở cuối địa chỉ gốc', () => {
    expect(sitemapUrls('https://wingx-logistics.vn/', [])[0]).toBe('https://wingx-logistics.vn/');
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
      'https://wingx-logistics.vn/blog/',
      'https://wingx-logistics.vn/blog/topic/market-news/',
      'https://wingx-logistics.vn/blog/hcmc-warehouses-full/',
    ]);
  });

  it('chưa có bài: không có link blog nào', () => {
    const urls = sitemapUrls('https://wingx-logistics.vn', [], false, { topics: [], posts: [] });
    expect(urls.some((u) => u.includes('/blog/'))).toBe(false);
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
      [`${root}/blog/a/`]: '2026-12-22',
      [`${root}/blog/b/`]: '2026-12-19',
      [`${root}/vi/blog/a-vi/`]: '2026-12-18',
    });
  });

  it('chỉ gắn lastmod cho URL có ngày, URL khác giữ nguyên', () => {
    const entries = withLastmod(
      [{ url: `${root}/blog/a/` }, { url: `${root}/about/` }],
      postLastmod(root, { en, vi }),
    );
    expect(entries).toEqual([
      { url: `${root}/blog/a/`, lastModified: '2026-12-22' },
      { url: `${root}/about/` },
    ]);
  });
});

describe('withLanguages (SPEC R14 mục 5)', () => {
  const base = 'https://wingx-logistics.vn';
  const urls = [`${base}/`, `${base}/about/`, `${base}/warehouse/an-suong/`];

  it('chưa có bản tiếng Việt: giữ nguyên, không có alternates', () => {
    expect(withLanguages(urls, base, { viPages: new Set() })).toEqual(urls.map((url) => ({ url })));
  });

  it('có bản tiếng Việt: thêm URL /vi/, mỗi URL kèm đủ en, vi', () => {
    const out = withLanguages(urls, base, { viPages: new Set(['home', 'warehouse'] as const) });
    expect(out).toEqual([
      { url: `${base}/`, alternates: { languages: { en: `${base}/`, vi: `${base}/vi/` } } },
      { url: `${base}/about/` },
      {
        url: `${base}/warehouse/an-suong/`,
        alternates: {
          languages: { en: `${base}/warehouse/an-suong/`, vi: `${base}/vi/kho-bai/an-suong/` },
        },
      },
      { url: `${base}/vi/`, alternates: { languages: { en: `${base}/`, vi: `${base}/vi/` } } },
      {
        url: `${base}/vi/kho-bai/an-suong/`,
        alternates: {
          languages: { en: `${base}/warehouse/an-suong/`, vi: `${base}/vi/kho-bai/an-suong/` },
        },
      },
    ]);
  });
});
