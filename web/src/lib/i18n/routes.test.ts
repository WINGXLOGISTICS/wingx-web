import { describe, expect, it } from 'vitest';
import {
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

const ALL = new Set(Object.keys(PAGE_PATHS) as PageKey[]);

describe('bảng địa chỉ', () => {
  it('địa chỉ tiếng Anh giữ nguyên như trước R14', () => {
    expect(Object.values(PAGE_PATHS).map((p) => p.en)).toEqual([
      '/',
      '/warehouse/',
      '/transport/',
      '/all-in-one/',
      '/about/',
      '/quote/',
      '/quote/sent/',
      '/quote/error/',
      '/tracking/',
      '/privacy/',
      '/blog/',
      '/careers/',
      '/careers/sent/',
      '/careers/error/',
    ]);
  });

  it('bản tiếng Việt nằm dưới /vi/, slug tiếng Việt không dấu', () => {
    for (const p of Object.values(PAGE_PATHS)) {
      expect(p.vi).toMatch(/^\/vi\/([a-z0-9-]+\/)*$/);
    }
    expect(pagePath('warehouse', 'vi')).toBe('/vi/kho-bai/');
    expect(pagePath('privacy', 'vi')).toBe('/vi/chinh-sach-bao-mat/');
  });

  it('trang kho, chủ đề, bài blog', () => {
    expect(warehousePath('song-than-3', 'en')).toBe('/warehouse/song-than-3/');
    expect(warehousePath('song-than-3', 'vi')).toBe('/vi/kho-bai/song-than-3/');
    expect(topicPath('market-news', 'vi')).toBe('/vi/blog/chu-de/market-news/');
    expect(postPath('kho-tphcm', 'vi')).toBe('/vi/blog/kho-tphcm/');
  });

  it('nhận ra ngôn ngữ từ địa chỉ', () => {
    expect(localeOfPath('/')).toBe('en');
    expect(localeOfPath('/vietnam-guide/')).toBe('en');
    expect(localeOfPath('/vi')).toBe('vi');
    expect(localeOfPath('/vi/kho-bai/')).toBe('vi');
  });
});

describe('counterpartPath', () => {
  it('trang chưa có bản tiếng Việt thì không có trang tương ứng', () => {
    expect(counterpartPath('/about/', { viPages: new Set() })).toBeNull();
  });

  it('trang tĩnh: hai chiều, chấp nhận thiếu dấu / và có ?query', () => {
    const o = { viPages: ALL };
    expect(counterpartPath('/', o)).toBe('/vi/');
    expect(counterpartPath('/vi/', o)).toBe('/');
    expect(counterpartPath('/transport', o)).toBe('/vi/van-tai/');
    expect(counterpartPath('/vi/bao-gia/da-gui/', o)).toBe('/quote/sent/');
    expect(counterpartPath('/quote/?service=warehouse', o)).toBe('/vi/bao-gia/');
  });

  it('trang một vị trí tuyển dụng (SPEC R15)', () => {
    const o = { viPages: ALL };
    expect(jobPath('marketing-intern', 'en')).toBe('/careers/marketing-intern/');
    expect(counterpartPath('/careers/marketing-intern/', o)).toBe(
      '/vi/tuyen-dung/marketing-intern/',
    );
    expect(counterpartPath('/careers/sent/', o)).toBe('/vi/tuyen-dung/da-gui/');
    expect(counterpartPath('/careers/marketing-intern/', { viPages: new Set() })).toBeNull();
  });

  it('trang kho sang đúng kho đó', () => {
    const o = { viPages: ALL };
    expect(counterpartPath('/warehouse/long-duc/', o)).toBe('/vi/kho-bai/long-duc/');
    expect(counterpartPath('/vi/kho-bai/long-duc/', o)).toBe('/warehouse/long-duc/');
  });

  it('chủ đề blog', () => {
    const o = { viPages: ALL };
    expect(counterpartPath('/blog/topic/market-news/', o)).toBe('/vi/blog/chu-de/market-news/');
    expect(counterpartPath('/vi/blog/chu-de/market-news/', o)).toBe('/blog/topic/market-news/');
  });

  it('chủ đề chưa có bài ở ngôn ngữ kia: null, hoặc trang blog khi fallback', () => {
    const o = { viPages: ALL, posts: { 'topic:vi:costs-and-tips': 'costs-and-tips' } };
    expect(counterpartPath('/blog/topic/costs-and-tips/', o)).toBe(
      '/vi/blog/chu-de/costs-and-tips/',
    );
    expect(counterpartPath('/blog/topic/market-news/', o)).toBeNull();
    expect(counterpartPath('/blog/topic/market-news/', { ...o, fallback: true })).toBe('/vi/blog/');
  });

  it('bài blog: sang bản dịch; chưa có bản dịch thì null, hoặc trang blog khi fallback', () => {
    const o = { viPages: ALL, posts: { 'en:hcmc-full': 'kho-day', 'vi:kho-day': 'hcmc-full' } };
    expect(counterpartPath('/blog/hcmc-full/', o)).toBe('/vi/blog/kho-day/');
    expect(counterpartPath('/vi/blog/kho-day/', o)).toBe('/blog/hcmc-full/');
    expect(counterpartPath('/blog/no-vi/', o)).toBeNull();
    expect(counterpartPath('/blog/no-vi/', { ...o, fallback: true })).toBe('/vi/blog/');
  });

  it('địa chỉ lạ thì null', () => {
    expect(counterpartPath('/khong-co/', { viPages: ALL })).toBeNull();
    expect(counterpartPath('/warehouse/a/b/', { viPages: ALL })).toBeNull();
  });
});

describe('localizedPath', () => {
  it('tiếng Anh luôn là địa chỉ tiếng Anh; tiếng Việt chỉ khi trang đã có bản vi', () => {
    expect(localizedPath('quote', 'en', new Set(['quote']))).toBe('/quote/');
    expect(localizedPath('quote', 'vi', new Set(['quote']))).toBe('/vi/bao-gia/');
    expect(localizedPath('quote', 'vi', new Set())).toBe('/quote/');
  });
});
