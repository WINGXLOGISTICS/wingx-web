import { quoteHref } from '@/lib/quote-link';
import styles from './plans.module.css';

export interface Plan {
  tag: string;
  name: string;
  text: string;
  points: readonly string[];
  best?: boolean;
  /** Dịch vụ chọn sẵn trên form báo giá (SPEC R8 Đợt 2, mục 1). */
  service: 'warehouse' | 'all-in-one';
}

/** 3 gói dịch vụ, không có giá (mockup để [PRICE]). Trang Kho và All in one. */
export function Plans({
  eyebrow,
  title,
  lead,
  cta,
  items,
}: {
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
            <article key={p.name} className={`${styles.plan} ${p.best ? styles.best : ''}`}>
              <span className={`tag ${p.best ? '' : 'muted'}`}>{p.tag}</span>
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
              <a
                className={`btn ${p.best ? '' : 'btn-o'}`}
                href={quoteHref({ service: p.service })}
              >
                {cta}
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
