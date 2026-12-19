import { describe, expect, it } from 'vitest';
// @ts-expect-error: file .mjs không có kiểu
import { privacyDoc, RETENTION_MONTHS, SECTIONS } from './seed-privacy.mjs';

// SPEC R8 Đợt 3, mục 3: bản nháp đủ các mục, khớp quyết định của Nhi, chưa có ngày duyệt.
describe('bản nháp Privacy policy', () => {
  const text = (SECTIONS as { heading: string; body: string }[])
    .map((s) => `${s.heading}\n${s.body}`)
    .join('\n');

  it('đủ các mục SPEC yêu cầu', () => {
    for (const h of [
      'What we collect',
      'Why we use it',
      'Where it is kept',
      'How long we keep it',
      'Your choices',
      'Cookies',
    ]) {
      expect(text).toContain(h);
    }
  });

  it('lưu 24 tháng (Nhi chốt), email duy nhất info@, không hứa thời gian trả lời', () => {
    expect(RETENTION_MONTHS).toBe(24);
    expect(text).toContain('24 months');
    expect(text.match(/[\w.+-]+@[\w.-]+/g)).toEqual(['info@wingx-logistics.vn']);
    expect(text).toContain('as soon as possible');
    expect(text).not.toMatch(/within \d+|\d+ (hours|days) to reply/i);
  });

  it('nêu ô "How did you find WingX?" là không bắt buộc (SPEC R10, mục 5), không cookie theo dõi', () => {
    const collect = (SECTIONS as { heading: string; body: string }[]).find(
      (s) => s.heading === 'What we collect',
    )!.body;
    expect(collect).toContain('how you found WingX (if you tell us)');
    expect(text).toContain('does not use cookies to track you and has no advertising tools');
  });

  it('nêu ô nguồn gửi kèm form, lưu trong tab, không cookie (SPEC R12 Đợt 1)', () => {
    const collect = (SECTIONS as { heading: string; body: string }[]).find(
      (s) => s.heading === 'What we collect',
    )!.body;
    expect(collect).toContain('the first page you opened on this site');
    expect(collect).toContain('the name of the website that sent you here');
    expect(collect).toContain('the campaign code in the link you followed');
    expect(collect).toContain('only until you close the tab');
  });

  it('nêu Umami: không cookie, không lưu IP, không ghi nội dung form (SPEC R12 Đợt 2)', () => {
    const cookies = (SECTIONS as { heading: string; body: string }[]).find(
      (s) => s.heading === 'Cookies',
    )!.body;
    expect(cookies).toContain('Umami');
    expect(cookies).toContain('sets no cookies');
    expect(cookies).toContain('does not store your IP address');
    expect(cookies).toContain('never what you type into the quote form');
  });

  it('tài liệu chưa có ngày duyệt', () => {
    const doc = privacyDoc('2026-12-18');
    expect(doc._id).toBe('privacyPolicy');
    expect(doc.approvedAt).toBeUndefined();
    expect(doc.sections).toHaveLength(SECTIONS.length);
  });
});
