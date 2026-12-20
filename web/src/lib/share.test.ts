import { describe, expect, it } from 'vitest';
import { shareHref, withUtm, zaloMode, ZALO_OA_ID, ZALO_SDK } from './share';

// SPEC R16 mục 5: nút chia sẻ chữ, không tải script bên thứ ba khi chưa có Zalo OA.

const URL_ = 'https://wingx-logistics.vn/blog/hcmc-full/';

describe('withUtm', () => {
  it('gắn UTM theo bảng mẫu R12', () => {
    const u = new URL(withUtm(URL_, 'linkedin'));
    expect(u.origin + u.pathname).toBe(URL_);
    expect(Object.fromEntries(u.searchParams)).toEqual({
      utm_source: 'linkedin',
      utm_medium: 'social',
      utm_campaign: 'blog-share',
    });
  });
});

describe('shareHref', () => {
  it('Facebook: trang chia sẻ của Facebook, link bài có UTM facebook', () => {
    const u = new URL(shareHref(URL_, 'facebook'));
    expect(u.origin + u.pathname).toBe('https://www.facebook.com/sharer/sharer.php');
    expect(u.searchParams.get('u')).toBe(withUtm(URL_, 'facebook'));
  });

  it('LinkedIn: trang chia sẻ của LinkedIn, link bài có UTM linkedin', () => {
    const u = new URL(shareHref(URL_, 'linkedin'));
    expect(u.origin + u.pathname).toBe('https://www.linkedin.com/sharing/share-offsite/');
    expect(u.searchParams.get('url')).toBe(withUtm(URL_, 'linkedin'));
  });
});

describe('Zalo', () => {
  it('chưa có mã OA: dùng bảng chia sẻ của máy hoặc sao chép link, không tải script', () => {
    expect(ZALO_OA_ID).toBe('');
    expect(zaloMode()).toBe('device');
  });

  it('điền mã OA: chuyển sang nút chính thức của Zalo, script của Zalo', () => {
    expect(zaloMode('1234567890')).toBe('official');
    expect(ZALO_SDK).toBe('https://sp.zalo.me/plugins/sdk.js');
  });
});
