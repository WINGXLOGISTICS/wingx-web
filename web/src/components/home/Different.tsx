import { homeText } from '@/content/home';
import type { Locale } from '@/lib/i18n/locales';
import styles from './Different.module.css';
// Danh sách trong thẻ dùng chung kiểu với thẻ chọn dịch vụ của form báo giá (SPEC R18 mục 9a).
import listStyles from '@/components/quote/quote.module.css';

// SPEC R18 mục 15: "How WingX is different" thay khối ước tính giá. Icon trong bộ icon thương hiệu.
export function Different({ locale }: { locale: Locale }) {
  const { different } = homeText[locale];
  return (
    <section className={`section ${styles.section}`} aria-labelledby="different">
      <div className="wrap">
        <p className={`eb ${styles.eb}`}>{different.eyebrow}</p>
        <h2 id="different" className={`h2 ${styles.title}`}>
          {different.title}
        </h2>
        <ul className={`g3 ${styles.list}`}>
          {different.points.map((p) => (
            <li key={p.title} className={styles.item}>
              <img src={`/icons/${p.icon}`} alt="" width={64} height={64} />
              <h3 className={styles.itemTitle}>{p.title}</h3>
              <p className="muted">{p.text}</p>
              {'items' in p && p.items && (
                <ul className={listStyles.cardList}>
                  {p.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
