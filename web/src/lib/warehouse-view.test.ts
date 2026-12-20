import { describe, expect, it } from 'vitest';
import type { ServiceCode } from './warehouse-services';
import {
  eyebrow,
  graphicSrc,
  graphicSrcSet,
  matchLine,
  matchServices,
  parseServiceParam,
  serviceSearch,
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

describe('bộ lọc dịch vụ trang Kho (SPEC R18 mục 18)', () => {
  const list = [
    { code: 'AS', serviceTags: ['ecom-ffm', 'retail-ffm', 'dc'] as ServiceCode[] },
    { code: 'DG', serviceTags: ['dg-chemical'] as ServiceCode[] },
    { code: 'LD', serviceTags: ['ecom-ffm', 'dc', 'bonded-cfs', 'cross-border'] as ServiceCode[] },
    { code: 'OLD', serviceTags: [] as ServiceCode[] },
  ];

  it('chưa chọn gì: đủ mọi kho, kể cả kho dữ liệu cũ chưa có dịch vụ', () => {
    expect(matchServices(list, []).map((w) => w.code)).toEqual(['AS', 'DG', 'LD', 'OLD']);
  });

  it('chọn nhiều: kho làm đủ mọi dịch vụ đã chọn', () => {
    expect(matchServices(list, ['dc']).map((w) => w.code)).toEqual(['AS', 'LD']);
    expect(matchServices(list, ['dc', 'bonded-cfs']).map((w) => w.code)).toEqual(['LD']);
    expect(matchServices(list, ['dg-chemical', 'dc'])).toEqual([]);
  });

  it('đọc ?dv=: bỏ mã lạ, mã trùng và dock, theo thứ tự chuẩn', () => {
    expect(parseServiceParam('?dv=dc,ecom-ffm')).toEqual(['ecom-ffm', 'dc']);
    expect(parseServiceParam('?utm_source=x&dv=dc,%20dc,docking,abc')).toEqual(['dc']);
    expect(parseServiceParam('?dv=dc%2Cbonded-cfs')).toEqual(['dc', 'bonded-cfs']);
    expect(parseServiceParam('')).toEqual([]);
  });

  it('ghi ?dv= vào địa chỉ, giữ query khác, bỏ khi không chọn gì', () => {
    expect(serviceSearch('', ['dc', 'ecom-ffm'])).toBe('?dv=ecom-ffm,dc');
    expect(serviceSearch('?utm_source=x&dv=dc', ['bonded-cfs'])).toBe(
      '?utm_source=x&dv=bonded-cfs',
    );
    expect(serviceSearch('?utm_source=x&dv=dc', [])).toBe('?utm_source=x');
    expect(serviceSearch('?dv=dc', [])).toBe('');
  });

  it('dòng đếm theo mockup, số ít và số nhiều', () => {
    expect(matchLine(1)).toBe('1 WAREHOUSE FITS');
    expect(matchLine(5)).toBe('5 WAREHOUSES FIT');
  });
});
