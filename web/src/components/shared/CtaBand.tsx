import { routes } from '@/content/home';
import styles from './shared.module.css';

/** Dải kêu gọi cuối trang (Transport, About us). */
export function CtaBand({ title, lead, cta }: { title: string; lead: string; cta: string }) {
  return (
    <section className={styles.bandWrap}>
      <div className="wrap">
        <div className={styles.band}>
          <div className={styles.bandText}>
            <h2 className="h2">{title}</h2>
            <p className={`lead ${styles.bandLead}`}>{lead}</p>
          </div>
          <a className="btn" href={routes.quote}>
            {cta}
          </a>
        </div>
      </div>
    </section>
  );
}
