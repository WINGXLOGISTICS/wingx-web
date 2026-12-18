import { describe, expect, it } from 'vitest';
import { warehouseLabel } from './warehouse-label';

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
