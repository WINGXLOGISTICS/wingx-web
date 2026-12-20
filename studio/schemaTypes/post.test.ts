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

// SPEC R17 mục 2: Studio có 6 loại khối số liệu để sửa sau khi đăng, cùng luật với post:check.
describe('post: khối số liệu dạng chữ (SPEC R17)', () => {
  const names = (m: Field) => (m.fields ?? []).map((f) => f.name);
  const sub = (m: Field, name: string) =>
    names(field(name, m.fields ?? []).of?.[0] ?? { name: '', type: '' });
  const check = (name: string, value: unknown) => {
    const [fn] = rules(member(name).validation).custom;
    return fn!(value, {});
  };
  const tail = { caption: 'Cap', credit: 'WingX Logistics' };

  it('đủ 6 khối, tên ô khớp dữ liệu lệnh post:publish tạo ra', () => {
    expect(names(member('stats'))).toEqual(['title', 'subtitle', 'items', 'caption', 'credit']);
    expect(sub(member('stats'), 'items')).toEqual(['label', 'value', 'note', 'date']);
    expect(names(member('checklist'))).toEqual(['title', 'items', 'caption', 'credit']);
    expect(names(member('timeline'))).toEqual(['title', 'items', 'caption', 'credit']);
    expect(sub(member('timeline'), 'items')).toEqual(['when', 'text']);
    expect(names(member('bars'))).toEqual([
      'title',
      'unit',
      'kind',
      'series',
      'rows',
      'caption',
      'credit',
    ]);
    expect(sub(member('bars'), 'rows')).toEqual(['label', 'values', 'texts']);
    expect(field('kind', member('bars').fields).options?.list?.map((o) => o.value)).toEqual([
      'single',
      'grouped',
      'stacked',
      'range',
    ]);
    expect(names(member('card'))).toEqual([
      'image',
      'alt',
      'imageCredit',
      'title',
      'rows',
      'caption',
      'credit',
    ]);
    expect(sub(member('card'), 'rows')).toEqual(['label', 'text']);
    expect(names(member('table'))).toEqual(['head', 'rows', 'caption', 'credit']);
    expect(sub(member('table'), 'rows')).toEqual(['cells']);
  });

  it('kiểm tra bằng luật chung: đạt thì true, sai thì báo lỗi tiếng Việt', () => {
    const stats = { _type: 'stats', title: 'T', items: [{ label: 'L', value: '1' }], ...tail };
    expect(check('stats', stats)).toBe(true);
    expect(check('stats', { ...stats, items: [] })).toBe('items: có 0 mục, cần từ 1 đến 6 mục');
    const range = {
      _type: 'bars',
      title: 'T',
      unit: 'USD',
      kind: 'range',
      rows: [
        { label: 'A', values: [3, 4.5], texts: ['USD 3 to 4.5'] },
        { label: 'B', values: [5, 4], texts: ['USD 5 to 4'] },
      ],
      ...tail,
    };
    expect(check('bars', range)).toBe('rows[1]: số nhỏ (5) lớn hơn số lớn (4)');
    // Card trong Studio có ô image thay cho file.
    const card = {
      _type: 'card',
      image: { asset: { _ref: 'image-x' } },
      alt: 'A truck',
      imageCredit: 'WingX',
      title: 'Full truck',
      rows: [
        { label: 'Best for', text: 'Full loads' },
        { label: 'Book', text: '2 days ahead' },
      ],
      ...tail,
    };
    expect(check('card', card)).toBe(true);
    expect(rules(field('image', member('card').fields).validation).required).toBe(true);
  });

  it('khối còn trống (vừa thêm) không báo lỗi tới khi bấm Publish', () => {
    expect(check('table', undefined)).toBe(true);
  });
});
