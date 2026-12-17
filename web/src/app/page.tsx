import { site } from '@/lib/site';
import styles from './page.module.css';

// Trang tạm của R1. Trang Home thật làm ở R2 theo mockup Main.dc.html.
export default function Home() {
  return (
    <main className={styles.main}>
      <img src="/logo.svg" alt="WingX Logistics" width={220} height={48} />
      <p className={`wx-eyebrow ${styles.eyebrow}`}>NEW WEBSITE IN PROGRESS</p>
      <h1 className="wx-headline-1">Warehousing and transport, under one roof.</h1>
      <p className="wx-body-large">
        Our new website is on its way. For a quote, email us and we will reply as soon as possible.
      </p>
      <a className={styles.cta} href={`mailto:${site.email}`}>
        {site.email}
      </a>
      <p className={`wx-label ${styles.env}`}>ENV {site.env.toUpperCase()}</p>
    </main>
  );
}
