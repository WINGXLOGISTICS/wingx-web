import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { Metadata } from 'next';
import { pageMeta } from '@/lib/seo';
import { about } from '@/content/about';
import { careers } from '@/content/careers';
import { pageNames, routes } from '@/content/home';
import styles from '@/components/about/about.module.css';
import { CtaBand } from '@/components/shared/CtaBand';
import { Stats } from '@/components/shared/Stats';
import { getSiteData } from '@/lib/sanity';
import { statsFor } from '@/lib/transport-view';
import { BreadcrumbLd } from '@/components/shared/JsonLd';

export const metadata: Metadata = pageMeta({
  title: 'About us',
  description: about.meta.description,
  path: routes.about,
});

export default async function AboutPage() {
  const { warehouses, stats, jobs } = await getSiteData();
  const pageStats = statsFor(stats, 'about');
  // Ghost X nhúng lúc build, chỉ hiện cùng dải số liệu (tối đa 1 Ghost X mỗi màn hình).
  const ghost = pageStats.length
    ? await readFile(path.join(process.cwd(), 'public/ghost-x.svg'), 'utf8')
    : '';

  return (
    <>
      <BreadcrumbLd trail={[{ name: pageNames.about, path: routes.about }]} />
      <>
        <section className={`wrap ${styles.hero}`}>
          <p className="eb eb-live">{about.hero.eyebrow}</p>
          <h1 className={styles.h1}>{about.hero.title}</h1>
          <p className={`lead ${styles.lead}`}>{about.hero.lead}</p>
          {/* SPEC R15 mục 8: chỉ khi có vị trí đang mở. */}
          {jobs.length > 0 && (
            <a className="lk" href={routes.careers}>
              {careers.aboutHiring}
            </a>
          )}
        </section>

        {pageStats.length > 0 && (
          <section data-theme="dark" className={styles.band}>
            <div
              aria-hidden="true"
              className={styles.ghost}
              dangerouslySetInnerHTML={{ __html: ghost }}
            />
            <div className="wrap">
              <Stats stats={pageStats} className={styles.stats} />
            </div>
          </section>
        )}

        <section className={`section ${styles.tint}`}>
          <div className={`wrap ${styles.stack48}`}>
            <div className={`g2 ${styles.head}`}>
              <div className={styles.stack12}>
                <p className="eb">{about.model.eyebrow}</p>
                <h2 className="h2">{about.model.title}</h2>
              </div>
              <p className="lead">{about.model.lead}</p>
            </div>
            <ol className={`g4 ${styles.list}`}>
              {about.model.steps(warehouses.length).map((s, i) => (
                <li key={s.title} className={styles.step}>
                  <span className={`tag ${styles.accent}`}>{String(i + 1).padStart(2, '0')}</span>
                  <img src={`/icons/wingx-${s.icon}-light.svg`} alt="" width={48} height={48} />
                  <h3 className={styles.stepTitle}>{s.title}</h3>
                  <p className="muted">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="section">
          <div className={`wrap ${styles.stack48}`}>
            <h2 className="h2">{about.values.title}</h2>
            <ul className={`g4 ${styles.list}`}>
              {about.values.items.map((v) => (
                <li key={v.title} className={styles.value}>
                  <img src={`/icons/wingx-${v.icon}-light.svg`} alt="" width={48} height={48} />
                  <h3 className={styles.valueTitle}>{v.title}</h3>
                  <p className="muted">{v.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <CtaBand {...about.band} />
      </>
    </>
  );
}
