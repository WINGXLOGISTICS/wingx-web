// Logic trang tuyển dụng (SPEC R15 mục 3 và 4). Test: careers.test.ts.
import { employmentType } from '@wingx/careers';
import { jobPath as localJobPath, PAGE_PATHS } from './i18n/routes';
import { orgId, SITE_NAME } from './seo';

/** Một vị trí "Open" trong Sanity (document jobOpening). Ô trống là null hoặc []. */
export interface JobOpening {
  title: string;
  subtitle: string | null;
  slug: string;
  team: string | null;
  employmentType: string;
  experience: string | null;
  pay: string | null;
  hours: string | null;
  workMode?: string | null;
  summary: string;
  about: string;
  duties: string[];
  requirements: string[];
  niceToHave: string[];
  benefits: string[];
  /** Dạng 2026-12-20. */
  postedAt: string;
}

/** Thẻ ở trang danh sách lấy 3 dòng đầu của duties và requirements. */
export const CARD_LINES = 3;

export const CAREERS_PATH = PAGE_PATHS.careers.en;
/** Bản tiếng Anh (R15 làm tiếng Anh trước; tiếng Việt theo khung R14). */
export const jobPath = (slug: string) => localJobPath(slug, 'en');

export const employmentLabel = (v: string) => employmentType(v)?.en ?? v;

/** "Negotiable" đứng một mình trên nhãn thì không rõ là gì: ghi "Salary negotiable". */
const payLabel = (pay: string) => (/^negotiable$/i.test(pay.trim()) ? 'Salary negotiable' : pay);

/** 3 nhãn trên thẻ: hình thức, kinh nghiệm, lương. Ô trống thì bỏ. */
export function cardChips(job: JobOpening): string[] {
  return [
    employmentLabel(job.employmentType),
    job.experience?.trim() || null,
    job.pay?.trim() ? payLabel(job.pay) : null,
  ].filter((x): x is string => Boolean(x));
}

export function sortJobs<T extends JobOpening>(jobs: T[]): T[] {
  return [...jobs].sort(
    (a, b) => b.postedAt.localeCompare(a.postedAt) || a.title.localeCompare(b.title),
  );
}

/** Các mục thân trang, theo thứ tự của mẫu Job.dc.html. Mục trống thì bỏ. */
export const SECTION_TITLES = {
  duties: 'What you will do',
  requirements: 'What you bring',
  niceToHave: 'Nice to have',
  benefits: 'What you get',
} as const;

export function jobSections(job: JobOpening) {
  return (Object.keys(SECTION_TITLES) as (keyof typeof SECTION_TITLES)[])
    .map((key) => ({ key, title: SECTION_TITLES[key], items: job[key] }))
    .filter((s) => s.items.length > 0);
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Mô tả cho JobPosting: Google nhận HTML đơn giản (p, h3, ul, li). */
export function jobDescriptionHtml(job: JobOpening): string {
  const about = `<p>${esc(job.about)}</p>`;
  const lists = jobSections(job).map(
    (s) => `<h3>${s.title}</h3><ul>${s.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`,
  );
  return [about, ...lists].join('');
}

/** Thành phố của văn phòng cho JobPosting (văn phòng duy nhất ở TP.HCM). */
export const OFFICE_LOCALITY = 'Ho Chi Minh City';

/**
 * Schema JobPosting (SPEC R15 mục 4). Không có validThrough (không có hạn nộp) và
 * baseSalary (lương thỏa thuận). Văn phòng và pháp nhân lấy từ "Thông tin chung".
 */
export function jobPostingJsonLd(
  job: JobOpening,
  s: { legalName: string | null; address: string | null } | null,
  siteUrl: string,
) {
  const root = siteUrl.replace(/\/+$/, '');
  const street = s?.address?.replace(/\s*\n\s*/g, ', ').trim();
  return {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description: jobDescriptionHtml(job),
    datePosted: job.postedAt,
    employmentType: employmentType(job.employmentType)?.schema ?? 'OTHER',
    directApply: true,
    url: root + jobPath(job.slug),
    hiringOrganization: {
      '@type': 'Organization',
      '@id': orgId(root),
      name: s?.legalName?.trim() || SITE_NAME,
      sameAs: `${root}/`,
      logo: `${root}/logo.svg`,
    },
    jobLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        ...(street ? { streetAddress: street } : {}),
        addressLocality: OFFICE_LOCALITY,
        addressCountry: 'VN',
      },
    },
  };
}

/**
 * Nội dung /api/jobs.json: apply.php chỉ nhận hồ sơ cho vị trí có trong file này (SPEC R15 mục 6),
 * và lấy tên pháp nhân, địa chỉ cho chân email ứng viên (một nguồn: "Thông tin chung" trong Sanity).
 */
export function jobsIndex(
  jobs: Pick<JobOpening, 'slug' | 'title'>[],
  settings: { legalName: string | null; address: string | null } | null = null,
) {
  return {
    jobs: jobs.map(({ slug, title }) => ({ slug, title })),
    org: {
      legalName: settings?.legalName ?? '',
      address: (settings?.address ?? '').replace(/\s*\n\s*/g, ', ').trim(),
    },
  };
}
