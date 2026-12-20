import { describe, expect, it } from 'vitest';
import {
  CARD_LINES,
  cardChips,
  jobDescriptionHtml,
  jobPath,
  jobPostingJsonLd,
  jobSections,
  jobsIndex,
  sortJobs,
  type JobOpening,
} from './careers';

// SPEC R15 mục 3 và 4: trang danh sách, trang chi tiết, dữ liệu JobPosting.

const job = (over: Partial<JobOpening> = {}): JobOpening => ({
  title: 'Marketing Intern',
  subtitle: 'Path to a full-time role after 2 months',
  slug: 'marketing-intern',
  team: 'Marketing',
  employmentType: 'full-time',
  experience: '2 months',
  pay: 'Paid',
  hours: 'Monday to Saturday, 9:00 to 18:00',
  summary: 'Write, shoot and help run ads.',
  about: 'You learn marketing <fast> & well.',
  duties: ['A', 'B', 'C', 'D'],
  requirements: ['E', 'F', 'G', 'H'],
  niceToHave: [],
  benefits: ['Fuel allowance'],
  postedAt: '2026-12-20',
  ...over,
});

describe('trang danh sách', () => {
  it('thẻ lấy 3 dòng đầu', () => {
    expect(CARD_LINES).toBe(3);
  });

  it('3 nhãn: hình thức, kinh nghiệm, lương; lương "Negotiable" ghi rõ là lương', () => {
    expect(cardChips(job())).toEqual(['Full-time', '2 months', 'Paid']);
    expect(cardChips(job({ pay: 'Negotiable', experience: '3+ years' }))).toEqual([
      'Full-time',
      '3+ years',
      'Salary negotiable',
    ]);
    expect(cardChips(job({ pay: null, experience: '' }))).toEqual(['Full-time']);
  });

  it('mới đăng trước, cùng ngày thì theo tên', () => {
    const jobs = [
      job({ slug: 'b', title: 'B', postedAt: '2026-12-01' }),
      job({ slug: 'z', title: 'Z', postedAt: '2026-12-20' }),
      job({ slug: 'a', title: 'A', postedAt: '2026-12-20' }),
    ];
    expect(sortJobs(jobs).map((j) => j.slug)).toEqual(['a', 'z', 'b']);
  });

  it('địa chỉ trang chi tiết', () => {
    expect(jobPath('marketing-intern')).toBe('/careers/marketing-intern/');
  });
});

describe('JobPosting', () => {
  const settings = {
    legalName: 'WINGX Investment JSC',
    address: '22C Dong Xoai, Tan Binh Ward, Ho Chi Minh City',
  };

  it('đủ ô Google cần, địa chỉ tuyệt đối, trỏ về Organization', () => {
    const ld = jobPostingJsonLd(job(), settings, 'https://wingx-logistics.vn/');
    expect(ld).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'JobPosting',
      title: 'Marketing Intern',
      datePosted: '2026-12-20',
      employmentType: 'FULL_TIME',
      directApply: true,
      url: 'https://wingx-logistics.vn/careers/marketing-intern/',
      hiringOrganization: {
        '@type': 'Organization',
        '@id': 'https://wingx-logistics.vn/#organization',
        name: 'WINGX Investment JSC',
        sameAs: 'https://wingx-logistics.vn/',
      },
      jobLocation: {
        '@type': 'Place',
        address: {
          '@type': 'PostalAddress',
          streetAddress: '22C Dong Xoai, Tan Binh Ward, Ho Chi Minh City',
          addressLocality: 'Ho Chi Minh City',
          addressCountry: 'VN',
        },
      },
    });
  });

  it('không có hạn nộp, không có lương bằng số (SPEC R15 mục 4)', () => {
    const ld = jobPostingJsonLd(job(), settings, 'https://wingx-logistics.vn');
    expect(ld).not.toHaveProperty('validThrough');
    expect(ld).not.toHaveProperty('baseSalary');
  });

  it('thực tập: INTERN; chưa có tên pháp nhân thì dùng tên thương hiệu', () => {
    const ld = jobPostingJsonLd(job({ employmentType: 'internship' }), null, 'https://x.vn');
    expect(ld.employmentType).toBe('INTERN');
    expect(ld.hiringOrganization.name).toBe('WingX Logistics');
  });

  it('mô tả là HTML đã thoát ký tự, gồm các mục có nội dung', () => {
    const html = jobDescriptionHtml(job());
    expect(html).toContain('<p>You learn marketing &lt;fast&gt; &amp; well.</p>');
    expect(html).toContain('<h3>What you will do</h3><ul><li>A</li>');
    expect(html).toContain('<h3>What you get</h3>');
    expect(html).not.toContain('Nice to have');
  });
});

describe('jobsIndex', () => {
  it('slug, tên vị trí và thông tin pháp nhân cho apply.php', () => {
    const out = jobsIndex([job(), job({ slug: 'x', title: 'X' })], {
      legalName: 'WINGX Investment JSC',
      address: '22C Dong Xoai\nTan Binh Ward',
    });
    expect(out).toEqual({
      jobs: [
        { slug: 'marketing-intern', title: 'Marketing Intern' },
        { slug: 'x', title: 'X' },
      ],
      org: { legalName: 'WINGX Investment JSC', address: '22C Dong Xoai, Tan Binh Ward' },
    });
    expect(jobsIndex([]).org).toEqual({ legalName: '', address: '' });
  });

  it('có bản tiếng Việt: thêm tên vị trí và địa chỉ tiếng Việt cho email ứng viên (SPEC R15 mục 10)', () => {
    const out = jobsIndex(
      [job()],
      { legalName: 'L', address: '22C Dong Xoai' },
      {
        jobs: [job({ title: 'Thực tập sinh Marketing' })],
        settings: { legalName: 'L', address: '22C Đồng Xoài' },
      },
    );
    expect(out.jobs).toEqual([
      { slug: 'marketing-intern', title: 'Marketing Intern', titleVi: 'Thực tập sinh Marketing' },
    ]);
    expect(out.org).toEqual({
      legalName: 'L',
      address: '22C Dong Xoai',
      addressVi: '22C Đồng Xoài',
    });
  });
});

// Bản tiếng Việt (SPEC R15 mục 10).
describe('theo ngôn ngữ', () => {
  it('nhãn hình thức và lương "Thỏa thuận" bằng tiếng Việt', () => {
    expect(cardChips(job({ pay: 'Thỏa thuận', experience: 'Từ 3 năm' }), 'vi')).toEqual([
      'Toàn thời gian',
      'Từ 3 năm',
      'Lương thỏa thuận',
    ]);
    expect(cardChips(job({ employmentType: 'internship', pay: 'Có lương' }), 'vi')[0]).toBe(
      'Thực tập',
    );
  });

  it('địa chỉ trang chi tiết và tên mục bản tiếng Việt', () => {
    expect(jobPath('marketing-intern', 'vi')).toBe('/vi/tuyen-dung/marketing-intern/');
    expect(jobSections(job(), 'vi').map((s) => s.title)).toEqual([
      'Bạn sẽ làm',
      'Bạn cần có',
      'Quyền lợi',
    ]);
  });

  it('JobPosting của trang tiếng Việt trỏ về địa chỉ tiếng Việt, mô tả dùng tên mục tiếng Việt', () => {
    const ld = jobPostingJsonLd(job(), null, 'https://wingx-logistics.vn', 'vi');
    expect(ld.url).toBe('https://wingx-logistics.vn/vi/tuyen-dung/marketing-intern/');
    expect(ld.description).toContain('<h3>Bạn sẽ làm</h3>');
  });
});
