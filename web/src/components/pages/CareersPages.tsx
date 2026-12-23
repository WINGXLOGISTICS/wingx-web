import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { careersText } from '@/content/careers';
import { homeText } from '@/content/home';
import { BreadcrumbLd, JsonLd } from '@/components/shared/JsonLd';
import styles from '@/components/careers/careers.module.css';
import applyStyles from '@/components/careers/apply.module.css';
import { ApplyForm, SentFromQuery } from '@/components/careers/ApplyForm';
import { ApplyDialog } from '@/components/careers/ApplyDialog';
import {
  CARD_LINES,
  cardChips,
  employmentLabel,
  jobPath,
  jobPostingJsonLd,
  jobSections,
  sortJobs,
} from '@/lib/careers';
import { formatDate } from '@/lib/i18n/format';
import type { Locale } from '@/lib/i18n/locales';
import { localizedPath, pagePath } from '@/lib/i18n/routes';
import { privacyState } from '@/lib/privacy';
import { getSiteData } from '@/lib/sanity';
import { pageMeta } from '@/lib/seo';
import { site } from '@/lib/site';

// Trang tuyển dụng, dùng chung cho /careers/… và /vi/tuyen-dung/… (SPEC R15 mục 3, 4, 10).

export const careersMeta = (locale: Locale): Metadata =>
  pageMeta({
    title: careersText[locale].meta.title,
    description: careersText[locale].meta.description,
    path: pagePath('careers', locale),
  });

/** Danh sách vị trí (phương án B, canvas OptionB.dc.html). Chỉ vị trí "Open" trong Sanity. */
export async function CareersPage({ locale }: { locale: Locale }) {
  const { jobs, settings } = await getSiteData(locale);
  const open = sortJobs(jobs);
  const email = settings?.email || site.email;
  const office = settings?.address?.replace(/\s*\n\s*/g, ', ').trim();
  const t = careersText[locale];
  const names = homeText[locale].pageNames;
  const home = pagePath('careers', locale);

  return (
    <>
      <BreadcrumbLd trail={[{ name: names.careers, path: home }]} locale={locale} />
      <section className={styles.hero}>
        <div className={`wrap ${styles.heroGrid}`}>
          <div className={styles.heroText}>
            <p className="eb">{t.hero.eyebrow}</p>
            <h1 className={styles.h1}>{t.hero.title}</h1>
            <p className={`lead ${styles.heroLead}`}>{t.hero.lead}</p>
            <a className="btn" href="#jobs">
              {t.hero.cta}
            </a>
          </div>
          <section className={`glass ${styles.working}`} aria-labelledby="working-at-wingx">
            <h2 id="working-at-wingx">{t.working.title}</h2>
            <dl className={styles.facts}>
              {office && (
                <>
                  <dt>{t.working.office}</dt>
                  <dd>{office}</dd>
                </>
              )}
              <dt>{t.working.hours}</dt>
              <dd>{t.working.hoursValue}</dd>
              <dt>{t.working.workMode}</dt>
              <dd>{t.working.workModeValue}</dd>
              <dt>{t.working.visits}</dt>
              <dd>{t.working.visitsValue}</dd>
            </dl>
          </section>
        </div>
      </section>

      <section id="jobs" className={`section ${styles.jobs}`} aria-labelledby="open-roles">
        <div className="wrap">
          <h2 id="open-roles" className="h2">
            {open.length ? t.open.title : t.open.none}
          </h2>
          {open.length === 0 ? (
            <p className={`lead ${styles.none}`}>
              {t.open.noneBody[0]} <a href={`mailto:${email}`}>{email}</a>
              {t.open.noneBody[1]}
            </p>
          ) : (
            <div className={`g2 ${styles.cards}`}>
              {open.map((job) => (
                <article key={job.slug} className={`card-hover ${styles.card}`}>
                  <div className={styles.cardHead}>
                    <span className="zoom">
                      <img src="/icons/wingx-job-light.svg" alt="" width={48} height={48} />
                    </span>
                    <div>
                      <h3 className={styles.cardTitle}>{job.title}</h3>
                      {job.subtitle && <p className={styles.sub}>{job.subtitle}</p>}
                    </div>
                  </div>
                  <ul className={styles.chips} aria-label={t.a11y.details}>
                    {cardChips(job, locale).map((c) => (
                      <li key={c} data-chip>
                        {c}
                      </li>
                    ))}
                  </ul>
                  {(
                    [
                      [t.open.doTitle, job.duties],
                      [t.open.bringTitle, job.requirements],
                    ] as const
                  ).map(([title, items]) => (
                    <div key={title}>
                      <h4 className={styles.listTitle}>{title}</h4>
                      <ul className={styles.lines}>
                        {items.slice(0, CARD_LINES).map((line) => (
                          <li key={line}>{line}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                  <div className={styles.actions}>
                    <a className="btn" href={`${jobPath(job.slug, locale)}#apply`}>
                      {t.open.apply}
                      <span className="visually-hidden"> {t.a11y.applyFor(job.title)}</span>
                    </a>
                    <a className={styles.textLink} href={jobPath(job.slug, locale)}>
                      {t.open.readMore}
                      <span className="visually-hidden">: {job.title}</span>
                    </a>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section id="why" className={`section ${styles.why}`} aria-labelledby="why-title">
        <div className={`wrap ${styles.whyGrid}`}>
          <div>
            <p className="eb">{t.why.eyebrow}</p>
            <h2 id="why-title" className="h2">
              {t.why.title}
            </h2>
            <p className={`lead ${styles.whyLead}`}>{t.why.lead}</p>
            <dl className={styles.perks}>
              {t.why.perks.map((p) => (
                <div key={p.title}>
                  <dt>{p.title}</dt>
                  <dd>{p.text}</dd>
                </div>
              ))}
            </dl>
          </div>
          <ol className={styles.points}>
            {t.why.points.map((p, i) => (
              <li key={p.title}>
                <span className={styles.num}>{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={`section ${styles.band}`} aria-labelledby="steps">
        <div className="wrap">
          <h2 id="steps" className="h2">
            {t.steps.title}
          </h2>
          <ol className={styles.steps}>
            {t.steps.items.map((s, i) => (
              <li key={s.title}>
                <span className="tag">{t.steps.label(i + 1).toUpperCase()}</span>
                <p className={styles.stepTitle}>{s.title}</p>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}

// Trang một vị trí (canvas Job.dc.html). Vị trí đã đóng không có trang ở lần build sau.
type JobProps = { params: Promise<{ slug: string }> };

export async function jobParams() {
  const { jobs } = await getSiteData();
  // Xuất tĩnh cần ít nhất 1 trang. Chưa có vị trí: 1 trang báo không tìm thấy.
  return (jobs.length ? jobs.map((j) => j.slug) : ['none']).map((slug) => ({ slug }));
}

async function findJob(params: JobProps['params'], locale: Locale) {
  const { slug } = await params;
  const { jobs, settings, privacy } = await getSiteData(locale);
  return {
    job: jobs.find((j) => j.slug === slug) ?? null,
    otherJobs: sortJobs(jobs).filter((j) => j.slug !== slug),
    settings,
    privacy,
  };
}

export async function jobMeta({ params }: JobProps, locale: Locale): Promise<Metadata> {
  const { job } = await findJob(params, locale);
  if (!job) return {};
  return pageMeta({
    title: careersText[locale].job.metaTitle(job.title),
    description: job.summary,
    path: jobPath(job.slug, locale),
  });
}

export async function JobPage({ params, locale }: JobProps & { locale: Locale }) {
  const { job, otherJobs, settings, privacy } = await findJob(params, locale);
  if (!job) notFound();
  const all = careersText[locale];
  const t = all.job;
  const names = homeText[locale].pageNames;
  const home = pagePath('careers', locale);
  const email = settings?.email || site.email;
  const office = settings?.address?.replace(/\s*\n\s*/g, ', ').trim();
  const facts = [
    [t.facts.type, employmentLabel(job.employmentType, locale)],
    [t.facts.experience, job.experience],
    [t.facts.pay, job.pay],
    [t.facts.hours, job.hours],
    [t.facts.workMode, job.workMode],
    [t.facts.office, office],
  ].filter((f): f is [string, string] => Boolean(f[1]));

  return (
    <>
      <JsonLd data={jobPostingJsonLd(job, settings, site.url, locale)} />
      <BreadcrumbLd
        trail={[
          { name: names.careers, path: home },
          { name: job.title, path: jobPath(job.slug, locale) },
        ]}
        locale={locale}
      />
      <section className={`${styles.hero} ${styles.jobHero}`}>
        <div className={`wrap ${styles.heroText}`}>
          <nav aria-label={all.a11y.breadcrumb} className={styles.crumbs}>
            <a href={home}>{names.careers}</a>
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
            <span className={`tag ${styles.posted}`}>
              {t.posted(formatDate(job.postedAt, locale))}
            </span>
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
          {jobSections(job, locale).map((s) => (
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

        <aside className={styles.side} aria-label={all.a11y.details}>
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
          {otherJobs.length > 0 && (
            <nav aria-labelledby="also-open" className={styles.also}>
              <p id="also-open" className="muted">
                {t.alsoOpen}
              </p>
              {otherJobs.map((j) => (
                <a key={j.slug} className={styles.textLink} href={jobPath(j.slug, locale)}>
                  {j.title}
                </a>
              ))}
            </nav>
          )}
          <a className={styles.textLink} href={home}>
            {t.others}
          </a>
        </aside>
      </div>

      <ApplyDialog
        title={t.applyTitle(job.title)}
        intro={all.form.intro}
        close={all.form.close}
        sectionClass={`wrap ${styles.apply}`}
      >
        <ApplyForm
          jobSlug={job.slug}
          email={email}
          privacyHref={
            privacyState(privacy, site.env) === 'hidden' ? null : localizedPath('privacy', locale)
          }
          locale={locale}
        />
      </ApplyDialog>
    </>
  );
}

// Trang sau khi gửi form khi tắt JavaScript (api/apply.php chuyển về đây kèm ?id=).
export const careersSentMeta = (locale: Locale): Metadata => ({
  title: careersText[locale].sent.metaTitle,
  robots: { index: false },
});

export function CareersSentPage({ locale }: { locale: Locale }) {
  return (
    <div className={`wrap ${applyStyles.page}`}>
      <SentFromQuery locale={locale} />
    </div>
  );
}

// Trang khi form gửi lỗi lúc tắt JavaScript (api/apply.php chuyển về đây).
export const careersErrorMeta = (locale: Locale): Metadata => ({
  title: careersText[locale].failed.metaTitle,
  robots: { index: false },
});

export async function CareersErrorPage({ locale }: { locale: Locale }) {
  const { settings } = await getSiteData(locale);
  const email = settings?.email || site.email;
  const f = careersText[locale].failed;
  return (
    <div className={`wrap ${applyStyles.page}`}>
      <div className={applyStyles.sent}>
        <h1 className={applyStyles.sentTitle}>{f.title}</h1>
        <p>
          {f.body[0]} <a href={`mailto:${email}`}>{email}</a> {f.body[1]}
        </p>
        <a className="btn" href={pagePath('careers', locale)}>
          {f.back}
        </a>
      </div>
    </div>
  );
}
