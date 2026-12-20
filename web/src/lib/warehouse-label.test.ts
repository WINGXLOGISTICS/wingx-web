import { describe, expect, it } from 'vitest';
import { khoName, warehouseLabel, warehouseName } from './warehouse-label';

// SPEC R8 Đợt 4, mục 7: ô chọn kho ghi tên kho và khu vực ngắn, không có mã nội bộ.
describe('warehouseLabel', () => {
  it('tên kho và khu vực ngắn', () => {
    expect(warehouseLabel({ name: 'Song Than 3', locality: 'Di An' })).toBe('Song Than 3 (Di An)');
  });

  it('chưa có khu vực ngắn thì chỉ tên kho', () => {
    expect(warehouseLabel({ name: 'An Suong', locality: null })).toBe('An Suong');
    expect(warehouseLabel({ name: 'An Suong', locality: '  ' })).toBe('An Suong');
  });
});

describe('khoName', () => {
  it('thêm "Kho" trước tên, không lặp khi tên đã có chữ Kho', () => {
    expect(khoName('Sóng Thần 3')).toBe('Kho Sóng Thần 3');
    expect(khoName('Sóng Thần 3', true)).toBe('kho Sóng Thần 3');
    expect(khoName('Kho hàng nguy hiểm')).toBe('Kho hàng nguy hiểm');
    expect(khoName('Kho hàng nguy hiểm', true)).toBe('kho hàng nguy hiểm');
  });
});

// SPEC R18 mục 17: tên hiện "Kho + địa danh" / "<Place> Warehouse"; dữ liệu chỉ giữ địa danh.
describe('warehouseName', () => {
  it('thêm chữ kho theo ngôn ngữ', () => {
    expect(warehouseName('An Suong', 'en')).toBe('An Suong Warehouse');
    expect(warehouseName('An Sương', 'vi')).toBe('Kho An Sương');
  });

  it('không lặp khi tên đã có chữ kho (dữ liệu cũ)', () => {
    expect(warehouseName('Dangerous goods warehouse', 'en')).toBe('Dangerous goods warehouse');
    expect(warehouseName('Kho hàng nguy hiểm', 'vi')).toBe('Kho hàng nguy hiểm');
  });

  it('ô chọn kho trong form dùng tên đầy đủ', () => {
    expect(warehouseLabel({ name: 'Song Than 3', locality: 'Di An' }, 'en')).toBe(
      'Song Than 3 Warehouse (Di An)',
    );
    expect(warehouseLabel({ name: 'Sóng Thần 3', locality: 'Dĩ An' }, 'vi')).toBe(
      'Kho Sóng Thần 3 (Dĩ An)',
    );
  });
});
