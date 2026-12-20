import { describe, expect, it } from 'vitest';
import {
  cleanCaption,
  figureNumbers,
  groupLists,
  tableOfContents,
  type BodyBlock,
  type TextBlock,
} from './post-body';

// SPEC R9, mục Hành vi: mục lục lấy tự động từ H2.

const block = (key: string, text: string, extra: Partial<TextBlock> = {}): TextBlock => ({
  _type: 'block',
  _key: key,
  style: 'normal',
  children: [{ _type: 'span', text }],
  markDefs: [],
  ...extra,
});

const body: BodyBlock[] = [
  block('a', 'Intro paragraph with five words.'),
  block('b', 'Why this matters to you', { style: 'h2' }),
  block('c', 'A smaller heading', { style: 'h3' }),
  { _type: 'figure', _key: 'f1', image: null, alt: 'x', caption: 'Racks', credit: 'WingX' },
  block('d', 'Rents are rising, but gently', { style: 'h2' }),
  { _type: 'pullQuote', _key: 'q', text: 'Quoted words here', attribution: 'Someone' },
  block('e', 'Why this matters to you', { style: 'h2' }),
  { _type: 'figure', _key: 'f2', image: null, alt: 'y', caption: 'Figure 9. Chart', credit: 'C&W' },
  { _type: 'callout', _key: 'k', title: 'Tip', text: 'Callout text' },
];

describe('tableOfContents', () => {
  it('chỉ lấy H2, theo thứ tự, id không trùng', () => {
    expect(tableOfContents(body)).toEqual([
      { key: 'b', id: 'why-this-matters-to-you', text: 'Why this matters to you' },
      { key: 'd', id: 'rents-are-rising-but-gently', text: 'Rents are rising, but gently' },
      { key: 'e', id: 'why-this-matters-to-you-2', text: 'Why this matters to you' },
    ]);
  });

  it('bỏ dấu, ký tự lạ; tiêu đề rỗng thì bỏ qua', () => {
    expect(
      tableOfContents([
        block('x', 'Kho TP.HCM: 99,1% & m²', { style: 'h2' }),
        block('y', '   ', { style: 'h2' }),
      ]),
    ).toEqual([{ key: 'x', id: 'kho-tp-hcm-99-1-m2', text: 'Kho TP.HCM: 99,1% & m²' }]);
  });
});

describe('groupLists', () => {
  it('gom các mục danh sách liền nhau, tách khi đổi kiểu', () => {
    const grouped = groupLists([
      block('p', 'Para'),
      block('l1', 'One', { listItem: 'bullet' }),
      block('l2', 'Two', { listItem: 'bullet' }),
      block('n1', 'First', { listItem: 'number' }),
      block('p2', 'After'),
    ]);
    expect(
      grouped.map((g) => (g._type === 'list' ? `${g.kind}:${g.items.length}` : g._key)),
    ).toEqual(['p', 'bullet:2', 'number:1', 'p2']);
  });
});

describe('figureNumbers và cleanCaption', () => {
  it('đánh số hình theo thứ tự', () => {
    expect([...figureNumbers(body)]).toEqual([
      ['f1', 1],
      ['f2', 2],
    ]);
  });

  it('khối số liệu dạng chữ đánh số chung với ảnh (SPEC R17)', () => {
    const tail = { caption: 'c', credit: 'x' };
    const mixed: BodyBlock[] = [
      { _type: 'checklist', _key: 'c1', title: 't', items: ['a', 'b'], ...tail },
      { _type: 'figure', _key: 'f1', image: null, alt: 'a', ...tail },
      block('p1', 'text'),
      { _type: 'table', _key: 't1', head: ['a', 'b'], rows: [], ...tail },
    ];
    expect([...figureNumbers(mixed)]).toEqual([
      ['c1', 1],
      ['f1', 2],
      ['t1', 3],
    ]);
  });

  it('bỏ "Figure n." người viết tự gõ ở đầu chú thích', () => {
    expect(cleanCaption('Figure 9. Chart')).toBe('Chart');
    expect(cleanCaption('Hình 2. Kể cả theo mục tiêu 2027')).toBe('Kể cả theo mục tiêu 2027');
    expect(cleanCaption('hình 3: Biểu đồ')).toBe('Biểu đồ');
    expect(cleanCaption('Fig. 2: Chart')).toBe('Chart');
    expect(cleanCaption('Chart of figures')).toBe('Chart of figures');
  });
});
