import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { hero, routes, services, steps, whyOne } from '@/content/home';
import styles from './home.module.css';

export async function Hero() {
  // Ghost X nhúng thẳng lúc build: hiện cùng HTML, không phải tải thêm, không thành LCP.
  const ghost = await readFile(path.join(process.cwd(), 'public/ghost-x.svg'), 'utf8');
  return (
    <section className={styles.hero}>
      <div
        aria-hidden="true"
        className={styles.ghost}
        dangerouslySetInnerHTML={{ __html: ghost }}
      />
      <div className="wrap">
        <div className={styles.heroText}>
          <p className="eb eb-live">{hero.eyebrow}</p>
          <h1 className={styles.h1}>{hero.title}</h1>
          <p className="lead">{hero.lead}</p>
          <div>
            <a className="btn" href={routes.quote}>
              {hero.cta}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function WhyOnePartner() {
  return (
    <section className={`section ${styles.white}`}>
      <div className={`wrap g2 ${styles.whyGrid}`}>
        <div className={styles.stack24}>
          <p className="eb">{whyOne.eyebrow}</p>
          <h2 className="h2">{whyOne.title}</h2>
          <p className="lead">{whyOne.lead}</p>
          <ol className={styles.points}>
            {whyOne.points.map((p, i) => (
              <li key={p.title}>
                <span className={styles.num}>{String(i + 1).padStart(2, '0')}</span>
                <span>
                  <b>{p.title}</b> <span className="muted">{p.text}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
        <div className={styles.invStage}>
          {whyOne.papers.map((label, i) => (
            <div
              key={label}
              aria-hidden="true"
              className={`${styles.paper} ${styles[`paper${i}`]}`}
            >
              <div className="tag">{label}</div>
              <div className={styles.bar} style={{ width: '70%' }} />
              <div className={styles.bar} style={{ width: '50%' }} />
              <div className={styles.bar} style={{ width: '60%' }} />
            </div>
          ))}
          <div className={styles.invCard}>
            <img src="/logo.svg" alt="WingX Logistics" className={styles.invLogo} />
            <p className="eb">{whyOne.invoiceTitle}</p>
            <ul className={styles.invLines}>
              {whyOne.invoiceLines.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
            <div className={styles.coord}>
              <img src="/icons/wingx-coordinator-light.svg" alt="" width={40} height={40} />
              <div>
                <b>Your coordinator</b>
                <br />
                <span className="muted">{whyOne.coordinatorReply}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Services({ fromRate }: { fromRate: number | undefined }) {
  return (
    <section className={`section ${styles.services}`}>
      <div className="wrap">
        <p className={`eb ${styles.ebGap}`}>{services.eyebrow}</p>
        <h2 className={`h2 ${styles.titleGap}`}>{services.title}</h2>
        <div className={`g3 ${styles.tight}`}>
          {services.cards.map((c) => {
            const note =
              c.key === 'warehouse'
                ? fromRate
                  ? `From ${fromRate.toLocaleString('en-US')} VND/m²/month`
                  : null
                : c.note;
            return (
              <a key={c.key} href={c.href} className={styles.card}>
                <div className={styles.cardIcons}>
                  {c.icons.map((icon, i) => (
                    <span key={icon} className={styles.cardIcons}>
                      {i > 0 && <span className={styles.plus}>+</span>}
                      <img src={`/icons/${icon}`} alt="" width={48} height={48} />
                    </span>
                  ))}
                </div>
                <div className={styles.cardBody}>
                  <h3 className={styles.cardTitle}>{c.title}</h3>
                  <p className="muted">{c.text}</p>
                  {note && <p className={`mono ${styles.note}`}>{note}</p>}
                  <span className="lk">{c.link}</span>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function HowItWorks() {
  return (
    <section className={`${styles.white} ${styles.steps}`}>
      <div className="wrap">
        <h2 className={`h2 ${styles.titleGap}`}>{steps.title}</h2>
        <ol className={`g3 ${styles.tight} ${styles.stepList}`}>
          {steps.items.map((s, i) => (
            <li key={s.title}>
              <div className={styles.stepNum}>{String(i + 1).padStart(2, '0')}</div>
              <h3 className={styles.stepTitle}>{s.title}</h3>
              <p className="muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
