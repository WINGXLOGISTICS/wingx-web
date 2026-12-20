import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { careers } from '@/content/careers';
import { pageNames, routes } from '@/content/home';
import { BreadcrumbLd, JsonLd } from '@/components/shared/JsonLd';
import styles from '@/components/careers/careers.module.css';
import { employmentLabel, jobPath, jobPostingJsonLd, jobSections } from '@/lib/careers';
import { formatDate } from '@/lib/i18n/format';
import { getSiteData } from '@/lib/sanity';
import { pageMeta } from '@/lib/seo';
import { site } from '@/lib/site';
import { privacyState } from '@/lib/privacy';
import { localizedPath } from '@/lib/i18n/routes';
import { ApplyForm } from '@/components/careers/ApplyForm';
import { ApplyDialog } from '@/components/careers/ApplyDialog';

// SPEC R15 mục 4 (canvas Job.dc.html). Vị trí đã đóng không có trang ở lần build sau.
interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export async function generateStaticParams() {
  const { jobs } = await getSiteData();
  // Xuất tĩnh cần ít nhất 1 trang. Chưa có vị trí: 1 trang báo không tìm thấy.
  return (jobs.length ? jobs.map((j) => j.slug) : ['none']).map((slug) => ({ slug }));
}

async function findJob(slug: string) {
  const { jobs, settings, privacy } = await getSiteData();
  return { job: jobs.find((j) => j.slug === slug) ?? null, settings, privacy };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { job } = await findJob((await params).slug);
  if (!job) return {};
  return pageMeta({ title: job.title, description: job.summary, path: jobPath(job.slug) });
}

export default async function JobPage({ params }: Props) {
  const { job, settings, privacy } = await findJob((await params).slug);
  if (!job) notFound();
  const t = careers.job;
  const email = settings?.email || site.email;
  const office = settings?.address?.replace(/\s*\n\s*/g, ', ').trim();
  const facts = [
    [t.facts.type, employmentLabel(job.employmentType)],
    [t.facts.experience, job.experience],
    [t.facts.pay, job.pay],
    [t.facts.hours, job.hours],
    [t.facts.workMode, job.workMode],
    [t.facts.office, office],
  ].filter((f): f is [string, string] => Boolean(f[1]));

  return (
    <>
      <JsonLd data={jobPostingJsonLd(job, settings, site.url)} />
      <BreadcrumbLd
        trail={[
          { name: pageNames.careers, path: routes.careers },
          { name: job.title, path: jobPath(job.slug) },
        ]}
      />
      <section className={`${styles.hero} ${styles.jobHero}`}>
        <div className={`wrap ${styles.heroText}`}>
          <nav aria-label="Breadcrumb" className={styles.crumbs}>
            <a href={routes.careers}>{pageNames.careers}</a>
            {job.team && (
              <>
                <span aria-hidden="true">/</span>
                <span>{job.team}</span>
              </>
            )}
          </nav>
          <h1 className={styles.h1}>{job.title}</h1>
          <p className={`lead ${styles.heroLead}`}>{job.summary}</p>
          <div className={styles.meta}>
            <a className="btn" href="#apply">
              {t.applyCta}
            </a>
            <span className={`tag ${styles.posted}`}>{t.posted(formatDate(job.postedAt))}</span>
          </div>
        </div>
      </section>

      <div className={`wrap ${styles.layout}`}>
        <article className={styles.body}>
          <section aria-labelledby="about-role">
            <h2 id="about-role" className={styles.sectionTitle}>
              {t.about}
            </h2>
            <p className={styles.aboutText}>{job.about}</p>
          </section>
          {jobSections(job).map((s) => (
            <section key={s.key} aria-labelledby={`job-${s.key}`}>
              <h2 id={`job-${s.key}`} className={styles.sectionTitle}>
                {s.title}
              </h2>
              <ul className={styles.lines}>
                {s.items.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </section>
          ))}
          <div data-theme="dark" className={styles.cta}>
            <div>
              <p className={styles.ctaTitle}>{t.band.title}</p>
              <p className="muted">{t.band.text}</p>
            </div>
            <a className="btn" href="#apply">
              {t.apply}
            </a>
          </div>
        </article>

        <aside className={styles.side} aria-label="Role details">
          <div className={styles.sideCard}>
            <dl className={styles.sideFacts}>
              {facts.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <a className="btn" href="#apply">
              {t.apply}
            </a>
          </div>
          <a className={styles.textLink} href={routes.careers}>
            {t.others}
          </a>
        </aside>
      </div>

      <ApplyDialog
        title={t.applyTitle(job.title)}
        intro={careers.form.intro}
        close={careers.form.close}
        sectionClass={`wrap ${styles.apply}`}
      >
        <ApplyForm
          jobSlug={job.slug}
          email={email}
          privacyHref={
            privacyState(privacy, site.env) === 'hidden' ? null : localizedPath('privacy', 'en')
          }
        />
      </ApplyDialog>
    </>
  );
}
