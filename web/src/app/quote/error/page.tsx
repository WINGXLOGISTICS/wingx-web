import type { Metadata } from 'next';
import { routes } from '@/content/home';
import { quote } from '@/content/quote';
import styles from '@/components/quote/page.module.css';

// Trang khi form gửi lỗi lúc tắt JavaScript (api/lead.php chuyển về đây).
export const metadata: Metadata = {
  title: 'Check your request',
  robots: { index: false },
};

export default function QuoteErrorPage() {
  return (
    <div className={`wrap ${styles.page}`}>
      <div className={styles.head}>
        <p className="eb eb-live">{quote.eyebrow}</p>
        <h1 className={styles.h1}>{quote.errorPage.title}</h1>
        <p className="lead">{quote.errorPage.lead}</p>
        <div>
          <a className="btn" href={routes.quote}>
            {quote.errorPage.back}
          </a>
        </div>
      </div>
    </div>
  );
}
