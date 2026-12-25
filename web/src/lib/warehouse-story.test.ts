import { describe, expect, it } from 'vitest';
import { parseStory, readMoreLinks, warehouseSpecs } from './warehouse-story';

// SPEC R23: đoạn giới thiệu riêng và thông số từng kho.
describe('parseStory', () => {
  it('dòng trống tách đoạn, dòng "- " thành danh sách', () => {
    expect(parseStory('Một.\n\nHai.\n- a\n- b')).toEqual([
      { type: 'p', lines: [['Một.']] },
      { type: 'p', lines: [['Hai.']] },
      { type: 'ul', lines: [['a'], ['b']] },
    ]);
  });

  it('link nội bộ và https thành link; địa chỉ khác giữ nguyên chữ', () => {
    expect(parseStory('Xem [kho A](/kho-bai/a/) nhé.')).toEqual([
      { type: 'p', lines: [['Xem ', { text: 'kho A', href: '/kho-bai/a/' }, ' nhé.']] },
    ]);
    expect(parseStory('[x](javascript:alert)')[0]!.lines[0]).toEqual(['[x](javascript:alert)']);
    expect(parseStory('[x](//evil.vn)')[0]!.lines[0]).toEqual(['[x](//evil.vn)']);
  });

  it('chữ trống thì không có đoạn nào', () => {
    expect(parseStory(null)).toEqual([]);
    expect(parseStory(' \n ')).toEqual([]);
  });
});

describe('readMoreLinks', () => {
  const post = {
    slug: 'a-vi',
    title: 'Bài A',
    language: 'vi',
    translation: { slug: 'a-en', title: 'Post A' },
  };
  it('lấy bài đúng ngôn ngữ, hoặc bản dịch của nó', () => {
    expect(readMoreLinks([post], 'vi')).toEqual([{ title: 'Bài A', href: '/blog/a-vi/' }]);
    expect(readMoreLinks([post], 'en')).toEqual([{ title: 'Post A', href: '/en/blog/a-en/' }]);
  });
  it('bài chưa đăng hoặc chưa có bản dịch thì bỏ', () => {
    expect(readMoreLinks([null, { ...post, translation: null }], 'en')).toEqual([]);
    expect(readMoreLinks(undefined, 'vi')).toEqual([]);
  });
});

describe('warehouseSpecs', () => {
  const raw = {
    stackHeight: 10,
    floorLoad: 3,
    dockDoors: 15,
    racking: true,
    receivingHours: '8:00–12:00',
    asOf: '2026-12-25',
  };
  it('mỗi số một dòng, theo ngôn ngữ', () => {
    expect(warehouseSpecs(raw, 'vi')).toEqual([
      { label: 'Chiều cao xếp hàng', value: '10 m' },
      { label: 'Tải trọng sàn', value: '3 tấn/m²' },
      { label: 'Cửa nhập hàng', value: '15 cửa' },
      { label: 'Kệ hàng', value: 'Có sẵn' },
      { label: 'Giờ nhận hàng', value: '8:00–12:00' },
    ]);
    expect(warehouseSpecs(raw, 'en').map((r) => r.value)).toEqual([
      '10 m',
      '3 tonnes/m²',
      '15 doors',
      'Installed',
      '8:00–12:00',
    ]);
  });
  it('ô trống hoặc số sai thì bỏ dòng; thiếu ngày thì bỏ cả bảng (quy tắc số liệu)', () => {
    expect(
      warehouseSpecs({ asOf: '2026-12-25', stackHeight: 0, dockDoors: null, racking: false }, 'vi'),
    ).toEqual([]);
    expect(warehouseSpecs({ ...raw, asOf: null }, 'vi')).toEqual([]);
    expect(warehouseSpecs(null, 'vi')).toEqual([]);
  });
});
