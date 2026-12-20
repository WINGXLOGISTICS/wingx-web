import { describe, expect, it } from 'vitest';
import {
  FILTER_SERVICES,
  HUB_TARGETS,
  SERVICE_CODES,
  hubDistances,
  hubLabel,
  serviceLabel,
  serviceTags,
} from './warehouse-services';

// SPEC R18 mục 16, 17, 18: một nguồn cho mã dịch vụ kho và 4 điểm đo khoảng cách.
describe('dịch vụ kho', () => {
  it('đủ 7 mã theo SPEC, đúng thứ tự', () => {
    expect(SERVICE_CODES).toEqual([
      'ecom-ffm',
      'retail-ffm',
      'dc',
      'bonded-cfs',
      'dg-chemical',
      'cross-border',
      'docking',
    ]);
  });

  it('bộ lọc trang Kho có mọi dịch vụ trừ dock, không có mục "Hóa chất" thường', () => {
    expect(FILTER_SERVICES).toEqual(SERVICE_CODES.filter((c) => c !== 'docking'));
    expect(FILTER_SERVICES).toHaveLength(6);
  });

  it('nhãn hai ngôn ngữ, viết tắt khớp bảng thuật ngữ', () => {
    expect(serviceLabel('dc', 'en')).toBe('DC');
    expect(serviceLabel('dg-chemical', 'vi')).toBe('Hóa chất nguy hiểm (DG)');
    // SPEC R18 mục 18: "Bonded or cross-border" đổi thành "Bonded or CFS".
    expect(serviceLabel('bonded-cfs', 'en')).toBe('Bonded or CFS');
    expect(serviceLabel('bonded-cfs', 'vi')).toBe('Ngoại quan hoặc CFS');
    expect(serviceLabel('cross-border', 'vi')).toBe('Thương mại điện tử xuyên biên giới');
    for (const c of SERVICE_CODES) {
      expect(serviceLabel(c, 'en').trim()).not.toBe('');
      expect(serviceLabel(c, 'vi').trim()).not.toBe('');
    }
  });

  it('serviceTags: bỏ mã lạ, bỏ trùng, xếp theo thứ tự chuẩn; dữ liệu cũ (không có ô) ra []', () => {
    expect(serviceTags(['docking', 'dc', 'chemicals', 'dc', 'ecom-ffm'])).toEqual([
      'ecom-ffm',
      'dc',
      'docking',
    ]);
    expect(serviceTags(undefined)).toEqual([]);
    expect(serviceTags(null)).toEqual([]);
  });
});

describe('4 điểm đo khoảng cách', () => {
  it('đúng 4 điểm, nhãn theo SPEC', () => {
    expect(HUB_TARGETS).toEqual(['cat-lai', 'tan-son-nhat', 'long-thanh', 'cai-mep-thi-vai']);
    expect(HUB_TARGETS.map((t) => hubLabel(t, 'en'))).toEqual([
      'Cat Lai port',
      'Tan Son Nhat airport',
      'Long Thanh airport',
      'Cai Mep – Thi Vai port cluster',
    ]);
    expect(HUB_TARGETS.map((t) => hubLabel(t, 'vi'))).toEqual([
      'cảng Cát Lái',
      'sân bay Tân Sơn Nhất',
      'sân bay Long Thành',
      'cụm cảng Cái Mép – Thị Vải',
    ]);
  });

  it('không nhắc Đồng Nai cho Cái Mép', () => {
    expect(hubLabel('cai-mep-thi-vai', 'vi')).not.toMatch(/Đồng Nai/);
    expect(hubLabel('cai-mep-thi-vai', 'en')).not.toMatch(/Dong Nai/);
  });

  it('hubDistances: chỉ hiện khi có ngày đo; bỏ dòng lỗi; xếp theo thứ tự 4 điểm', () => {
    const rows = [
      { target: 'long-thanh', km: 40 },
      { target: 'cat-lai', km: 25 },
      { target: 'vung-tau', km: 90 },
      { target: 'tan-son-nhat', km: -1 },
      { target: 'cai-mep-thi-vai' },
    ];
    expect(hubDistances(rows, '2026-12-21')).toEqual([
      { target: 'cat-lai', km: 25 },
      { target: 'long-thanh', km: 40 },
    ]);
    expect(hubDistances(rows, null)).toEqual([]);
    expect(hubDistances(undefined, '2026-12-21')).toEqual([]);
  });
});
