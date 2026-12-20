import { quoteHref } from '@/lib/quote-link';
import type { Locale } from '@/lib/i18n/locales';
import styles from './plans.module.css';

export interface Plan {
  tag: string;
  name: string;
  text: string;
  points: readonly string[];
  /** Dịch vụ chọn sẵn trên form báo giá (SPEC R8 Đợt 2, mục 1). */
  service: 'warehouse' | 'warehouse-transport' | 'all-in-one';
}

/** 3 gói dịch vụ, không có giá (mockup để [PRICE]). Trang Kho và All in one. */
export function Plans({
  eyebrow,
  title,
  lead,
  cta,
  items,
  locale = 'en',
}: {
  locale?: Locale;
  eyebrow: string;
  title: string;
  lead: string;
  cta: string;
  items: readonly Plan[];
}) {
  return (
    <section className={`section ${styles.plans}`}>
      <div className={`wrap ${styles.stack48}`}>
        <div className={`g2 ${styles.plansHead}`}>
          <div className={styles.stack12}>
            <p className="eb">{eyebrow}</p>
            <h2 className="h2">{title}</h2>
          </div>
          <p className="lead">{lead}</p>
        </div>
        <div className="g3">
          {items.map((p) => (
            <article key={p.name} className={styles.plan}>
              <span className="tag muted">{p.tag}</span>
              <h3 className={styles.h3}>{p.name}</h3>
              <p className="muted">{p.text}</p>
              <ul className={styles.points}>
                {p.points.map((t) => (
                  <li key={t}>
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M5 12.5l4.5 4.5L19 7.5" />
                    </svg>
                    {t}
                  </li>
                ))}
              </ul>
              <a className="btn btn-o" href={quoteHref({ service: p.service }, locale)}>
                {cta}
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
