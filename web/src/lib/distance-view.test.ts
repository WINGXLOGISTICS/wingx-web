import { describe, expect, it } from 'vitest';
import { distanceView } from './distance-view';

const withData = {
  hubDistances: [
    { target: 'cat-lai' as const, km: 35 },
    { target: 'tan-son-nhat' as const, km: 5 },
    { target: 'long-thanh' as const, km: 70 },
    { target: 'cai-mep-thi-vai' as const, km: 85 },
  ],
  distancesAsOf: '2026-12-20',
};

// SPEC R18 mục 16: khoảng cách từ kho tới 4 điểm, có ngày đo; chú thích đúng chữ SPEC.
describe('distanceView', () => {
  it('bản Anh: nhãn điểm, "about … km", chú thích có ngày', () => {
    expect(distanceView(withData, 'en')).toEqual({
      rows: [
        { target: 'cat-lai', label: 'Cat Lai port', km: 'about 35 km' },
        { target: 'tan-son-nhat', label: 'Tan Son Nhat airport', km: 'about 5 km' },
        { target: 'long-thanh', label: 'Long Thanh airport', km: 'about 70 km' },
        { target: 'cai-mep-thi-vai', label: 'Cai Mep – Thi Vai port cluster', km: 'about 85 km' },
      ],
      note: 'Estimated road distance, Google Maps, 20 Dec 2026',
    });
  });

  it('bản Việt: "khoảng … km", ngày 20/12/2026, Cái Mép không ghi Đồng Nai', () => {
    const v = distanceView(withData, 'vi')!;
    expect(v.rows.map((r) => r.km)).toEqual([
      'khoảng 35 km',
      'khoảng 5 km',
      'khoảng 70 km',
      'khoảng 85 km',
    ]);
    expect(v.rows[3]!.label).toBe('cụm cảng Cái Mép – Thị Vải');
    expect(v.note).toBe('Khoảng cách đường bộ ước tính, Google Maps, 20/12/2026');
    for (const r of v.rows) expect(r.label).not.toMatch(/Đồng Nai|Dong Nai/);
  });

  it('dữ liệu cũ: không có ngày hoặc không có số thì ẩn khối', () => {
    expect(distanceView({ ...withData, distancesAsOf: null }, 'en')).toBeNull();
    expect(distanceView({ ...withData, hubDistances: [] }, 'vi')).toBeNull();
    expect(distanceView({}, 'en')).toBeNull();
  });
});
