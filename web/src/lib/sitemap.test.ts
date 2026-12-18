import { describe, expect, it } from 'vitest';
import { sitemapUrls } from './sitemap';

describe('sitemapUrls', () => {
  it('6 trang chính + trang kho, có dấu / cuối, không có Tracking', () => {
    expect(sitemapUrls('https://wingx-logistics.vn', ['an-suong', 'long-duc'])).toEqual([
      'https://wingx-logistics.vn/',
      'https://wingx-logistics.vn/warehouse/',
      'https://wingx-logistics.vn/transport/',
      'https://wingx-logistics.vn/all-in-one/',
      'https://wingx-logistics.vn/about/',
      'https://wingx-logistics.vn/quote/',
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
