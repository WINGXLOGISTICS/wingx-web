import { describe, expect, it } from 'vitest';
import { dataBlockIssues, dataBlockText, type DraftDataBlock } from './datablocks';
import { parseBody } from './markdown';

// SPEC R17: 6 khối số liệu dạng chữ. Mỗi khối có ca đạt, thiếu ô, sai số phần, vượt giới hạn.

const fence = (kind: string, ...lines: string[]) => `::: ${kind}\n${lines.join('\n')}\n:::`;
const one = (md: string) => {
  const r = parseBody(md);
  return { block: r.blocks[0] as DraftDataBlock, errors: r.errors };
};
const tail = ['caption: Cap', 'credit: WingX Logistics'];

describe('stats', () => {
  it('đọc tiêu đề, dòng phụ, mục 2 đến 4 phần', () => {
    const { block, errors } = one(
      fence(
        'stats',
        'title: Three projects',
        'subtitle: As reported',
        'item: Can Gio port | about VND 128,873 billion | 571 ha | Approved 29 Apr 2026',
        'item: Free Trade Zone | 4,174 ha',
        'item: Terminal | USD 2 billion | | Named 16 Dec 2026',
        ...tail,
      ),
    );
    expect(errors).toEqual([]);
    expect(block).toEqual({
      _type: 'stats',
      title: 'Three projects',
      subtitle: 'As reported',
      items: [
        {
          label: 'Can Gio port',
          value: 'about VND 128,873 billion',
          note: '571 ha',
          date: 'Approved 29 Apr 2026',
        },
        { label: 'Free Trade Zone', value: '4,174 ha' },
        { label: 'Terminal', value: 'USD 2 billion', date: 'Named 16 Dec 2026' },
      ],
      caption: 'Cap',
      credit: 'WingX Logistics',
    });
    expect(dataBlockIssues(block)).toEqual([]);
  });

  it('sai số phần thì báo lỗi có số dòng', () => {
    expect(one(fence('stats', 'title: T', 'item: only label', ...tail)).errors).toEqual([
      'dòng 3: dòng item của khối stats cần 2 đến 4 phần ngăn bằng |, đang có 1',
    ]);
  });

  it('thiếu tiêu đề, chú thích, nguồn; quá 6 mục', () => {
    const items = Array.from({ length: 7 }, (_, i) => `item: L${i} | ${i}`);
    const { block } = one(fence('stats', ...items));
    expect(dataBlockIssues(block)).toEqual([
      'title: bắt buộc, đang trống',
      'caption: bắt buộc, đang trống',
      'credit: bắt buộc, đang trống',
      'items: có 7 mục, cần từ 1 đến 6 mục',
    ]);
  });
});

describe('checklist', () => {
  it('đạt; dưới 2 việc thì lỗi', () => {
    const ok = one(
      fence('checklist', 'title: Before Tet', 'item: Book space', 'item: Confirm trucks', ...tail),
    );
    expect(ok.block).toMatchObject({ _type: 'checklist', items: ['Book space', 'Confirm trucks'] });
    expect(dataBlockIssues(ok.block)).toEqual([]);
    const few = one(fence('checklist', 'title: T', 'item: One', ...tail));
    expect(dataBlockIssues(few.block)).toEqual(['items: có 1 mục, cần từ 2 đến 10 mục']);
  });
});

describe('timeline', () => {
  it('mốc có ngày hoặc nhãn, đúng 2 phần', () => {
    const ok = one(
      fence(
        'timeline',
        'title: New rules',
        'item: 2027-03-01 | Law takes effect',
        'item: Before Tet | Book trucks',
        ...tail,
      ),
    );
    expect(ok.errors).toEqual([]);
    expect(ok.block).toMatchObject({
      items: [
        { when: '2027-03-01', text: 'Law takes effect' },
        { when: 'Before Tet', text: 'Book trucks' },
      ],
    });
    expect(dataBlockIssues(ok.block)).toEqual([]);
    expect(one(fence('timeline', 'title: T', 'item: a | b | c', ...tail)).errors).toEqual([
      'dòng 3: dòng item của khối timeline cần 2 phần ngăn bằng |, đang có 3',
    ]);
  });
});

describe('bars', () => {
  it('single: nhãn | số | chữ hiện trên thanh', () => {
    const ok = one(
      fence(
        'bars',
        'title: Asking rent',
        'unit: VND per m² per month',
        'type: single',
        'row: Ho Chi Minh City | 150000 | VND 150,000',
        'row: Dong Nai | 0 | VND 0',
        ...tail,
      ),
    );
    expect(ok.errors).toEqual([]);
    expect(ok.block).toMatchObject({
      _type: 'bars',
      kind: 'single',
      rows: [
        { label: 'Ho Chi Minh City', values: [150000], texts: ['VND 150,000'] },
        { label: 'Dong Nai', values: [0], texts: ['VND 0'] },
      ],
    });
    expect(dataBlockIssues(ok.block)).toEqual([]);
  });

  it('grouped và stacked: tên nhóm ở series, mỗi nhóm một cặp số | chữ', () => {
    const ok = one(
      fence(
        'bars',
        'title: T',
        'unit: %',
        'type: stacked',
        'series: Green | Yellow | Red',
        'row: Q1 | 60 | 60% | 30 | 30% | 10 | 10%',
        'row: Q2 | 50 | 50% | 30 | 30% | 20 | 20%',
        ...tail,
      ),
    );
    expect(ok.errors).toEqual([]);
    expect(ok.block).toMatchObject({ series: ['Green', 'Yellow', 'Red'] });
    expect(dataBlockIssues(ok.block)).toEqual([]);
    expect(
      one(
        fence(
          'bars',
          'title: T',
          'unit: %',
          'type: grouped',
          'series: A | B',
          'row: Q1 | 1 | 1',
          ...tail,
        ),
      ).errors,
    ).toEqual([
      'dòng 6: dòng row của khối bars (grouped, 2 nhóm) cần 5 phần ngăn bằng |, đang có 3',
    ]);
  });

  it('range: số nhỏ không lớn hơn số lớn', () => {
    const md = fence(
      'bars',
      'title: T',
      'unit: USD/m²',
      'type: range',
      'row: HCMC | 3 | 4.5 | USD 3 to 4.5',
      'row: Binh Duong | 5 | 4 | USD 5 to 4',
      ...tail,
    );
    const { block, errors } = one(md);
    expect(errors).toEqual([]);
    expect(dataBlockIssues(block)).toEqual(['rows[1]: số nhỏ (5) lớn hơn số lớn (4)']);
  });

  it('ô số không phải số, kiểu lạ, thiếu đơn vị, quá 12 dòng', () => {
    expect(one(fence('bars', 'type: single', 'row: A | 1,000 | x')).errors).toEqual([
      'dòng 3: "1,000" không phải số (viết 1000 hoặc 4.5, không dấu phẩy)',
    ]);
    expect(one(fence('bars', 'type: pie', 'row: A | 1 | x')).errors).toEqual([
      'dòng 2: type của khối bars phải là single, grouped, stacked hoặc range',
    ]);
    const rows = Array.from({ length: 13 }, (_, i) => `row: R${i} | ${i} | ${i}`);
    const { block } = one(fence('bars', 'title: T', 'type: single', ...rows, ...tail));
    expect(dataBlockIssues(block)).toEqual([
      'unit: bắt buộc, đang trống',
      'rows: có 13 dòng, cần từ 2 đến 12 dòng',
    ]);
  });

  it('grouped cần ít nhất 2 nhóm', () => {
    const { errors } = one(fence('bars', 'type: grouped', 'series: Only', 'row: A | 1 | 1'));
    expect(errors).toEqual(['dòng 3: khối bars kiểu grouped cần ít nhất 2 tên nhóm ở series']);
  });
});

describe('card', () => {
  it('ảnh chụp, tiêu đề, 2 đến 6 dòng nhãn: nội dung', () => {
    const ok = one(
      fence(
        'card',
        'file: ftl.jpg',
        'alt: A truck at a warehouse dock',
        'imageCredit: WingX Logistics',
        'title: FTL',
        'row: Best for | Full loads',
        'row: Lead time | Book 2 days ahead',
        ...tail,
      ),
    );
    expect(ok.errors).toEqual([]);
    expect(ok.block).toMatchObject({
      _type: 'card',
      file: 'ftl.jpg',
      rows: [
        { label: 'Best for', text: 'Full loads' },
        { label: 'Lead time', text: 'Book 2 days ahead' },
      ],
    });
    expect(dataBlockIssues(ok.block)).toEqual([]);
    const bad = one(fence('card', 'title: FTL', 'row: Only | one', ...tail));
    expect(dataBlockIssues(bad.block)).toEqual([
      'file: bắt buộc, đang trống',
      'alt: bắt buộc, đang trống',
      'imageCredit: bắt buộc, đang trống',
      'rows: có 1 dòng, cần từ 2 đến 6 dòng',
    ]);
  });
});

describe('table', () => {
  it('dòng tiêu đề cột, mỗi dòng đủ số cột', () => {
    const ok = one(
      fence(
        'table',
        'head: | Bonded warehouse | CFS',
        'row: Holds | Duty-suspended goods | LCL cargo',
        'row: Time limit | 1 year | 30 days',
        ...tail,
      ),
    );
    expect(ok.errors).toEqual([]);
    expect(ok.block).toMatchObject({
      _type: 'table',
      head: ['', 'Bonded warehouse', 'CFS'],
      rows: [
        { cells: ['Holds', 'Duty-suspended goods', 'LCL cargo'] },
        { cells: ['Time limit', '1 year', '30 days'] },
      ],
    });
    expect(dataBlockIssues(ok.block)).toEqual([]);
    expect(one(fence('table', 'head: A | B', 'row: 1 | 2 | 3', ...tail)).errors).toEqual([
      'dòng 3: dòng row của khối table cần 2 phần ngăn bằng | (bằng số cột ở head), đang có 3',
    ]);
  });

  it('2 đến 4 cột, 2 đến 8 dòng', () => {
    const { block } = one(
      fence('table', 'head: A | B | C | D | E', 'row: 1 | 2 | 3 | 4 | 5', ...tail),
    );
    expect(dataBlockIssues(block)).toEqual([
      'head: có 5 cột, cần từ 2 đến 4 cột',
      'rows: có 1 dòng, cần từ 2 đến 8 dòng',
    ]);
  });
});

describe('bảng Markdown và ô lạ', () => {
  it('bảng | ngoài khối báo dùng ::: table', () => {
    expect(parseBody('| a | b |').errors).toEqual([
      'dòng 1: bảng không hỗ trợ, dùng khối ::: table',
    ]);
  });
  it('ô lạ trong khối mới thì báo các ô được dùng', () => {
    expect(one(fence('checklist', 'title: T', 'row: x')).errors).toEqual([
      'dòng 3: ô "row" không có trong khối checklist (dùng title, caption, credit, item)',
    ]);
  });
});

describe('dataBlockText', () => {
  it('đủ chữ để rà quy tắc nội dung và thuật ngữ', () => {
    const { block } = one(
      fence('stats', 'title: T', 'subtitle: S', 'item: L | V | N | D', ...tail),
    );
    expect(dataBlockText(block)).toEqual(['T', 'S', 'L', 'V', 'N', 'D', 'Cap', 'WingX Logistics']);
  });
});
