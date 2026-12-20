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
import { firstUseIssues, glossaryEnglish, GLOSSARY } from './glossary';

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
  for (const [name, text] of Object.entries(pages)) {
    it(name, () => {
      expect(firstUseIssues(strings(text).join('\n'))).toEqual([]);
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
