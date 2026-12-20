import { describe, expect, it } from 'vitest';
import {
  APPLICANT_HEADERS,
  applicantsFolderName,
  applicantCutoff,
  expiredApplicantRows,
  applicantRow,
  cvFileName,
  isRef,
  roleFolderName,
  type Application,
} from './applicant';

const app: Application = {
  ref: 'UV-2612-0418',
  job_slug: 'marketing-intern',
  job_title: 'Marketing Intern',
  name: 'Nguyễn Minh Anh',
  phone: '0901 234 567',
  email: 'minhanh@example.com',
  link: '',
  why: '=HYPERLINK("http://x")',
  found_via: 'LinkedIn',
  created_at: '2026-12-20T09:12:00+07:00',
  env: 'staging',
};

describe('sheet Applicants', () => {
  it('một dòng đủ cột theo tiêu đề, chặn công thức', () => {
    const row = applicantRow(app, 'https://drive.google.com/file/d/abc/view');
    expect(row).toHaveLength(APPLICANT_HEADERS.length);
    expect(row[APPLICANT_HEADERS.indexOf('Mã hồ sơ')]).toBe('UV-2612-0418');
    expect(row[APPLICANT_HEADERS.indexOf('Điện thoại')]).toBe('0901 234 567');
    expect(row[APPLICANT_HEADERS.indexOf('Lý do phù hợp')]).toBe('\'=HYPERLINK("http://x")');
    expect(row[APPLICANT_HEADERS.indexOf('CV')]).toContain('drive.google.com');
  });

  it('tên file CV có mã và tên, bỏ ký tự lạ', () => {
    expect(cvFileName(app)).toBe('UV-2612-0418 Nguyễn Minh Anh.pdf');
    expect(cvFileName({ ...app, name: 'a/b\\c:<d>' })).toBe('UV-2612-0418 a b c d.pdf');
    expect(cvFileName({ ...app, name: '' })).toBe('UV-2612-0418.pdf');
  });

  it('thư mục theo tên vị trí', () => {
    expect(roleFolderName(app)).toBe('Marketing Intern');
    expect(roleFolderName({ job_slug: 'x' })).toBe('x');
  });

  it('chỉ nhận mã hồ sơ đúng dạng', () => {
    expect(isRef('UV-2612-0418')).toBe(true);
    expect(isRef('WX-2026-0001')).toBe(false);
    expect(isRef('UV-2612-0418/../x')).toBe(false);
  });
});

describe('xóa hồ sơ quá 12 tháng', () => {
  const now = new Date('2027-12-21T03:00:00Z');

  it('lùi đúng 12 tháng', () => {
    expect(applicantCutoff(now).toISOString()).toBe('2026-12-21T03:00:00.000Z');
  });

  it('chọn dòng nộp trước mốc, từ dưới lên; bỏ qua ngày hỏng', () => {
    const values = [
      ['Mã hồ sơ', 'Nộp lúc', 'Email'],
      ['UV-2612-0001', '2026-12-20T09:12:00+07:00', 'a@a.vn'], // quá hạn
      ['UV-2612-0002', '2026-12-22T09:12:00+07:00', 'b@b.vn'], // còn hạn
      ['UV-2612-0003', '', 'c@c.vn'], // không có ngày: giữ, Nhi xem tay
      ['UV-2612-0004', '2026-12-01T09:12:00+07:00', 'd@d.vn'], // quá hạn
    ];
    expect(expiredApplicantRows(values, now)).toEqual([5, 2]);
  });

  it('sheet chưa có cột Nộp lúc thì không xóa gì', () => {
    expect(expiredApplicantRows([['Email'], ['a@a.vn']], now)).toEqual([]);
  });
});

describe('applicantsFolderName', () => {
  it('sheet staging dùng thư mục thử', () => {
    expect(applicantsFolderName('WingX Leads (staging)')).toBe('Applicants (staging)');
    expect(applicantsFolderName('WingX Leads')).toBe('Applicants');
  });
});
