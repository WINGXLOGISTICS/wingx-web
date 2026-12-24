import { describe, expect, it } from 'vitest';
import {
  contentHref,
  counterpartPath,
  jobPath,
  localeOfPath,
  localizedPath,
  PAGE_PATHS,
  pagePath,
  postPath,
  topicPath,
  warehousePath,
  type PageKey,
} from './routes';

// SPEC R14 mục 1 và 2: bảng địa chỉ hai ngôn ngữ, nút chuyển sang đúng trang tương ứng.
// SPEC R18 mục 2: tiếng Việt ở gốc, tiếng Anh dưới /en/.

const ALL = new Set(Object.keys(PAGE_PATHS) as PageKey[]);

describe('bảng địa chỉ', () => {
  it('bản tiếng Anh nằm dưới /en/, slug như trước R18', () => {
    expect(Object.values(PAGE_PATHS).map((p) => p.en)).toEqual([
      '/en/',
      '/en/warehouse/',
      '/en/transport/',
      '/en/all-in-one/',
      '/en/about/',
      '/en/quote/',
      '/en/quote/sent/',
      '/en/quote/error/',
      '/en/tracking/',
      '/en/privacy/',
      '/en/blog/',
      '/en/careers/',
      '/en/careers/sent/',
      '/en/careers/error/',
      '/en/contact/',
      '/en/contact/sent/',
      '/en/contact/error/',
      '/en/terms/',
      '/en/complaints/',
    ]);
  });

  it('bản tiếng Việt ở gốc, slug tiếng Việt không dấu', () => {
    for (const p of Object.values(PAGE_PATHS)) {
      expect(p.vi).toMatch(/^\/([a-z0-9-]+\/)*$/);
      expect(p.vi).not.toMatch(/^\/(en|vi)\//);
    }
    expect(pagePath('warehouse', 'vi')).toBe('/kho-bai/');
    expect(pagePath('privacy', 'vi')).toBe('/chinh-sach-bao-mat/');
    expect(pagePath('terms', 'vi')).toBe('/dieu-khoan-su-dung/');
    expect(pagePath('complaints', 'vi')).toBe('/khieu-nai/');
  });

  it('trang kho, chủ đề, bài blog', () => {
    expect(warehousePath('song-than-3', 'en')).toBe('/en/warehouse/song-than-3/');
    expect(warehousePath('song-than-3', 'vi')).toBe('/kho-bai/song-than-3/');
    expect(topicPath('market-news', 'vi')).toBe('/blog/chu-de/market-news/');
    expect(postPath('kho-tphcm', 'vi')).toBe('/blog/kho-tphcm/');
  });

  it('nhận ra ngôn ngữ từ địa chỉ', () => {
    expect(localeOfPath('/')).toBe('vi');
    expect(localeOfPath('/kho-bai/')).toBe('vi');
    expect(localeOfPath('/english-guide/')).toBe('vi');
    expect(localeOfPath('/en')).toBe('en');
    expect(localeOfPath('/en/warehouse/')).toBe('en');
  });
});

describe('counterpartPath', () => {
  it('trang chưa có bản tiếng Việt thì không có trang tương ứng', () => {
    expect(counterpartPath('/en/about/', { viPages: new Set() })).toBeNull();
  });

  it('trang tĩnh: hai chiều, chấp nhận thiếu dấu / và có ?query', () => {
    const o = { viPages: ALL };
    expect(counterpartPath('/en/', o)).toBe('/');
    expect(counterpartPath('/', o)).toBe('/en/');
    expect(counterpartPath('/en/transport', o)).toBe('/van-tai/');
    expect(counterpartPath('/bao-gia/da-gui/', o)).toBe('/en/quote/sent/');
    expect(counterpartPath('/en/quote/?service=warehouse', o)).toBe('/bao-gia/');
  });

  it('trang một vị trí tuyển dụng (SPEC R15)', () => {
    const o = { viPages: ALL };
    expect(jobPath('marketing-intern', 'en')).toBe('/en/careers/marketing-intern/');
    expect(counterpartPath('/en/careers/marketing-intern/', o)).toBe(
      '/tuyen-dung/marketing-intern/',
    );
    expect(counterpartPath('/en/careers/sent/', o)).toBe('/tuyen-dung/da-gui/');
    expect(counterpartPath('/en/careers/marketing-intern/', { viPages: new Set() })).toBeNull();
  });

  it('trang kho sang đúng kho đó', () => {
    const o = { viPages: ALL };
    expect(counterpartPath('/en/warehouse/long-duc/', o)).toBe('/kho-bai/long-duc/');
    expect(counterpartPath('/kho-bai/long-duc/', o)).toBe('/en/warehouse/long-duc/');
  });

  it('chủ đề blog', () => {
    const o = { viPages: ALL };
    expect(counterpartPath('/en/blog/topic/market-news/', o)).toBe('/blog/chu-de/market-news/');
    expect(counterpartPath('/blog/chu-de/market-news/', o)).toBe('/en/blog/topic/market-news/');
  });

  it('chủ đề chưa có bài ở ngôn ngữ kia: null, hoặc trang blog khi fallback', () => {
    const o = { viPages: ALL, posts: { 'topic:vi:costs-and-tips': 'costs-and-tips' } };
    expect(counterpartPath('/en/blog/topic/costs-and-tips/', o)).toBe(
      '/blog/chu-de/costs-and-tips/',
    );
    expect(counterpartPath('/en/blog/topic/market-news/', o)).toBeNull();
    expect(counterpartPath('/en/blog/topic/market-news/', { ...o, fallback: true })).toBe('/blog/');
  });

  it('bài blog: sang bản dịch; chưa có bản dịch thì null, hoặc trang blog khi fallback', () => {
    const o = { viPages: ALL, posts: { 'en:hcmc-full': 'kho-day', 'vi:kho-day': 'hcmc-full' } };
    expect(counterpartPath('/en/blog/hcmc-full/', o)).toBe('/blog/kho-day/');
    expect(counterpartPath('/blog/kho-day/', o)).toBe('/en/blog/hcmc-full/');
    expect(counterpartPath('/en/blog/no-vi/', o)).toBeNull();
    expect(counterpartPath('/en/blog/no-vi/', { ...o, fallback: true })).toBe('/blog/');
  });

  it('địa chỉ lạ thì null', () => {
    expect(counterpartPath('/khong-co/', { viPages: ALL })).toBeNull();
    expect(counterpartPath('/en/warehouse/a/b/', { viPages: ALL })).toBeNull();
  });
});

describe('localizedPath', () => {
  it('tiếng Anh luôn là địa chỉ tiếng Anh; tiếng Việt chỉ khi trang đã có bản vi', () => {
    expect(localizedPath('quote', 'en', new Set(['quote']))).toBe('/en/quote/');
    expect(localizedPath('quote', 'vi', new Set(['quote']))).toBe('/bao-gia/');
    expect(localizedPath('quote', 'vi', new Set())).toBe('/en/quote/');
  });
});

// SPEC R18 mục 2: link trong nội dung Sanity (bài blog) còn viết theo địa chỉ cũ (/blog/x/, /quote/,
// /vi/kho-bai/). Sửa khi hiện trang, không sửa dữ liệu.
describe('contentHref', () => {
  it('trang tiếng Anh: địa chỉ cũ không có /en thì thêm /en', () => {
    expect(contentHref('/blog/some-post/', 'en')).toBe('/en/blog/some-post/');
    expect(contentHref('/blog/', 'en')).toBe('/en/blog/');
    expect(contentHref('/', 'en')).toBe('/en/');
    expect(contentHref('/quote/?service=warehouse#form', 'en')).toBe(
      '/en/quote/?service=warehouse#form',
    );
    expect(contentHref('/warehouse/song-than-3/', 'en')).toBe('/en/warehouse/song-than-3/');
    expect(contentHref('/blog/topic/customs/', 'en')).toBe('/en/blog/topic/customs/');
  });

  it('trang tiếng Việt: /vi/... về gốc; /blog/ và / giữ nguyên', () => {
    expect(contentHref('/vi/kho-bai/', 'vi')).toBe('/kho-bai/');
    expect(contentHref('/vi/', 'vi')).toBe('/');
    expect(contentHref('/vi/blog/bai-x/', 'vi')).toBe('/blog/bai-x/');
    expect(contentHref('/blog/bai-x/', 'vi')).toBe('/blog/bai-x/');
    expect(contentHref('/', 'vi')).toBe('/');
    expect(contentHref('/kho-bai/', 'vi')).toBe('/kho-bai/');
  });

  it('địa chỉ tiếng Anh cũ (trang chỉ có bản Anh ở /en/) thêm /en ở cả hai ngôn ngữ', () => {
    expect(contentHref('/quote/', 'vi')).toBe('/en/quote/');
    expect(contentHref('/careers/marketing-intern/', 'vi')).toBe('/en/careers/marketing-intern/');
    expect(contentHref('/blog/topic/customs/', 'vi')).toBe('/en/blog/topic/customs/');
  });

  // SPEC R20 mục 4: link viết đủ tên miền, hoặc thiếu / cuối, về thẳng địa chỉ cuối cùng.
  it('link đủ tên miền của web thành link nội bộ, thêm / cuối, giữ query và neo', () => {
    const site = 'https://wingx-logistics.vn';
    expect(contentHref(`${site}/en/blog/some-post`, 'en')).toBe('/en/blog/some-post/');
    expect(contentHref(`${site}/blog/some-post/`, 'en')).toBe('/en/blog/some-post/');
    expect(contentHref(`${site}/blog/bai-x`, 'vi')).toBe('/blog/bai-x/');
    expect(contentHref(`http://www.wingx-logistics.vn/kho-bai?a=1#b`, 'vi')).toBe(
      '/kho-bai/?a=1#b',
    );
    expect(contentHref(site, 'vi')).toBe('/');
    expect(contentHref(`${site}?utm_source=x`, 'vi')).toBe('/?utm_source=x');
    expect(contentHref('/blog/bai-x#muc-2', 'vi')).toBe('/blog/bai-x/#muc-2');
    expect(contentHref('/contact', 'en')).toBe('/en/contact/');
    expect(contentHref(`${site}/og.png`, 'en')).toBe('/og.png');
    expect(contentHref('https://wingx-logistics.vn.example.com/x', 'en')).toBe(
      'https://wingx-logistics.vn.example.com/x',
    );
  });

  it('trang tiếng Anh: /vi/... về địa chỉ tiếng Việt ở gốc', () => {
    expect(contentHref('/vi/kho-bai/', 'en')).toBe('/kho-bai/');
  });

  it('giữ nguyên link ngoài, mailto, tel, neo, file tĩnh và địa chỉ đã đúng', () => {
    for (const l of ['en', 'vi'] as const) {
      for (const href of [
        'https://example.com/blog/x/',
        '//cdn.example.com/x',
        'mailto:info@wingx-logistics.vn',
        'tel:0389001004',
        '#section-2',
        '/en/quote/',
        '/og.png',
        '/icons/wingx-route-light.svg',
        'relative/path',
      ]) {
        expect(contentHref(href, l), `${l} ${href}`).toBe(href);
      }
    }
    expect(contentHref('/kho-bai/', 'en')).toBe('/kho-bai/');
  });
});
