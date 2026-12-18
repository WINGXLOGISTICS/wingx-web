import { describe, expect, it } from 'vitest';
// @ts-expect-error: file .mjs không có kiểu
import { latestReleaseTag } from './latest-tag.mjs';

// SPEC R9: dựng lại web thật khi Publish bài và lúc 6:00. Web thật chỉ nhận tag v*,
// nên workflow dựng lại tag phát hành mới nhất với nội dung mới từ Sanity.
describe('latestReleaseTag', () => {
  it('chọn bản mới nhất theo số phiên bản, không theo thứ tự chữ', () => {
    expect(latestReleaseTag(['v1.2.2', 'v1.10.0', 'v1.9.1', 'v1.5.0'])).toBe('v1.10.0');
  });

  it('bỏ qua tag không phải bản phát hành', () => {
    expect(latestReleaseTag(['v1.5.0', 'v2.0.0-rc.1', 'backup', 'v1.4'])).toBe('v1.5.0');
  });

  it('không có tag phát hành thì trả null', () => {
    expect(latestReleaseTag([])).toBeNull();
    expect(latestReleaseTag(['test'])).toBeNull();
  });
});
