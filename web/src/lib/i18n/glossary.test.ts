import { describe, expect, it } from 'vitest';
import { aboutText } from '../../content/about';
import { blogText } from '../../content/blog';
import { careersText } from '../../content/careers';
import { allInOneText } from '../../content/all-in-one';
import { notFoundText } from '../../content/not-found';
import { trackingText } from '../../content/tracking';
import { homeText } from '../../content/home';
import { transportText } from '../../content/transport';
import { warehouseText } from '../../content/warehouse';
import {
  firstUseIssues,
  glossaryEnglish,
  glossaryNote,
  GLOSSARY,
  SHORT_FIRST_USE,
  shortForm,
} from './glossary';

/** Mọi chữ trong một object nội dung, theo thứ tự khai báo (gần với thứ tự trên trang). */
function strings(v: unknown): string[] {
  if (typeof v === 'string') return [v];
  if (typeof v === 'function') {
    const out = (v as (...a: unknown[]) => unknown)(6, 150000, 1000);
    return typeof out === 'string' ? [out] : [];
  }
  if (Array.isArray(v)) return v.flatMap(strings);
  if (v && typeof v === 'object') return Object.values(v).flatMap(strings);
  return [];
}

describe('firstUseIssues (SPEC R14 mục 8)', () => {
  it('lần đầu viết đủ, lần sau viết tắt: không lỗi', () => {
    expect(firstUseIssues(`Dịch vụ ${GLOSSARY.FCL}. Giá FCL theo tuyến.`)).toEqual([]);
    expect(firstUseIssues(`Tra ${GLOSSARY.HS} cho lô hàng, mã HS gồm 8 số.`)).toEqual([]);
  });

  it('lần đầu chỉ viết tắt: báo lỗi, kể cả khi sau đó có viết đủ', () => {
    expect(firstUseIssues('Giá FCL rẻ.')).toEqual(['FCL']);
    expect(firstUseIssues(`Giá LCL, rồi ${GLOSSARY.LCL}.`)).toEqual(['LCL']);
  });

  it('không nhầm chữ nằm trong từ khác', () => {
    expect(firstUseIssues('VATTU, HSBC, ICDx')).toEqual([]);
  });
});

// Ngoại lệ R14 mục 8 (Nhi chốt 20/12/2026): "Viết tắt – nghĩa tiếng Việt" chỉ ở chỗ có tên.
describe('firstUseIssues: ngoại lệ chữ ngắn trong thẻ', () => {
  const tech = SHORT_FIRST_USE['home.different.technology']!;

  it('thẻ Công nghệ: đúng 3 dòng Nhi duyệt', () => {
    expect(tech).toEqual(['OMS – quản lý đơn hàng', 'WMS – quản lý kho', 'TMS – quản lý vận tải']);
  });

  it('chỉ chấp nhận khi truyền đúng danh sách của chỗ đó', () => {
    const text = `Phần mềm:\n${tech.join('\n')}\nOMS chạy trên web.`;
    expect(firstUseIssues(text)).toEqual(['OMS', 'WMS', 'TMS']);
    expect(firstUseIssues(text, tech)).toEqual([]);
  });

  it('không nới quy tắc chung: dạng ngắn khác, hoặc dạng ngắn không ở lần đầu, vẫn báo lỗi', () => {
    expect(firstUseIssues('DC – kho phân phối', tech)).toEqual(['DC']);
    expect(firstUseIssues(`Dùng OMS.\n${tech[0]}`, tech)).toEqual(['OMS']);
  });

  it('shortForm lấy nghĩa tiếng Việt từ bảng', () => {
    expect(shortForm('FCL')).toBe('FCL – hàng nguyên container');
  });

  it('trang Vận tải: 4 dòng dạng ngắn lấy từ bảng', () => {
    expect(SHORT_FIRST_USE['transport.hero']).toEqual([
      'FCL – hàng nguyên container',
      'LCL – hàng lẻ ghép container',
      'FTL – thuê nguyên xe',
      'LTL – hàng lẻ ghép xe',
    ]);
  });
});

describe('glossaryNote: dòng viết đủ trước chữ lấy từ dữ liệu (nhãn dịch vụ kho)', () => {
  it('chỉ các từ viết tắt có trong chữ và chưa viết đủ, theo thứ tự bảng', () => {
    expect(glossaryNote(['eCom FFM', 'DC', 'Hóa chất nguy hiểm (DG)'])).toBe(
      `${GLOSSARY.DC}; ${GLOSSARY.FFM}; ${GLOSSARY.DG}.`,
    );
    expect(glossaryNote(['OMS, WMS, TMS'])).toBe(
      `${GLOSSARY.OMS}; ${GLOSSARY.WMS}; ${GLOSSARY.TMS}.`,
    );
  });

  it('không có từ viết tắt, hoặc đã viết đủ: không có dòng', () => {
    expect(glossaryNote(['Kho An Sương'])).toBeNull();
    expect(glossaryNote([`${GLOSSARY.DC}`, 'DC'])).toBeNull();
  });

  it('đặt dòng trước chữ thì lần đầu là bản viết đủ', () => {
    const texts = ['Retail FFM', 'Ngoại quan hoặc CFS'];
    expect(firstUseIssues([glossaryNote(texts), ...texts].join('\n'))).toEqual([]);
  });
});

describe('chữ tiếng Việt trên các trang đúng quy tắc viết tắt', () => {
  const pages = {
    home: homeText.vi,
    warehouse: warehouseText.vi,
    transport: transportText.vi,
    allInOne: allInOneText.vi,
    about: aboutText.vi,
    tracking: trackingText.vi,
    notFound: notFoundText.vi,
    careers: careersText.vi,
    blog: blogText.vi,
  };
  // Chỗ dùng ngoại lệ chữ ngắn (R14 mục 8), theo trang.
  const allow: Partial<Record<keyof typeof pages, readonly string[]>> = {
    home: SHORT_FIRST_USE['home.different.technology']!,
    transport: SHORT_FIRST_USE['transport.hero']!,
  };
  for (const [name, text] of Object.entries(pages)) {
    it(name, () => {
      expect(firstUseIssues(strings(text).join('\n'), allow[name as keyof typeof pages])).toEqual(
        [],
      );
    });
  }
});

// SPEC R18 mục 9a: thẻ "Chỉ vận tải" ghi viết tắt trong <abbr>, title là tên tiếng Anh đầy đủ.
describe('glossaryEnglish', () => {
  it('lấy tên tiếng Anh đầy đủ trong bảng', () => {
    expect(glossaryEnglish('FCL')).toBe('Full Container Load');
    expect(glossaryEnglish('LTL')).toBe('Less than Truckload');
  });

  it('không có trong bảng hoặc không có tên tiếng Anh thì null', () => {
    expect(glossaryEnglish('XYZ')).toBeNull();
    expect(glossaryEnglish('KCN')).toBeNull();
  });
});
