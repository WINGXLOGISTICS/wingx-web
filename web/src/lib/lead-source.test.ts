import { describe, expect, it } from 'vitest';
import { SOURCE_KEY, captureSource, readSource, rememberSource } from './lead-source';

const EMPTY = {
  utm_source: '',
  utm_medium: '',
  utm_campaign: '',
  landing_page: '',
  referrer_host: '',
};

/** Giả sessionStorage. */
function store(init: Record<string, string> = {}) {
  const m = new Map(Object.entries(init));
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    map: m,
  };
}

describe('captureSource', () => {
  it('lấy UTM, đường dẫn trang và tên miền dẫn tới', () => {
    expect(
      captureSource(
        'https://wingx-logistics.vn/warehouse/?utm_source=linkedin&utm_medium=social&utm_campaign=tet-2027&x=1',
        'https://chatgpt.com/c/abc',
      ),
    ).toEqual({
      utm_source: 'linkedin',
      utm_medium: 'social',
      utm_campaign: 'tet-2027',
      landing_page: '/warehouse/',
      referrer_host: 'chatgpt.com',
    });
  });

  it('không có link dẫn tới thì để trống', () => {
    expect(captureSource('https://wingx-logistics.vn/', '')).toEqual({
      ...EMPTY,
      landing_page: '/',
    });
  });

  it('trang dẫn tới là chính web WingX thì để trống', () => {
    expect(
      captureSource('https://wingx-logistics.vn/quote/', 'https://wingx-logistics.vn/blog/'),
    ).toEqual({ ...EMPTY, landing_page: '/quote/' });
  });

  it('giá trị lạ trong link bị bỏ', () => {
    expect(
      captureSource('https://wingx-logistics.vn/?utm_source=%3Cscript%3E', 'not a url'),
    ).toEqual({ ...EMPTY, landing_page: '/' });
  });
});

describe('rememberSource / readSource', () => {
  it('chỉ ghi ở trang khách vào đầu tiên, trang sau không ghi đè', () => {
    const s = store();
    rememberSource(s, 'https://wingx-logistics.vn/?utm_source=zalo', 'https://zalo.me/');
    rememberSource(s, 'https://wingx-logistics.vn/quote/?utm_source=email', '');
    expect(readSource(s)).toEqual({
      ...EMPTY,
      utm_source: 'zalo',
      landing_page: '/',
      referrer_host: 'zalo.me',
    });
  });

  it('chưa có gì thì trả về rỗng', () => {
    expect(readSource(store())).toEqual(EMPTY);
  });

  it('dữ liệu hỏng hoặc bị sửa thì lọc lại', () => {
    expect(readSource(store({ [SOURCE_KEY]: '{bad json' }))).toEqual(EMPTY);
    expect(
      readSource(
        store({ [SOURCE_KEY]: JSON.stringify({ utm_source: '<b>', landing_page: '/a/' }) }),
      ),
    ).toEqual({ ...EMPTY, landing_page: '/a/' });
  });

  it('trình duyệt chặn sessionStorage thì không lỗi', () => {
    const broken = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
    };
    expect(() => rememberSource(broken, 'https://wingx-logistics.vn/', '')).not.toThrow();
    expect(readSource(broken)).toEqual(EMPTY);
  });
});
