import type { Metadata } from 'next';
import { careers } from '@/content/careers';
import { SentFromQuery } from '@/components/careers/ApplyForm';
import styles from '@/components/careers/apply.module.css';

// Trang sau khi gửi form ứng tuyển khi tắt JavaScript (api/apply.php chuyển về đây kèm ?id=).
export const metadata: Metadata = { title: careers.sent.metaTitle, robots: { index: false } };

export default function CareersSent() {
  return (
    <div className={`wrap ${styles.page}`}>
      <SentFromQuery />
    </div>
  );
}
