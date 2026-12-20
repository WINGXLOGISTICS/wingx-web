import type { Metadata } from 'next';
import { careers } from '@/content/careers';
import { pageNames, routes } from '@/content/home';
import { BreadcrumbLd } from '@/components/shared/JsonLd';
import styles from '@/components/careers/careers.module.css';
import { CARD_LINES, cardChips, jobPath, sortJobs } from '@/lib/careers';
import { getSiteData } from '@/lib/sanity';
import { pageMeta } from '@/lib/seo';
import { site } from '@/lib/site';

// SPEC R15 mục 3, phương án B (canvas OptionB.dc.html). Chỉ vị trí "Open" trong Sanity.
export const metadata: Metadata = pageMeta({
  title: careers.meta.title,
  description: careers.meta.description,
  path: routes.careers,
});

export default async function CareersPage() {
  const { jobs, settings } = await getSiteData();
  const open = sortJobs(jobs);
  const email = settings?.email || site.email;
  const office = settings?.address?.replace(/\s*\n\s*/g, ', ').trim();
  const t = careers;

  return (
    <>
      <BreadcrumbLd trail={[{ name: pageNames.careers, path: routes.careers }]} />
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
            <ul className={`${styles.lines} ${styles.highlights}`}>
              {t.working.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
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
                <article key={job.slug} className={styles.card}>
                  <div className={styles.cardHead}>
                    <img src="/icons/wingx-job-light.svg" alt="" width={48} height={48} />
                    <div>
                      <h3 className={styles.cardTitle}>{job.title}</h3>
                      {job.subtitle && <p className={styles.sub}>{job.subtitle}</p>}
                    </div>
                  </div>
                  <ul className={styles.chips} aria-label="Role details">
                    {cardChips(job).map((c) => (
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
                    <a className="btn" href={`${jobPath(job.slug)}#apply`}>
                      {t.open.apply}
                      <span className="visually-hidden"> for {job.title}</span>
                    </a>
                    <a className={styles.textLink} href={jobPath(job.slug)}>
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
