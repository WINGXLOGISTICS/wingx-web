import type { Metadata } from 'next';
import { quote } from '@/content/quote';
import { SentPanel } from '@/components/quote/QuoteForm';
import styles from '@/components/quote/page.module.css';
import { getSiteData } from '@/lib/sanity';

// Trang sau khi gửi form khi tắt JavaScript (api/lead.php chuyển về đây).
export const metadata: Metadata = {
  title: 'Request sent',
  robots: { index: false },
};

export default async function QuoteSentPage() {
  const { settings } = await getSiteData();
  return (
    <div className={`wrap ${styles.page}`}>
      <div className={styles.head}>
        <p className="eb eb-live">{quote.eyebrow}</p>
      </div>
      <SentPanel refCode={null} name="" email="" hotline={settings?.hotline ?? null} />
    </div>
  );
}
