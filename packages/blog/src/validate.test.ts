import { describe, expect, it } from 'vitest';
import { bannedTerms, postText, validatePost, type PostDraft } from './validate';

// SPEC R9b: lệnh post:check / post:publish kiểm tra bài trước khi ghi lên Sanity,
// vì ghi qua API thì Sanity nhận cả bài thiếu ô.

const para = (text: string, style = 'normal') => ({
  _type: 'block' as const,
  style,
  children: [{ text, marks: [] }],
  markDefs: [],
});

const good = (): PostDraft => ({
  language: 'en',
  title: 'HCMC warehouses are 99.1% full',
  slug: 'hcmc-warehouses-99-percent-full',
  description: 'What the numbers mean for your Tet stock, and how to book space early.',
  publishedAt: '2026-12-19',
  topic: 'market-news',
  outline: 'data',
  coverImage: { file: 'cover.jpg', alt: 'Racks in a warehouse', credit: 'WingX' },
  body: [
    para('Space is tight.'),
    para('What this means', 'h2'),
    { _type: 'figure', file: 'chart.png', alt: 'Bar chart', caption: 'Occupancy', credit: 'JLL' },
    { _type: 'pullQuote', text: 'Book early.', attribution: 'JLL Vietnam' },
    { _type: 'callout', text: 'Plan four weeks ahead.' },
  ],
  sources: [
    { title: 'Report A', publisher: 'JLL', date: '2026-11-01', url: 'https://example.com/a' },
    { title: 'Report B', publisher: 'CBRE' },
    { title: 'Report C', publisher: 'Savills', url: 'https://example.com/c' },
  ],
  recommended: [],
});

const errorsOf = (change: (p: PostDraft) => void, opts = {}) => {
  const p = good();
  change(p);
  return validatePost(p, opts);
};

describe('validatePost: bài đúng', () => {
  it('không có lỗi', () => {
    expect(validatePost(good())).toEqual([]);
  });
});

describe('validatePost: ô bắt buộc', () => {
  it.each(['language', 'title', 'slug', 'description', 'publishedAt', 'topic', 'outline'] as const)(
    '%s trống thì báo lỗi',
    (name) => {
      expect(errorsOf((p) => ((p as Record<string, unknown>)[name] = '  '))).toEqual([
        expect.stringContaining(name),
      ]);
    },
  );

  it('thiếu ảnh bìa, alt hoặc nguồn ảnh', () => {
    expect(errorsOf((p) => delete (p as Partial<PostDraft>).coverImage)).toEqual([
      expect.stringContaining('coverImage'),
    ]);
    expect(errorsOf((p) => (p.coverImage.alt = ''))).toEqual([
      expect.stringContaining('coverImage.alt'),
    ]);
    expect(errorsOf((p) => (p.coverImage.credit = ''))).toEqual([
      expect.stringContaining('coverImage.credit'),
    ]);
  });

  it('nội dung trống', () => {
    expect(errorsOf((p) => (p.body = []))).toEqual([expect.stringContaining('body')]);
  });

  it('hình thiếu alt, chú thích hoặc nguồn', () => {
    const errs = errorsOf((p) => {
      p.body[2] = { _type: 'figure', file: 'chart.png', alt: '', caption: '', credit: '' };
    });
    expect(errs).toHaveLength(3);
    expect(errs.join('\n')).toMatch(/body\[2\]\.alt[\s\S]*body\[2\]\.caption[\s\S]*credit/);
  });

  it('trích dẫn thiếu người được trích; ghi chú thiếu nội dung', () => {
    expect(
      errorsOf((p) => (p.body[3] = { _type: 'pullQuote', text: 'x', attribution: '' })),
    ).toEqual([expect.stringContaining('body[3].attribution')]);
    expect(errorsOf((p) => (p.body[4] = { _type: 'callout', text: '' }))).toEqual([
      expect.stringContaining('body[4].text'),
    ]);
  });

  it('nguồn thiếu tên bài hoặc đơn vị đăng; ngày và link không bắt buộc', () => {
    expect(errorsOf((p) => (p.sources[1] = { title: '', publisher: '' }))).toEqual([
      expect.stringContaining('sources[1].title'),
      expect.stringContaining('sources[1].publisher'),
    ]);
  });
});

describe('validatePost: giới hạn và định dạng', () => {
  it('mô tả tối đa 160 ký tự', () => {
    expect(errorsOf((p) => (p.description = 'a'.repeat(160)))).toEqual([]);
    expect(errorsOf((p) => (p.description = 'a'.repeat(161)))).toEqual([
      expect.stringMatching(/description.*161.*160/),
    ]);
  });

  it('nguồn từ 3 đến 5 mục', () => {
    expect(errorsOf((p) => p.sources.pop())).toEqual([expect.stringContaining('sources')]);
    expect(errorsOf((p) => p.sources.push(p.sources[0]!, p.sources[0]!, p.sources[0]!))).toEqual([
      expect.stringContaining('sources'),
    ]);
  });

  it('ngôn ngữ, chủ đề, sườn bài phải nằm trong danh sách đã chốt', () => {
    expect(errorsOf((p) => (p.language = 'fr'))).toEqual([expect.stringContaining('language')]);
    expect(errorsOf((p) => (p.topic = 'news'))).toEqual([expect.stringContaining('topic')]);
    expect(errorsOf((p) => (p.outline = 'listicle'))).toEqual([expect.stringContaining('outline')]);
  });

  it('slug chữ thường, số và gạch nối', () => {
    for (const bad of ['HCMC-warehouses', 'kho-tp-hcm-đầy', 'a--b', '-a', 'a b'])
      expect(errorsOf((p) => (p.slug = bad))).toEqual([expect.stringContaining('slug')]);
  });

  it('ngày dạng YYYY-MM-DD và có thật', () => {
    expect(errorsOf((p) => (p.publishedAt = '19/12/2026'))).toHaveLength(1);
    expect(errorsOf((p) => (p.publishedAt = '2026-02-30'))).toHaveLength(1);
    expect(errorsOf((p) => (p.sources[0]!.date = '2026-13-01'))).toEqual([
      expect.stringContaining('sources[0].date'),
    ]);
  });

  it('link nguồn và link trong bài chỉ http, https (link trong bài thêm mailto)', () => {
    expect(errorsOf((p) => (p.sources[0]!.url = 'ftp://x'))).toEqual([
      expect.stringContaining('sources[0].url'),
    ]);
    const withLink = (href: string) =>
      errorsOf((p) => {
        p.body[0] = {
          ...para('see'),
          children: [{ text: 'see', marks: ['l1'] }],
          markDefs: [{ _key: 'l1', _type: 'link', href }],
        };
      });
    expect(withLink('mailto:info@wingx-logistics.vn')).toEqual([]);
    expect(withLink('javascript:alert(1)')).toEqual([expect.stringContaining('body[0]')]);
  });

  it('bài nên đọc tối đa 3, không trùng, không trỏ về chính bài', () => {
    expect(errorsOf((p) => (p.recommended = ['a', 'b', 'c', 'd']))).toHaveLength(1);
    expect(errorsOf((p) => (p.recommended = ['a', 'a']))).toHaveLength(1);
    expect(errorsOf((p) => (p.recommended = [p.slug]))).toHaveLength(1);
  });
});

describe('validatePost: quy tắc nội dung', () => {
  it('không dùng "cheapest" hoặc "rẻ nhất"', () => {
    expect(errorsOf((p) => (p.title = 'The cheapest warehouse'))).toEqual([
      expect.stringContaining('cheapest'),
    ]);
    expect(
      errorsOf((p) => {
        p.language = 'vi';
        p.body[0] = para('Kho RẺ NHẤT quận 9');
      }),
    ).toEqual([expect.stringContaining('rẻ nhất')]);
  });

  it('không có tên chủ kho, kể cả trong slug, tên file và chú thích ảnh', () => {
    const opts = { bannedNames: ['Acme Owner'] };
    expect(errorsOf((p) => (p.coverImage.alt = 'Racks at ACME owner'), opts)).toHaveLength(1);
    expect(errorsOf((p) => (p.slug = 'acme-owner-kho'), opts)).toHaveLength(1);
    expect(errorsOf((p) => (p.coverImage.file = 'acme_owner.jpg'), opts)).toHaveLength(1);
    expect(errorsOf(() => {}, opts)).toEqual([]);
  });

  it('lỗi tên chủ kho không in lại tên (danh sách không ghi ra ngoài)', () => {
    const [err] = errorsOf((p) => (p.title = 'Acme Owner'), { bannedNames: ['Acme Owner'] });
    expect(err).not.toMatch(/acme/i);
  });
});

describe('postText và bannedTerms', () => {
  it('gom chữ hiện trên trang: tiêu đề, mô tả, alt, chú thích, thân bài, nguồn', () => {
    const text = postText(good());
    for (const s of ['99.1%', 'Racks in a warehouse', 'Occupancy', 'Book early.', 'Savills'])
      expect(text).toContain(s);
  });

  it('đọc danh sách tên: bỏ dòng trống và dòng bắt đầu bằng #', () => {
    expect(bannedTerms('# ghi chú\n\n  Tên A \nTên B\n')).toEqual(['Tên A', 'Tên B']);
  });
});
