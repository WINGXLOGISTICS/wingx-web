import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  EVENTS,
  contactPlace,
  contactType,
  eventData,
  readDone,
  track,
  umamiScript,
} from './analytics';

// SPEC R12 Đợt 2: Umami Cloud, không gửi dữ liệu cá nhân.
const ID = '3f2a1c9e-1b2d-4c5e-8f90-1234567890ab';

describe('umamiScript', () => {
  it('chỉ có trên web thật khi có Website ID', () => {
    expect(umamiScript('production', ID, 'https://wingx-logistics.vn')).toEqual({
      src: 'https://cloud.umami.is/script.js',
      websiteId: ID,
      domains: 'wingx-logistics.vn',
    });
    expect(umamiScript('staging', ID, 'https://staging.wingx-logistics.vn')).toBeNull();
    expect(umamiScript('local', ID, 'http://localhost:3000')).toBeNull();
    expect(umamiScript('production', '', 'https://wingx-logistics.vn')).toBeNull();
    expect(umamiScript('production', undefined, 'https://wingx-logistics.vn')).toBeNull();
  });

  it('Website ID sai dạng thì không tải script', () => {
    expect(umamiScript('production', '"><script>', 'https://wingx-logistics.vn')).toBeNull();
  });
});

describe('EVENTS', () => {
  it('đúng 7 sự kiện và khóa trong SPEC (R12, R16 mục 5, R18 mục 4)', () => {
    expect(EVENTS).toEqual({
      lead_submitted: ['service'],
      quote_start: ['service'],
      form_error: ['fields'],
      contact_click: ['channel', 'place'],
      estimate_used: [],
      blog_read: ['slug'],
      blog_share: ['network', 'place', 'slug'],
    });
  });
});

describe('eventData', () => {
  it('chỉ giữ khóa của sự kiện, bỏ mọi khóa khác', () => {
    expect(
      eventData('lead_submitted', {
        service: 'warehouse',
        name: 'Tran Thi B',
        email: 'b@btrading.vn',
        phone: '0903456218',
      } as never),
    ).toEqual({ service: 'warehouse' });
    expect(eventData('estimate_used', { area: '200' } as never)).toBeUndefined();
  });

  it('cắt giá trị dài và bỏ giá trị rỗng', () => {
    expect(eventData('blog_read', { slug: 'x'.repeat(150) })).toEqual({ slug: 'x'.repeat(100) });
    expect(eventData('quote_start', { service: '' })).toBeUndefined();
  });
});

describe('track', () => {
  afterEach(() => {
    delete (globalThis as { umami?: unknown }).umami;
  });

  it('chưa có Umami thì không làm gì', () => {
    expect(() => track('estimate_used')).not.toThrow();
  });

  it('gửi tên sự kiện và dữ liệu đã lọc', () => {
    const fn = vi.fn();
    (globalThis as { umami?: unknown }).umami = { track: fn };
    track('contact_click', { channel: 'hotline', place: 'footer' });
    track('estimate_used');
    expect(fn.mock.calls).toEqual([
      ['contact_click', { channel: 'hotline', place: 'footer' }],
      ['estimate_used'],
    ]);
  });

  it('Umami báo lỗi thì không làm hỏng trang', () => {
    (globalThis as { umami?: unknown }).umami = {
      track: () => {
        throw new Error('blocked');
      },
    };
    expect(() => track('estimate_used')).not.toThrow();
  });
});

describe('contactType', () => {
  it('nhận ra hotline, email, Zalo, LinkedIn, Facebook', () => {
    expect(contactType('https://zalo.me/0389001004')).toBe('zalo');
    expect(contactType('tel:0389001004')).toBe('hotline');
    expect(contactType('mailto:info@wingx-logistics.vn')).toBe('email');
    expect(contactType('https://www.linkedin.com/company/wingx')).toBe('linkedin');
    expect(contactType('https://facebook.com/wingx')).toBe('facebook');
    expect(contactType('https://m.facebook.com/wingx')).toBe('facebook');
  });

  it('link khác thì không tính', () => {
    expect(contactType('/quote/')).toBeNull();
    expect(contactType('https://evil.example/?linkedin.com')).toBeNull();
    expect(contactType('https://notfacebook.com/')).toBeNull();
    expect(contactType('https://zalo.me.evil.test/1')).toBeNull();
  });
});

describe('contactPlace', () => {
  it('chỉ nhận float, footer, contact (SPEC R18 mục 4)', () => {
    expect(contactPlace('float')).toBe('float');
    expect(contactPlace('footer')).toBe('footer');
    expect(contactPlace('contact')).toBe('contact');
    expect(contactPlace('header')).toBeUndefined();
    expect(contactPlace(undefined)).toBeUndefined();
  });
});

describe('readDone', () => {
  it('đọc tới 75% trang thì tính', () => {
    expect(readDone(0, 800, 4000)).toBe(false);
    expect(readDone(2199, 800, 4000)).toBe(false);
    expect(readDone(2200, 800, 4000)).toBe(true);
  });

  it('trang ngắn hơn màn hình không tự tính', () => {
    expect(readDone(0, 800, 700)).toBe(false);
  });
});
