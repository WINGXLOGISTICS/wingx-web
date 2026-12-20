import { describe, expect, it } from 'vitest';
import {
  eyebrow,
  graphicSrc,
  graphicSrcSet,
  matchLine,
  matchWarehouses,
  otherWarehouses,
  photoSrc,
  photoSrcSet,
  stageSources,
  stepPhoto,
} from './warehouse-view';

const cdn = 'https://cdn.sanity.io/images/zr3zhc01/production/abc-1200x1600.jpg';

describe('hình đồ họa trong bài blog (chữ, nét mảnh)', () => {
  const png = 'https://cdn.sanity.io/images/zr3zhc01/production/abc-1600x900.png';

  it('giữ PNG không nén mất dữ liệu, không phóng to quá ảnh gốc', () => {
    expect(graphicSrc(png, 1440)).toBe(`${png}?w=1440&fit=max&fm=png`);
    expect(graphicSrc(png, 1440)).not.toMatch(/auto=format|q=/);
  });

  it('srcset theo danh sách bề rộng; ảnh không phải Sanity giữ nguyên', () => {
    expect(graphicSrcSet(png, [720, 1440])).toBe(
      `${png}?w=720&fit=max&fm=png 720w, ${png}?w=1440&fit=max&fm=png 1440w`,
    );
    expect(graphicSrc('/og.png', 720)).toBe('/og.png');
  });

  it('hình JPG trong bài là ảnh chụp: giữ cách của ảnh chụp', () => {
    expect(graphicSrc(cdn, 1440)).toBe(photoSrc(cdn, 1440));
    expect(graphicSrcSet('/og.png', [720])).toBeUndefined();
  });
});

describe('ảnh kho', () => {
  it('ảnh Sanity lấy đúng bề rộng, định dạng tự chọn', () => {
    expect(photoSrc(cdn, 640)).toBe(`${cdn}?w=640&fit=max&auto=format&q=75`);
  });

  it('ảnh không phải của Sanity (dữ liệu mẫu) giữ nguyên', () => {
    expect(photoSrc('/home-map.svg', 640)).toBe('/home-map.svg');
    expect(photoSrcSet('/home-map.svg', [320, 640])).toBeUndefined();
  });

  it('srcset theo danh sách bề rộng', () => {
    expect(photoSrcSet(cdn, [320, 640])).toBe(
      `${cdn}?w=320&fit=max&auto=format&q=75 320w, ${cdn}?w=640&fit=max&auto=format&q=75 640w`,
    );
  });

  // SPEC R8 Đợt 4, mục 9: ảnh lớn trang kho, điện thoại tải bản rộng 640px.
  it('ảnh lớn: điện thoại một bản 640px, máy tính chọn theo bề rộng', () => {
    const s = stageSources(cdn);
    expect(s.mobile).toBe(`${cdn}?w=640&fit=max&auto=format&q=75`);
    expect(s.desktopSrcSet).toContain('960w');
    expect(s.desktopSrcSet).not.toContain(' 640w');
  });

  it('ảnh lớn không phải của Sanity: không tách bản điện thoại', () => {
    expect(stageSources('/home-map.svg')).toEqual({ mobile: null, desktopSrcSet: undefined });
  });

  it('nút trước/sau quay vòng', () => {
    expect(stepPhoto(0, 5, -1)).toBe(4);
    expect(stepPhoto(4, 5, 1)).toBe(0);
    expect(stepPhoto(2, 5, 1)).toBe(3);
  });
});

describe('kho', () => {
  const list = ['a', 'b', 'c'].map((slug) => ({ slug }));

  it('kho khác bỏ kho đang xem, giữ thứ tự', () => {
    expect(otherWarehouses(list, 'b').map((w) => w.slug)).toEqual(['a', 'c']);
  });

  it('eyebrow ghi mã và vùng viết hoa', () => {
    expect(eyebrow({ code: 'ST3', region: 'Ho Chi Minh City (former Binh Duong)' })).toBe(
      'ST3 · HO CHI MINH CITY (FORMER BINH DUONG)',
    );
  });
});

describe('bộ lọc "What do you store?"', () => {
  const list = [
    { code: 'AS', cargoTypes: ['general'] },
    { code: 'DG', cargoTypes: ['chemicals'] },
    { code: 'LD', cargoTypes: ['general', 'bonded'] },
  ];

  it('lọc theo loại hàng nhận trong Sanity', () => {
    expect(matchWarehouses(list, 'general').map((w) => w.code)).toEqual(['AS', 'LD']);
    expect(matchWarehouses(list, 'chemicals').map((w) => w.code)).toEqual(['DG']);
    expect(matchWarehouses(list, 'bonded').map((w) => w.code)).toEqual(['LD']);
  });

  it('dòng đếm theo mockup, số ít và số nhiều', () => {
    expect(matchLine(1)).toBe('1 WAREHOUSE FITS');
    expect(matchLine(5)).toBe('5 WAREHOUSES FIT');
  });
});
