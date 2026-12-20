'use client';

import { useState } from 'react';
import { homeText } from '@/content/home';
import type { Locale } from '@/lib/i18n/locales';
import styles from './Values.module.css';

export function Values({ locale }: { locale: Locale }) {
  const { values } = homeText[locale];
  const [flipped, setFlipped] = useState<boolean[]>(values.cards.map(() => false));

  return (
    <section className={`section ${styles.section}`}>
      <div className={`wrap ${styles.wrap}`}>
        <div className={`g2 ${styles.head}`}>
          <div className={styles.headText}>
            <p className="eb eb-live">{values.eyebrow}</p>
            <h2 className={`h2 ${styles.title}`}>{values.title}</h2>
          </div>
          <p className="lead">{values.lead}</p>
        </div>
        <div className={`g4 ${styles.grid}`}>
          {values.cards.map((c, i) => (
            <button
              key={c.word}
              type="button"
              className={styles.fc}
              data-on={flipped[i]}
              aria-pressed={flipped[i]}
              aria-label={`${c.word}: ${c.title} ${c.text}`}
              onClick={() => setFlipped((f) => f.map((v, k) => (k === i ? !v : v)))}
            >
              <div className={styles.in}>
                <div
                  className={styles.fa}
                  style={{
                    ['--i' as string]: i,
                    ['--col' as string]: i % 2,
                    ['--row' as string]: Math.floor(i / 2),
                  }}
                >
                  <div className={styles.faTop}>
                    <img
                      className={styles.ic}
                      src={`/icons/${c.icon}`}
                      alt=""
                      width={80}
                      height={80}
                    />
                    <span className="mono">{String(i + 1).padStart(2, '0')}</span>
                  </div>
                  <div className={styles.word}>{c.word}</div>
                </div>
                <div className={styles.bk}>
                  <div className="eb">{c.word}</div>
                  <div className={styles.bkTitle}>{c.title}</div>
                  <div className="muted">{c.text}</div>
                  <div className={`tag ${styles.bkTag}`}>{c.tag}</div>
                </div>
              </div>
            </button>
          ))}
        </div>
        <p className={`muted ${styles.hint}`}>
          <span className={styles.hintTouch}>{values.hintTouch}</span>
          <span className={styles.hintPointer}>{values.hintPointer}</span>
        </p>
      </div>
    </section>
  );
}
