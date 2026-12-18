import { describe, expect, it } from 'vitest';
import { privacyState, splitEmail } from './privacy';

// SPEC R8 Đợt 3, mục 3: trang Privacy chỉ lên web thật khi đã duyệt; staging hiện bản nháp.

const doc = {
  updatedAt: '2026-12-18',
  approvedAt: null,
  sections: [{ heading: 'What we collect', body: 'Your name.' }],
};

describe('privacyState', () => {
  it('chưa duyệt: staging và máy hiện bản nháp, web thật ẩn', () => {
    expect(privacyState(doc, 'staging')).toBe('draft');
    expect(privacyState(doc, 'local')).toBe('draft');
    expect(privacyState(doc, 'production')).toBe('hidden');
  });

  it('đã duyệt: hiện ở mọi nơi', () => {
    const ok = { ...doc, approvedAt: '2026-12-20' };
    expect(privacyState(ok, 'production')).toBe('live');
    expect(privacyState(ok, 'staging')).toBe('live');
  });

  it('thiếu tài liệu, ngày cập nhật hoặc nội dung thì ẩn', () => {
    expect(privacyState(null, 'staging')).toBe('hidden');
    expect(privacyState({ ...doc, updatedAt: null }, 'staging')).toBe('hidden');
    expect(privacyState({ ...doc, sections: [] }, 'staging')).toBe('hidden');
  });
});

describe('splitEmail', () => {
  it('tách địa chỉ email để làm link', () => {
    expect(splitEmail('Email info@wingx-logistics.vn to ask.')).toEqual([
      'Email ',
      { email: 'info@wingx-logistics.vn' },
      ' to ask.',
    ]);
    expect(splitEmail('No email here.')).toEqual(['No email here.']);
  });
});
