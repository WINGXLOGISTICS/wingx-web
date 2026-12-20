'use client';

import { useState } from 'react';
import { warehouseText } from '@/content/warehouse';
import type { Locale } from '@/lib/i18n/locales';
import type { WarehousePhoto } from '@/lib/sanity';
import { STAGE_MOBILE_MEDIA, photoSrc, stageSources, stepPhoto } from '@/lib/warehouse-view';
import styles from './warehouse.module.css';

/** Ảnh lớn + ảnh nhỏ. Không có JavaScript vẫn thấy ảnh đầu. */
export function Gallery({
  name,
  photos,
  mapUrl,
  locale = 'en',
}: {
  locale?: Locale;
  name: string;
  photos: WarehousePhoto[];
  mapUrl: string | null;
}) {
  const { detail } = warehouseText[locale];
  const [index, setIndex] = useState(0);
  const photo = photos[index];
  const total = photos.length;
  const stage = photo ? stageSources(photo.url) : null;

  return (
    <div
      className={styles.gallery}
      aria-roledescription="carousel"
      aria-label={detail.photos.label(name)}
    >
      <div className={styles.stage}>
        {photo && (
          <picture>
            {stage?.mobile && <source media={STAGE_MOBILE_MEDIA} srcSet={stage.mobile} />}
            <img
              src={photoSrc(photo.url, 1280)}
              srcSet={stage?.desktopSrcSet}
              sizes="66vw"
              width={photo.width}
              height={photo.height}
              alt={photo.alt}
              fetchPriority="high"
            />
          </picture>
        )}
        {total > 1 && (
          <>
            <span className={`tag ${styles.count}`}>
              {index + 1} / {total}
            </span>
            <button
              type="button"
              className={`${styles.nav} ${styles.prev}`}
              aria-label={detail.photos.prev}
              onClick={() => setIndex(stepPhoto(index, total, -1))}
            >
              <Chevron d="M15 6l-6 6 6 6" />
            </button>
            <button
              type="button"
              className={`${styles.nav} ${styles.next}`}
              aria-label={detail.photos.next}
              onClick={() => setIndex(stepPhoto(index, total, 1))}
            >
              <Chevron d="M9 6l6 6-6 6" />
            </button>
          </>
        )}
        {mapUrl && (
          <a className={styles.mapBtn} href={mapUrl} target="_blank" rel="noopener noreferrer">
            {detail.photos.map} <span aria-hidden="true">↗</span>
          </a>
        )}
      </div>
      {total > 1 && (
        <div className={styles.thumbs}>
          {photos.map((p, i) => (
            <button
              key={p.url + i}
              type="button"
              className={styles.thumb}
              aria-label={detail.photos.thumb(i + 1, total)}
              aria-current={i === index}
              onClick={() => setIndex(i)}
            >
              <img src={photoSrc(p.url, 240)} alt="" loading="lazy" width={112} height={76} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Chevron({ d }: { d: string }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}
