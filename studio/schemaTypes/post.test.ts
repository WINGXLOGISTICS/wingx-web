import { describe, expect, it } from 'vitest';
import { OUTLINES, REQUIRED, SERIES, TOPICS } from '@wingx/blog';
import { post } from './post';

// SPEC R9: loại "Bài viết" (post). Ô có dấu * là bắt buộc; thiếu thì Studio không cho Publish.
// Rule giả: ghi lại các luật mà mỗi ô gọi (required, min, max, custom).

type Calls = {
  required: boolean;
  min?: number;
  max?: number;
  custom: ((v: unknown, ctx: unknown) => unknown)[];
};

function rules(validation: unknown): Calls {
  const calls: Calls = { required: false, custom: [] };
  const rule: Record<string, unknown> = {};
  const chain =
    (fn: (...a: unknown[]) => void) =>
    (...a: unknown[]) => {
      fn(...a);
      return rule;
    };
  Object.assign(rule, {
    required: chain(() => (calls.required = true)),
    min: chain((n) => (calls.min = n as number)),
    max: chain((n) => (calls.max = n as number)),
    custom: chain((fn) => calls.custom.push(fn as Calls['custom'][number])),
    error: chain(() => {}),
    warning: chain(() => {}),
    uri: chain(() => {}),
    unique: chain(() => {}),
  });
  if (typeof validation === 'function') validation(rule);
  return calls;
}

type Field = {
  name: string;
  type: string;
  validation?: unknown;
  fields?: Field[];
  of?: Field[];
  options?: { list?: { value: string }[] };
};
const fields = post.fields as unknown as Field[];
const field = (name: string, list: Field[] = fields) => {
  const f = list.find((x) => x.name === name);
  if (!f) throw new Error(`thiếu ô ${name}`);
  return f;
};
const member = (name: string) => {
  const m = field('body').of?.find((x) => x.name === name || x.type === name);
  if (!m) throw new Error(`thiếu khối ${name}`);
  return m;
};

describe('post: ô bắt buộc', () => {
  it.each([
    'language',
    'title',
    'slug',
    'description',
    'publishedAt',
    'topic',
    'outline',
    'coverImage',
    'body',
    'sources',
  ])('%s bắt buộc', (name) => {
    expect(rules(field(name).validation).required).toBe(true);
  });

  it('bản dịch và bài nên đọc không bắt buộc', () => {
    expect(rules(field('translation').validation).required).toBe(false);
    expect(rules(field('recommended').validation).required).toBe(false);
  });

  it('ảnh bìa: alt và nguồn ảnh bắt buộc', () => {
    const cover = field('coverImage').fields ?? [];
    expect(rules(field('alt', cover).validation).required).toBe(true);
    expect(rules(field('credit', cover).validation).required).toBe(true);
  });

  it('hình trong bài: ảnh, alt, chú thích, nguồn bắt buộc', () => {
    const fig = member('figure').fields ?? [];
    for (const n of ['image', 'alt', 'caption', 'credit']) {
      expect(rules(field(n, fig).validation).required, n).toBe(true);
    }
  });

  it('trích dẫn: câu trích và người được trích bắt buộc', () => {
    const q = member('pullQuote').fields ?? [];
    expect(rules(field('text', q).validation).required).toBe(true);
    expect(rules(field('attribution', q).validation).required).toBe(true);
  });

  it('khung ghi chú: nội dung bắt buộc', () => {
    const c = member('callout').fields ?? [];
    expect(rules(field('text', c).validation).required).toBe(true);
  });

  it('nguồn: tên bài và đơn vị đăng bắt buộc, ngày và link không bắt buộc', () => {
    const src = field('sources').of?.[0]?.fields ?? [];
    expect(rules(field('title', src).validation).required).toBe(true);
    expect(rules(field('publisher', src).validation).required).toBe(true);
    expect(rules(field('date', src).validation).required).toBe(false);
    expect(rules(field('url', src).validation).required).toBe(false);
  });
});

describe('post: giới hạn', () => {
  it('mô tả ngắn tối đa 160 ký tự', () => {
    expect(rules(field('description').validation).max).toBe(160);
  });

  it('nguồn từ 3 đến 5 mục', () => {
    const r = rules(field('sources').validation);
    expect([r.min, r.max]).toEqual([3, 5]);
  });

  it('bài nên đọc tối đa 3, không chọn chính bài này', () => {
    const r = rules(field('recommended').validation);
    expect(r.max).toBe(3);
    const ctx = { document: { _id: 'drafts.post-a' } };
    const check = r.custom[0]!;
    expect(check([{ _ref: 'post-a' }], ctx)).not.toBe(true);
    expect(check([{ _ref: 'post-b' }], ctx)).toBe(true);
    expect(check(undefined, ctx)).toBe(true);
  });

  it('ngôn ngữ chỉ en hoặc vi; chủ đề và sườn lấy đúng danh sách đã chốt', () => {
    expect(field('language').options?.list?.map((o) => o.value)).toEqual(['en', 'vi']);
    expect(field('topic').options?.list?.map((o) => o.value)).toEqual(TOPICS.map((t) => t.slug));
    expect(field('outline').options?.list?.map((o) => o.value)).toEqual(
      OUTLINES.map((o) => o.value),
    );
  });

  it('nội dung có tiêu đề H2, H3, danh sách, hình, trích dẫn, ghi chú', () => {
    const block = field('body').of?.find((x) => x.type === 'block') as unknown as {
      styles: { value: string }[];
      lists: { value: string }[];
    };
    expect(block.styles.map((s) => s.value)).toEqual(['normal', 'h2', 'h3']);
    expect(block.lists.map((l) => l.value)).toEqual(['bullet', 'number']);
    for (const n of ['figure', 'pullQuote', 'callout']) expect(member(n)).toBeTruthy();
  });
});

describe('post: ngày cập nhật và loạt bài (SPEC R16 mục 7, 10)', () => {
  it('ba ô mới không bắt buộc', () => {
    for (const n of ['updatedAt', 'series', 'seriesPart'])
      expect(rules(field(n).validation).required, n).toBe(false);
  });

  it('ngày cập nhật: không sớm hơn ngày đăng, không sau hôm nay', () => {
    const check = rules(field('updatedAt').validation).custom[0]!;
    const ctx = { document: { publishedAt: '2026-12-19' } };
    expect(check(undefined, ctx)).toBe(true);
    expect(check('2026-12-19', ctx)).toBe(true);
    expect(check('2026-12-18', ctx)).toMatch(/sớm hơn ngày đăng/);
    expect(check('2999-01-01', ctx)).toMatch(/sau hôm nay/);
  });

  it('loạt bài lấy đúng danh sách; có loạt thì phải có số phần và ngược lại', () => {
    expect(field('series').options?.list?.map((o) => o.value)).toEqual(SERIES.map((x) => x.slug));
    const series = rules(field('series').validation).custom[0]!;
    const part = rules(field('seriesPart').validation).custom[0]!;
    expect(series(undefined, { document: {} })).toBe(true);
    expect(series('customs-rules-2027', { document: { seriesPart: 1 } })).toBe(true);
    expect(part(undefined, { document: { series: 'customs-rules-2027' } })).toMatch(/số phần/);
    expect(series(undefined, { document: { seriesPart: 2 } })).toMatch(/chọn loạt/);
    expect(part(0, { document: { series: 'customs-rules-2027' } })).toMatch(/số nguyên từ 1/);
  });
});

describe('post: cùng luật với lệnh post:check (SPEC R9b)', () => {
  const required = (list: Field[]) =>
    list.filter((f) => rules(f.validation).required).map((f) => f.name);
  it('ô bắt buộc trong Studio khớp REQUIRED của @wingx/blog', () => {
    expect(required(fields)).toEqual(REQUIRED.post);
    expect(required(field('coverImage').fields ?? [])).toEqual(REQUIRED.coverImage);
    expect(required(member('figure').fields ?? [])).toEqual(REQUIRED.figure);
    expect(required(member('pullQuote').fields ?? [])).toEqual(REQUIRED.pullQuote);
    expect(required(member('callout').fields ?? [])).toEqual(REQUIRED.callout);
    expect(required(field('sources').of?.[0]?.fields ?? [])).toEqual(REQUIRED.source);
  });
});
