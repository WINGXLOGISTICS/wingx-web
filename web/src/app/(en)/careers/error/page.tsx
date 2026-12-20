import type { Metadata } from 'next';
import { careers } from '@/content/careers';
import { CAREERS_PATH } from '@/lib/careers';
import { getSiteData } from '@/lib/sanity';
import { site } from '@/lib/site';
import styles from '@/components/careers/apply.module.css';

// Trang khi form ứng tuyển gửi lỗi lúc tắt JavaScript (api/apply.php chuyển về đây).
export const metadata: Metadata = { title: careers.failed.metaTitle, robots: { index: false } };

export default async function CareersError() {
  const { settings } = await getSiteData();
  const email = settings?.email || site.email;
  const f = careers.failed;
  return (
    <div className={`wrap ${styles.page}`}>
      <div className={styles.sent}>
        <h1 className={styles.sentTitle}>{f.title}</h1>
        <p>
          {f.body[0]} <a href={`mailto:${email}`}>{email}</a> {f.body[1]}
        </p>
        <a className="btn" href={CAREERS_PATH}>
          {f.back}
        </a>
      </div>
    </div>
  );
}
