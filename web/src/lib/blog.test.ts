import { describe, expect, it } from 'vitest';
import {
  blogRecommended,
  coverCrop,
  latestPosts,
  LATEST_MAX,
  PAGE_SIZE,
  pagePosts,
  postTranslations,
  withBlogLink,
  matchesQuery,
  postsInTopic,
  readingMinutes,
  relatedPosts,
  adjacentPosts,
  readProgress,
  seriesOf,
  recommendedPosts,
  sortPosts,
  topicCounts,
  type PostSummary,
} from './blog';

// SPEC R9, mục Hành vi: thời gian đọc tự động (200 chữ/phút), chủ đề chưa có bài thì ẩn,
// ô tìm kiếm lọc theo tiêu đề và mô tả, "Recommended" chọn tay tối đa 3 bài.

const post = (p: Partial<PostSummary>): PostSummary => ({
  title: 'Title',
  slug: 'slug',
  description: 'Description',
  publishedAt: '2026-12-18',
  topic: 'market-news',
  cover: null,
  text: '',
  recommended: [],
  ...p,
});

describe('readingMinutes', () => {
  it('200 chữ một phút, làm tròn lên', () => {
    expect(readingMinutes(Array(200).fill('word').join(' '))).toBe(1);
    expect(readingMinutes(Array(201).fill('word').join(' '))).toBe(2);
    expect(readingMinutes(Array(1150).fill('w').join('\n '))).toBe(6);
  });

  it('bài rỗng vẫn ghi 1 phút', () => {
    expect(readingMinutes('')).toBe(1);
    expect(readingMinutes('   ')).toBe(1);
  });
});

describe('sortPosts', () => {
  it('mới nhất trước; cùng ngày thì theo tiêu đề', () => {
    const sorted = sortPosts([
      post({ slug: 'a', publishedAt: '2026-12-16' }),
      post({ slug: 'c', title: 'B', publishedAt: '2026-12-18' }),
      post({ slug: 'b', title: 'A', publishedAt: '2026-12-18' }),
    ]);
    expect(sorted.map((p) => p.slug)).toEqual(['b', 'c', 'a']);
  });
});

describe('topicCounts', () => {
  it('theo thứ tự chủ đề cố định, ẩn chủ đề chưa có bài', () => {
    const counts = topicCounts([
      post({ topic: 'glossary' }),
      post({ topic: 'market-news' }),
      post({ topic: 'glossary' }),
    ]);
    expect(counts.map((t) => [t.slug, t.count])).toEqual([
      ['market-news', 1],
      ['glossary', 2],
    ]);
    expect(counts[0]?.en).toBe('Market news');
  });

  it('bỏ qua chủ đề lạ', () => {
    expect(topicCounts([post({ topic: 'other' })])).toEqual([]);
  });
});

describe('postsInTopic', () => {
  it('chỉ lấy bài của chủ đề, giữ thứ tự', () => {
    const posts = [
      post({ slug: 'a', topic: 'glossary' }),
      post({ slug: 'b' }),
      post({ slug: 'c', topic: 'glossary' }),
    ];
    expect(postsInTopic(posts, 'glossary').map((p) => p.slug)).toEqual(['a', 'c']);
  });
});

describe('matchesQuery', () => {
  const p = post({ title: 'DEM, DET and Storage', description: 'Three container fees in HCMC' });

  it('ô trống thì khớp mọi bài', () => {
    expect(matchesQuery(p, '')).toBe(true);
    expect(matchesQuery(p, '   ')).toBe(true);
  });

  it('không phân biệt hoa thường, tìm cả tiêu đề và mô tả', () => {
    expect(matchesQuery(p, 'storage')).toBe(true);
    expect(matchesQuery(p, 'CONTAINER fees')).toBe(true);
  });

  it('mọi từ đều phải có, không cần đúng thứ tự', () => {
    expect(matchesQuery(p, 'fees container')).toBe(true);
    expect(matchesQuery(p, 'container pallet')).toBe(false);
  });

  it('bỏ dấu tiếng Việt khi so', () => {
    expect(matchesQuery(post({ title: 'Kho Sóng Thần' }), 'song than')).toBe(true);
  });
});

describe('recommendedPosts', () => {
  const all = [post({ slug: 'a' }), post({ slug: 'b' }), post({ slug: 'c' }), post({ slug: 'd' })];

  it('giữ thứ tự đã chọn, bỏ slug không còn, tối đa 3', () => {
    expect(recommendedPosts(all, ['c', 'gone', 'a', 'b', 'd']).map((p) => p.slug)).toEqual([
      'c',
      'a',
      'b',
    ]);
  });

  it('không chọn gì thì rỗng', () => {
    expect(recommendedPosts(all, [])).toEqual([]);
  });
});

describe('coverCrop', () => {
  it('ảnh Sanity: cắt đúng khung, CDN tự đổi định dạng', () => {
    expect(coverCrop('https://cdn.sanity.io/images/x/production/a.jpg', 420, 270)).toBe(
      'https://cdn.sanity.io/images/x/production/a.jpg?w=420&h=270&fit=crop&auto=format&q=75',
    );
  });

  it('ảnh khác giữ nguyên', () => {
    expect(coverCrop('/og.png', 420, 270)).toBe('/og.png');
  });
});

describe('blogRecommended', () => {
  // Nhi chốt 18/12/2026 (cách A): /blog/ dùng 3 bài gợi ý của bài mới nhất.
  it('lấy theo bài mới nhất, bỏ chính bài đó', () => {
    const all = sortPosts([
      post({ slug: 'old', publishedAt: '2026-12-10', recommended: ['x'] }),
      post({ slug: 'new', publishedAt: '2026-12-18', recommended: ['new', 'old'] }),
    ]);
    expect(blogRecommended(all).map((p) => p.slug)).toEqual(['old']);
  });

  it('chưa có bài thì rỗng', () => {
    expect(blogRecommended([])).toEqual([]);
  });
});

describe('relatedPosts', () => {
  // SPEC R9: "Bài liên quan" hiện 3 bài cùng chủ đề, mới nhất trước.
  it('cùng chủ đề, bỏ bài đang đọc, mới nhất trước, tối đa 3', () => {
    const all = [
      post({ slug: 'a', topic: 'glossary', publishedAt: '2026-12-01' }),
      post({ slug: 'cur', topic: 'glossary', publishedAt: '2026-12-10' }),
      post({ slug: 'b', topic: 'glossary', publishedAt: '2026-12-15' }),
      post({ slug: 'c', topic: 'market-news', publishedAt: '2026-12-16' }),
      post({ slug: 'd', topic: 'glossary', publishedAt: '2026-12-05' }),
      post({ slug: 'e', topic: 'glossary', publishedAt: '2026-12-03' }),
    ];
    const current = all[1]!;
    expect(relatedPosts(all, current).map((p) => p.slug)).toEqual(['b', 'd', 'e']);
  });

  it('không có bài cùng chủ đề thì rỗng', () => {
    const only = post({ slug: 'x' });
    expect(relatedPosts([only], only)).toEqual([]);
  });
});

describe('withBlogLink', () => {
  // Nhi chốt 18/12/2026: "Blog" sau Tracking, trước About us; chỉ hiện khi có ít nhất 1 bài tiếng Anh.
  const links = [
    { label: 'Tracking', href: '/en/tracking/' },
    { label: 'About us', href: '/en/about/' },
  ];

  it('có bài: chèn Blog ngay sau Tracking', () => {
    expect(withBlogLink(links, true).map((l) => l.label)).toEqual(['Tracking', 'Blog', 'About us']);
    expect(withBlogLink(links, true)[1]?.href).toBe('/en/blog/');
  });

  it('chưa có bài: giữ nguyên', () => {
    expect(withBlogLink(links, false)).toEqual(links);
  });
});

// SPEC R16 mục 11: khối "Latest insights" trên trang chủ.
describe('latestPosts', () => {
  // 10 bài đăng từ 11/12 tới 20/12/2026, xáo thứ tự.
  const days = [15, 20, 11, 17, 19, 12, 16, 14, 18, 13].map((d) => `2026-12-${d}`);
  const all = days.map((d) => post({ slug: d, publishedAt: d }));

  it(`lấy ${LATEST_MAX} bài mới nhất cho dải thẻ, mới trước`, () => {
    expect(LATEST_MAX).toBe(8);
    expect(latestPosts(all).map((p) => p.slug)).toEqual(
      [20, 19, 18, 17, 16, 15, 14, 13].map((d) => `2026-12-${d}`),
    );
  });

  it('ít hơn 8 bài thì lấy đủ số đang có; không có bài thì rỗng', () => {
    expect(latestPosts(all.slice(0, 2))).toHaveLength(2);
    expect(latestPosts([])).toEqual([]);
  });
});

describe('pagePosts (SPEC R16 mục 2)', () => {
  const items = Array.from({ length: 12 }, (_, i) => i + 1);

  it('mỗi lần 5 bài', () => {
    expect(PAGE_SIZE).toBe(5);
  });

  it('cắt đúng số bài đang hiện, báo còn lại bao nhiêu', () => {
    expect(pagePosts(items, 5)).toEqual({ shown: [1, 2, 3, 4, 5], left: 7 });
    expect(pagePosts(items, 10)).toEqual({ shown: items.slice(0, 10), left: 2 });
    expect(pagePosts(items, 15)).toEqual({ shown: items, left: 0 });
  });

  it('ít bài hơn một lần hiện hoặc không có bài', () => {
    expect(pagePosts([1, 2], 5)).toEqual({ shown: [1, 2], left: 0 });
    expect(pagePosts([], 5)).toEqual({ shown: [], left: 0 });
  });
});

describe('postTranslations: chủ đề có bài', () => {
  it('ghi chủ đề có bài của từng ngôn ngữ, để không trỏ sang trang chủ đề không có', () => {
    const map = postTranslations([
      post({ slug: 'a', topic: 'market-news', language: 'en', translation: 'a-vi' }),
      post({ slug: 'b', topic: 'warehousing', language: 'en' }),
      post({ slug: 'a-vi', topic: 'market-news', language: 'vi', translation: 'a' }),
    ]);
    expect(map['en:a']).toBe('a-vi');
    expect(map['topic:en:warehousing']).toBe('warehousing');
    expect(map['topic:vi:market-news']).toBe('market-news');
    expect(map['topic:vi:warehousing']).toBeUndefined();
  });
});

describe('adjacentPosts (SPEC R16 mục 6)', () => {
  const all = [
    post({ slug: 'c', publishedAt: '2026-12-03', topic: 'glossary' }),
    post({ slug: 'a', publishedAt: '2026-12-01' }),
    post({ slug: 'b', publishedAt: '2026-12-02', topic: 'market-news' }),
  ];
  it('bài trước là bài cũ hơn liền trước, bài sau là bài mới hơn liền sau, mọi chủ đề', () => {
    const r = adjacentPosts(all, 'b');
    expect([r.prev?.slug, r.next?.slug]).toEqual(['a', 'c']);
  });
  it('bài mới nhất không có bài sau, bài cũ nhất không có bài trước', () => {
    expect(adjacentPosts(all, 'c').next).toBeNull();
    expect(adjacentPosts(all, 'a').prev).toBeNull();
    expect(adjacentPosts(all, 'x')).toEqual({ prev: null, next: null });
  });
});

describe('seriesOf (SPEC R16 mục 10)', () => {
  const s = 'customs-rules-2027';
  const p1 = post({ slug: 'p1', series: s, seriesPart: 1 });
  const p2 = post({ slug: 'p2', series: s, seriesPart: 2 });
  it('các phần theo thứ tự, vị trí bài đang đọc, tên loạt hai ngôn ngữ', () => {
    const r = seriesOf([p2, post({ slug: 'x' }), p1], p2);
    expect(r?.series.en).toBe('Customs rules 2027');
    expect(r?.parts.map((p) => p.slug)).toEqual(['p1', 'p2']);
    expect(r?.index).toBe(1);
  });
  it('loạt chỉ có 1 bài đã đăng, bài không thuộc loạt, loạt lạ: không có khung', () => {
    expect(seriesOf([p1], p1)).toBeNull();
    expect(seriesOf([p1, p2], post({ slug: 'x' }))).toBeNull();
    const odd = post({ slug: 'o', series: 'nope', seriesPart: 1 });
    expect(seriesOf([odd, { ...odd, slug: 'o2', seriesPart: 2 }], odd)).toBeNull();
  });
});

describe('readProgress (SPEC R16 mục 9)', () => {
  // Thân bài từ 1000 px tới 3000 px, màn hình cao 800 px.
  it('0 khi chưa tới thân bài, 1 khi đáy màn hình qua hết mục Nguồn', () => {
    expect(readProgress(0, 800, 1000, 3000)).toBe(0);
    expect(readProgress(1200, 800, 1000, 3000)).toBe(0.5);
    expect(readProgress(2200, 800, 1000, 3000)).toBe(1);
    expect(readProgress(5000, 800, 1000, 3000)).toBe(1);
  });
  it('thân bài rỗng thì 0', () => {
    expect(readProgress(0, 800, 1000, 1000)).toBe(0);
  });
});
