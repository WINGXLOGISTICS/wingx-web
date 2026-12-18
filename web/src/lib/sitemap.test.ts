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
