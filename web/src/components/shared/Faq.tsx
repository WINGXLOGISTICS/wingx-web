import type { FaqItem } from '@/content/faq';
import styles from './faq.module.css';

/** Danh sách hỏi đáp gập mở. Câu trả lời luôn nằm trong HTML dựng sẵn (SPEC R20 mục 2). */
export function FaqList({ items }: { items: readonly FaqItem[] }) {
  return (
    <div className={styles.list}>
      {items.map((f) => (
        <details key={f.q} className={styles.item}>
          <summary>
            {f.q}
            <span aria-hidden="true" className={styles.chev}>
              ⌄
            </span>
          </summary>
          <p className="muted">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

/** Khối hỏi đáp trên trang dịch vụ: tiêu đề bên trái, câu hỏi bên phải; điện thoại xếp dọc. */
export function FaqSection({
  eyebrow,
  title,
  items,
}: {
  eyebrow: string;
  title: string;
  items: readonly FaqItem[];
}) {
  return (
    <section className="section" aria-labelledby="faq">
      <div className={`wrap g2 ${styles.section}`}>
        <div className={styles.head}>
          <p className="eb">{eyebrow}</p>
          <h2 id="faq" className="h2">
            {title}
          </h2>
        </div>
        <FaqList items={items} />
      </div>
    </section>
  );
}
