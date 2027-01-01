import { describe, expect, it } from 'vitest';
import type { SiteSettings } from './sanity';
import { contactInfo, mapLinks } from './contact-page';

const settings = {
  email: 'info@wingx-logistics.vn',
  hotline: '0389 001 004',
  address: '22C Đồng Xoài, Phường Tân Bình,\nThành phố Hồ Chí Minh',
  linkedinUrl: 'https://www.linkedin.com/company/wingx-logistics/',
  facebookUrl: 'http://facebook.com/x',
} as SiteSettings;

describe('contactInfo (SPEC R18 mục 3)', () => {
  it('một số cho hotline và Zalo, lấy từ Sanity như chân trang', () => {
    const c = contactInfo(settings);
    expect(c.email).toBe('info@wingx-logistics.vn');
    expect(c.hotline).toEqual({
      text: '0389 001 004',
      tel: 'tel:0389001004',
      zalo: 'https://zalo.me/2893928297919693138',
    });
    expect(c.office).toBe('22C Đồng Xoài, Phường Tân Bình, Thành phố Hồ Chí Minh');
    // Chỉ link https đúng tên miền (socialLinks của chân trang).
    expect(c.social).toEqual([
      { label: 'LinkedIn', href: 'https://www.linkedin.com/company/wingx-logistics/' },
    ]);
  });

  it('thiếu dữ liệu thì bỏ dòng, email mặc định info@', () => {
    const c = contactInfo(null);
    expect(c.email).toBe('info@wingx-logistics.vn');
    expect(c.hotline).toBeNull();
    expect(c.office).toBeNull();
    expect(c.social).toEqual([]);
  });
});

describe('mapLinks', () => {
  it('link mở Google Maps và khung nhúng, theo địa chỉ văn phòng', () => {
    const m = mapLinks('22C Đồng Xoài, Phường Tân Bình');
    expect(m?.open).toBe(
      'https://www.google.com/maps/search/?api=1&query=22C%20%C4%90%E1%BB%93ng%20Xo%C3%A0i%2C%20Ph%C6%B0%E1%BB%9Dng%20T%C3%A2n%20B%C3%ACnh',
    );
    expect(m?.embed).toMatch(/^https:\/\/www\.google\.com\/maps\?q=22C%20.+&output=embed$/);
  });

  it('có hồ sơ Google Maps thì mở hồ sơ; khung nhúng theo mã cid (SPEC R24 mục 2)', () => {
    const profile = 'https://www.google.com/maps?cid=1234567890123456789';
    expect(mapLinks('22C Đồng Xoài', profile)).toEqual({
      open: profile,
      embed: 'https://www.google.com/maps?cid=1234567890123456789&output=embed',
    });
    // Link không có cid: vẫn mở hồ sơ, khung nhúng theo địa chỉ.
    const short = mapLinks('22C Đồng Xoài', 'https://maps.app.goo.gl/abc');
    expect(short?.open).toBe('https://maps.app.goo.gl/abc');
    expect(short?.embed).toMatch(/^https:\/\/www\.google\.com\/maps\?q=22C%20.+&output=embed$/);
  });

  it('không có địa chỉ thì không có bản đồ', () => {
    expect(mapLinks(null)).toBeNull();
    expect(mapLinks('  ')).toBeNull();
  });
});
