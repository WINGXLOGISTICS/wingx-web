import type { ReactNode } from 'react';
import { Carousel } from '@/components/shared/Carousel';
import { warehouseText } from '@/content/warehouse';
import type { Locale } from '@/lib/i18n/locales';
import styles from './landing.module.css';

/**
 * Dải ảnh "Walk through every warehouse". Có chuột: 2 nút cuộn mỗi lần một thẻ, mờ khi tới đầu/cuối.
 * Màn cảm ứng: ẩn nút, giữ vuốt. SPEC R8 Đợt 4, mục 3. Dải thẻ dùng chung: shared/Carousel.tsx.
 */
export function WalkStrip({
  count,
  children,
  locale = 'en',
}: {
  count: number;
  children: ReactNode;
  locale?: Locale;
}) {
  const { walk } = warehouseText[locale].landing;
  return (
    <Carousel
      id="walk-strip"
      label={walk.label}
      prev={walk.prev}
      next={walk.next}
      head={<h2 className="h2">{walk.title}</h2>}
      aside={
        <>
          <span className={`tag muted ${styles.hintTouch}`}>{walk.hint(count)}</span>
          <span className={`tag muted ${styles.hintPointer}`}>{walk.count(count)}</span>
        </>
      }
      trackClass={styles.car}
    >
      {children}
    </Carousel>
  );
}
