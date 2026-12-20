import { describe, expect, it } from 'vitest';
import { QUERY } from './sanity';

// SPEC R14 mục 4: địa chỉ trong Sanity thành { en, vi }; email báo giá đọc được cả dạng cũ và mới.
describe('truy vấn Sanity', () => {
  it('địa chỉ: lấy bản en của ô hai ngôn ngữ, không có thì lấy chữ cũ', () => {
    expect(QUERY).toContain('"address": coalesce(address.en, address)');
  });
});
