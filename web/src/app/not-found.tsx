import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteChrome } from '@/components/SiteChrome';
import styles from '@/components/not-found/not-found.module.css';
import { notFoundPage } from '@/content/not-found';

// Build xuất ra 404.html; hosting trỏ ErrorDocument 404 tới file này (hosting/common.htaccess).
// Next tự thêm <meta name="robots" content="noindex"> cho trang này.
export const metadata: Metadata = { title: 'Page not found' };

export default function NotFound() {
  // Trang lỗi nằm ngoài layout từng ngôn ngữ nên tự gọi khung chung (SPEC R14).
  return (
    <SiteChrome locale="en">
      <section className={`wrap ${styles.page}`}>
        <h1 className={styles.h1}>{notFoundPage.title}</h1>
        <p className="lead">{notFoundPage.lead}</p>
        <div className={styles.actions}>
          {notFoundPage.links.map((l) => (
            <Link key={l.href} href={l.href} className={l.primary ? 'btn' : 'btn btn-o'}>
              {l.label}
            </Link>
          ))}
        </div>
      </section>
    </SiteChrome>
  );
}
