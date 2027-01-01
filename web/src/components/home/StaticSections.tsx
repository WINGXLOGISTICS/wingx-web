import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { homeText } from '@/content/home';
import type { Locale } from '@/lib/i18n/locales';
import { localizedPath } from '@/lib/i18n/routes';
import { InvoiceStage } from '@/components/shared/InvoiceStage';
import { formatNumber } from '@/lib/i18n/format';
import styles from './home.module.css';

export async function Hero({ locale }: { locale: Locale }) {
  const { hero } = homeText[locale];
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
          <p className={styles.heroOffer}>{hero.offer}</p>
          <div>
            <a className="btn" href={localizedPath('quote', locale)}>
              {hero.cta}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function WhyOnePartner({ locale }: { locale: Locale }) {
  const { whyOne } = homeText[locale];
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
        <InvoiceStage
          papers={whyOne.papers}
          title={whyOne.invoiceTitle}
          lines={whyOne.invoiceLines.map((label) => ({ label }))}
          reply={whyOne.coordinatorReply}
          coordinator={whyOne.coordinator}
        />
      </div>
    </section>
  );
}

export function Services({ fromRate, locale }: { fromRate: number | undefined; locale: Locale }) {
  const { services, chrome } = homeText[locale];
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
                  ? chrome.servicesFrom(formatNumber(fromRate, locale))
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

export function HowItWorks({ locale }: { locale: Locale }) {
  const { steps } = homeText[locale];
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
