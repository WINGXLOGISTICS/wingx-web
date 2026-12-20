import { describe, expect, it, vi } from 'vitest';
import {
  MOST_READ_MIN_POSTS,
  MOST_READ_MIN_VIEWS,
  fetchPathViews,
  mostReadOrder,
  sortByOrder,
  viewsBySlug,
} from './most-read';

const post = (slug: string, publishedAt: string) => ({ slug, publishedAt, title: slug });

describe('viewsBySlug', () => {
  it('đọc lượt xem bài theo ngôn ngữ, gộp đường dẫn thiếu dấu / cuối', () => {
    const rows = [
      { x: '/en/blog/a/', y: 10 },
      { x: '/en/blog/a', y: 2 },
      { x: '/blog/a/', y: 5 },
      // Địa chỉ bản Việt trước R18 vẫn được tính (SPEC R18 mục 2).
      { x: '/vi/blog/a/', y: 2 },
      { x: '/en/blog/topic/market-news/', y: 50 },
      { x: '/blog/chu-de/tin-thi-truong/', y: 40 },
      { x: '/en/blog/', y: 99 },
      { x: '/blog/', y: 99 },
      { x: '/warehouse/', y: 30 },
    ];
    expect(viewsBySlug(rows, 'en')).toEqual(new Map([['a', 12]]));
    expect(viewsBySlug(rows, 'vi')).toEqual(new Map([['a', 7]]));
  });

  it('bỏ phần ?query, #hash và số lạ', () => {
    const rows = [
      { x: '/en/blog/b/?utm_source=x', y: 3 },
      { x: '/en/blog/b/#sources', y: 1 },
      { x: '/en/blog/c/', y: Number.NaN },
      { x: '/en/blog/../', y: 5 },
    ];
    expect(viewsBySlug(rows, 'en')).toEqual(new Map([['b', 4]]));
  });
});

describe('mostReadOrder', () => {
  const posts = ['a', 'b', 'c', 'd', 'e', 'f'].map((s, i) => post(s, `2026-12-1${i}`));
  const enough = new Map([
    ['a', 10],
    ['b', 40],
    ['c', 20],
    ['d', 20],
    ['e', 15],
  ]);

  it('xếp nhiều lượt trước; bằng lượt thì bài mới hơn trước; bài chưa có lượt xếp cuối, mới trước', () => {
    expect(mostReadOrder(posts, enough)).toEqual(['b', 'd', 'c', 'e', 'a', 'f']);
  });

  it('bỏ lượt xem của bài không còn trên web', () => {
    const views = new Map([...enough, ['gone', 1000]]);
    expect(mostReadOrder(posts, views)).not.toContain('gone');
  });

  it(`dưới ${MOST_READ_MIN_VIEWS} lượt xem thì chưa đủ dữ liệu`, () => {
    const few = new Map([...enough].map(([k]) => [k, 19] as [string, number]));
    expect(19 * 5).toBeLessThan(MOST_READ_MIN_VIEWS);
    expect(mostReadOrder(posts, few)).toBeNull();
  });

  it(`dưới ${MOST_READ_MIN_POSTS} bài có lượt xem thì chưa đủ dữ liệu`, () => {
    const views = new Map([
      ['a', 500],
      ['b', 1],
      ['c', 1],
      ['d', 1],
    ]);
    expect(mostReadOrder(posts, views)).toBeNull();
  });

  it('không có số thì null', () => {
    expect(mostReadOrder(posts, null)).toBeNull();
  });
});

describe('sortByOrder', () => {
  it('xếp lại theo thứ tự slug, bài không có trong thứ tự giữ ở cuối', () => {
    const list = [post('a', '1'), post('b', '2'), post('c', '3')];
    expect(sortByOrder(list, ['c', 'a']).map((p) => p.slug)).toEqual(['c', 'a', 'b']);
  });
});

describe('fetchPathViews', () => {
  const env = { UMAMI_API_KEY: 'secret-key-123', NEXT_PUBLIC_UMAMI_WEBSITE_ID: 'site' };
  const now = Date.UTC(2026, 11, 20);

  it('không có khóa hoặc Website ID thì không gọi API', async () => {
    const fetchFn = vi.fn();
    expect(await fetchPathViews({}, fetchFn, now)).toBeNull();
    expect(await fetchPathViews({ UMAMI_API_KEY: 'k' }, fetchFn, now)).toBeNull();
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('gọi metrics theo path trong 90 ngày, khóa ở header Authorization', async () => {
    const fetchFn = vi.fn(async () => new Response(JSON.stringify([{ x: '/blog/a/', y: 3 }])));
    expect(await fetchPathViews(env, fetchFn, now)).toEqual([{ x: '/blog/a/', y: 3 }]);
    const [url, init] = fetchFn.mock.calls[0] as unknown as [string, RequestInit];
    const u = new URL(url);
    expect(u.origin + u.pathname).toBe('https://api.umami.is/v1/websites/site/metrics');
    expect(u.searchParams.get('type')).toBe('path');
    expect(Number(u.searchParams.get('endAt'))).toBe(now);
    expect(Number(u.searchParams.get('startAt'))).toBe(now - 90 * 86_400_000);
    expect(url).not.toContain('secret-key-123');
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer secret-key-123');
  });

  it('API lỗi, trả sai dạng hoặc ném lỗi thì null, không làm hỏng build', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(
      await fetchPathViews(env, async () => new Response('no', { status: 401 }), now),
    ).toBeNull();
    expect(await fetchPathViews(env, async () => new Response('{"a":1}'), now)).toBeNull();
    expect(
      await fetchPathViews(
        env,
        async () => {
          throw new Error('timeout');
        },
        now,
      ),
    ).toBeNull();
    // Cảnh báo không in khóa.
    for (const call of warn.mock.calls)
      expect(String(call.join(' '))).not.toContain('secret-key-123');
    warn.mockRestore();
  });
});
