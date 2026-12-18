import { describe, expect, it } from 'vitest';
import { parseBody, parseInline } from './markdown';

// SPEC R9b: phần thân post.md là Markdown giới hạn, đọc thành các khối của ô body.

const text = (t: string, marks: string[] = []) => ({ text: t, marks });

describe('parseInline', () => {
  it('chữ thường', () => {
    expect(parseInline('Space is tight.')).toEqual({
      children: [text('Space is tight.')],
      markDefs: [],
      errors: [],
    });
  });

  it('đậm, nghiêng, lồng nhau', () => {
    expect(parseInline('a **b *c* d** e *f*').children).toEqual([
      text('a '),
      text('b ', ['strong']),
      text('c', ['strong', 'em']),
      text(' d', ['strong']),
      text(' e '),
      text('f', ['em']),
    ]);
  });

  it('link có key cố định và chữ đậm bên trong', () => {
    const r = parseInline(
      'See [the **JLL** report](https://example.com/r) and [mail](mailto:a@b.c).',
    );
    expect(r.markDefs).toEqual([
      { _key: 'link1', _type: 'link', href: 'https://example.com/r' },
      { _key: 'link2', _type: 'link', href: 'mailto:a@b.c' },
    ]);
    expect(r.children).toEqual([
      text('See '),
      text('the ', ['link1']),
      text('JLL', ['link1', 'strong']),
      text(' report', ['link1']),
      text(' and '),
      text('mail', ['link2']),
      text('.'),
    ]);
  });

  it('dấu \\ giữ nguyên ký tự sau nó; số thập phân và dấu * lẻ giữa từ không bị đọc nhầm', () => {
    expect(parseInline('5 \\* 3 = 15, 2*3, 99.1%').children).toEqual([
      text('5 * 3 = 15, 2*3, 99.1%'),
    ]);
  });

  it('dấu ** hoặc link chưa đóng thì báo lỗi', () => {
    expect(parseInline('a **b').errors).toEqual([expect.stringContaining('**')]);
    expect(parseInline('a [b](http://x').errors).toEqual([expect.stringContaining('link')]);
  });
});

describe('parseBody: khối văn bản', () => {
  it('đoạn văn nối các dòng liền nhau, ngăn bằng dòng trống', () => {
    const { blocks, errors } = parseBody('Line one\nline two.\n\nSecond para.');
    expect(errors).toEqual([]);
    expect(blocks).toEqual([
      { _type: 'block', style: 'normal', children: [text('Line one line two.')], markDefs: [] },
      { _type: 'block', style: 'normal', children: [text('Second para.')], markDefs: [] },
    ]);
  });

  it('## là H2, ### là H3', () => {
    const { blocks } = parseBody('## What it means\n### For importers');
    expect(blocks.map((b) => (b._type === 'block' ? b.style : b._type))).toEqual(['h2', 'h3']);
  });

  it('danh sách gạch đầu dòng và đánh số, mỗi mục một khối', () => {
    const { blocks, errors } = parseBody('- one\n* two\n\n1. first\n2. **second**');
    expect(errors).toEqual([]);
    expect(blocks).toEqual([
      expect.objectContaining({ listItem: 'bullet', level: 1, children: [text('one')] }),
      expect.objectContaining({ listItem: 'bullet', level: 1, children: [text('two')] }),
      expect.objectContaining({ listItem: 'number', level: 1, children: [text('first')] }),
      expect.objectContaining({ listItem: 'number', children: [text('second', ['strong'])] }),
    ]);
  });
});

describe('parseBody: khối :::', () => {
  it('figure, quote, callout', () => {
    const md = [
      '::: figure file=chart.png',
      'alt: Bar chart of occupancy',
      'caption: Occupancy by quarter',
      'credit: JLL, 2026',
      ':::',
      '',
      '::: quote',
      'text: Book early.',
      'attribution: JLL Vietnam',
      ':::',
      '',
      '::: callout',
      'title: Tip',
      'text: Plan four weeks ahead.',
      ':::',
      '',
      '::: callout',
      'text: No title here.',
      ':::',
    ].join('\n');
    const { blocks, errors } = parseBody(md);
    expect(errors).toEqual([]);
    expect(blocks).toEqual([
      {
        _type: 'figure',
        file: 'chart.png',
        alt: 'Bar chart of occupancy',
        caption: 'Occupancy by quarter',
        credit: 'JLL, 2026',
      },
      { _type: 'pullQuote', text: 'Book early.', attribution: 'JLL Vietnam' },
      { _type: 'callout', title: 'Tip', text: 'Plan four weeks ahead.' },
      { _type: 'callout', text: 'No title here.' },
    ]);
  });

  it('khối chưa đóng, loại lạ, ô lạ thì báo lỗi có số dòng', () => {
    expect(parseBody('::: figure file=a.png\nalt: x').errors).toEqual([
      expect.stringMatching(/dòng 1.*:::/),
    ]);
    expect(parseBody('::: table\n:::').errors).toEqual([expect.stringMatching(/dòng 1.*table/)]);
    expect(parseBody('::: quote\ntext: a\nauthor: b\n:::').errors).toEqual([
      expect.stringMatching(/dòng 3.*author/),
    ]);
  });
});

describe('parseBody: cú pháp không hỗ trợ thì báo lỗi, không bỏ qua', () => {
  it.each([
    ['# Title', 'H1'],
    ['#### Small', 'H4'],
    ['![alt](a.png)', 'figure'],
    ['| a | b |', 'bảng'],
    ['<div>x</div>', 'HTML'],
    ['> quoted', 'quote'],
    ['```\ncode\n```', 'code'],
    ['- a\n  - nested', 'lồng'],
  ])('%s', (md, hint) => {
    const { errors } = parseBody(md);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0]).toContain(hint);
    expect(errors[0]).toMatch(/^dòng \d+/);
  });

  it('lỗi chữ đậm chưa đóng mang số dòng của đoạn', () => {
    expect(parseBody('ok\n\nbad **bold').errors).toEqual([expect.stringMatching(/^dòng 3/)]);
  });

  it('số dòng cộng thêm khi thân bài bắt đầu sau phần đầu', () => {
    expect(parseBody('# x', 10).errors[0]).toMatch(/^dòng 11/);
  });
});
