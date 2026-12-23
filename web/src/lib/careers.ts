// Logic trang tuyển dụng (SPEC R15 mục 3 và 4). Test: careers.test.ts.
import { employmentType } from '@wingx/careers';
import { jobPath as localJobPath, PAGE_PATHS } from './i18n/routes';
import type { Locale } from './i18n/locales';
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
  /** Lần sửa cuối trong Sanity, cho lastmod ở sitemap (SPEC R20 mục 4). */
  updatedAt?: string | null;
}

/** Thẻ ở trang danh sách lấy 3 dòng đầu của duties và requirements. */
export const CARD_LINES = 3;

export const CAREERS_PATH = PAGE_PATHS.careers.en;
/** Trang một vị trí, cùng slug ở hai ngôn ngữ (SPEC R15 mục 10). */
export const jobPath = (slug: string, l: Locale = 'en') => localJobPath(slug, l);

export const employmentLabel = (v: string, l: Locale = 'en') => employmentType(v)?.[l] ?? v;

/** "Negotiable" đứng một mình trên nhãn thì không rõ là gì: ghi "Salary negotiable". */
const NEGOTIABLE: Record<Locale, [RegExp, string]> = {
  en: [/^negotiable$/i, 'Salary negotiable'],
  vi: [/^thỏa thuận$/i, 'Lương thỏa thuận'],
};
const payLabel = (pay: string, l: Locale) =>
  NEGOTIABLE[l][0].test(pay.trim()) ? NEGOTIABLE[l][1] : pay;

/** 3 nhãn trên thẻ: hình thức, kinh nghiệm, lương. Ô trống thì bỏ. */
export function cardChips(job: JobOpening, l: Locale = 'en'): string[] {
  return [
    employmentLabel(job.employmentType, l),
    job.experience?.trim() || null,
    job.pay?.trim() ? payLabel(job.pay, l) : null,
  ].filter((x): x is string => Boolean(x));
}

export function sortJobs<T extends JobOpening>(jobs: T[]): T[] {
  return [...jobs].sort(
    (a, b) => b.postedAt.localeCompare(a.postedAt) || a.title.localeCompare(b.title),
  );
}

/** Các mục thân trang, theo thứ tự của mẫu Job.dc.html. Mục trống thì bỏ. */
type SectionKey = 'duties' | 'requirements' | 'niceToHave' | 'benefits';
export const SECTION_TITLES: Record<Locale, Record<SectionKey, string>> = {
  en: {
    duties: 'What you will do',
    requirements: 'What you bring',
    niceToHave: 'Nice to have',
    benefits: 'What you get',
  },
  vi: {
    duties: 'Bạn sẽ làm',
    requirements: 'Bạn cần có',
    niceToHave: 'Điểm cộng',
    benefits: 'Quyền lợi',
  },
};

export function jobSections(job: JobOpening, l: Locale = 'en') {
  return (Object.keys(SECTION_TITLES[l]) as SectionKey[])
    .map((key) => ({ key, title: SECTION_TITLES[l][key], items: job[key] }))
    .filter((s) => s.items.length > 0);
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Mô tả cho JobPosting: Google nhận HTML đơn giản (p, h3, ul, li). */
export function jobDescriptionHtml(job: JobOpening, l: Locale = 'en'): string {
  const about = `<p>${esc(job.about)}</p>`;
  const lists = jobSections(job, l).map(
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
  l: Locale = 'en',
) {
  const root = siteUrl.replace(/\/+$/, '');
  const street = s?.address?.replace(/\s*\n\s*/g, ', ').trim();
  return {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description: jobDescriptionHtml(job, l),
    datePosted: job.postedAt,
    employmentType: employmentType(job.employmentType)?.schema ?? 'OTHER',
    directApply: true,
    url: root + jobPath(job.slug, l),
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
type OrgSettings = { legalName: string | null; address: string | null } | null;
const oneLine = (s: string | null | undefined) => (s ?? '').replace(/\s*\n\s*/g, ', ').trim();

/**
 * `vi`: dữ liệu bản tiếng Việt, cho email gửi ứng viên nộp ở trang tiếng Việt (SPEC R15 mục 10):
 * thêm `titleVi` cho từng vị trí và `org.addressVi`.
 */
export function jobsIndex(
  jobs: Pick<JobOpening, 'slug' | 'title'>[],
  settings: OrgSettings = null,
  vi?: { jobs: Pick<JobOpening, 'slug' | 'title'>[]; settings: OrgSettings },
) {
  const titleVi = new Map(vi?.jobs.map((j) => [j.slug, j.title]));
  return {
    jobs: jobs.map(({ slug, title }) =>
      vi ? { slug, title, titleVi: titleVi.get(slug) ?? title } : { slug, title },
    ),
    org: {
      legalName: settings?.legalName ?? '',
      address: oneLine(settings?.address),
      ...(vi ? { addressVi: oneLine(vi.settings?.address) } : {}),
    },
  };
}
