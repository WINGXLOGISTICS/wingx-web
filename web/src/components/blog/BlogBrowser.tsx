'use client';

import { useState, type ReactNode } from 'react';
import { blogText } from '@/content/blog';
import type { Locale } from '@/lib/i18n/locales';
import { matchesQuery } from '@/lib/blog';
import type { PostCard } from './cards';
import styles from './blog.module.css';

interface Props {
  title: string;
  /** Ghost X trang trí của phần đầu trang (server dựng sẵn). */
  decor: ReactNode;
  /** Bài mới nhất trước; bài đầu là thẻ lớn khi ô tìm kiếm trống. */
  cards: PostCard[];
  sidebar: ReactNode;
  locale?: Locale;
}

function Meta({ card }: { card: PostCard }) {
  return (
    <p className={`tag ${styles.meta}`}>
      <time dateTime={card.date}>{card.dateLabel}</time> · {card.readLabel}
    </p>
  );
}

function Card({ card, featured }: { card: PostCard; featured: boolean }) {
  return (
    <article className={featured ? styles.featured : styles.item}>
      {card.cover && (
        <a href={card.href} tabIndex={-1} aria-hidden="true" className={styles.cover}>
          <img
            src={card.cover.src}
            srcSet={card.cover.srcSet}
            sizes={featured ? '(max-width: 900px) 100vw, 614px' : undefined}
            alt=""
            loading={featured ? 'eager' : 'lazy'}
            decoding="async"
          />
        </a>
      )}
      <div className={styles.cardText}>
        {card.topic && <p className={`tag ${styles.topic}`}>{card.topic}</p>}
        <h2 className={featured ? styles.featuredTitle : styles.itemTitle}>
          <a href={card.href}>{card.title}</a>
        </h2>
        <p className="muted">{card.description}</p>
        <Meta card={card} />
      </div>
    </article>
  );
}

/** Phần đầu trang có ô tìm kiếm, và danh sách bài lọc ngay trên trang. Tắt JavaScript vẫn đủ bài. */
export function BlogBrowser({ title, decor, cards, sidebar, locale = 'en' }: Props) {
  const blog = blogText[locale];
  const [query, setQuery] = useState('');
  const shown = cards.filter((c) => matchesQuery(c, query));
  const searching = query.trim() !== '';

  return (
    <>
      <section className={styles.hero}>
        {decor}
        <div className={`wrap ${styles.heroText}`}>
          <p className="eb eb-live">{blog.eyebrow}</p>
          <h1 className={styles.h1}>{title}</h1>
          <form role="search" className={styles.search} onSubmit={(e) => e.preventDefault()}>
            <label htmlFor="blog-search" className="visually-hidden">
              {blog.search.label}
            </label>
            <input
              id="blog-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={blog.search.placeholder}
              autoComplete="off"
            />
          </form>
        </div>
      </section>

      <div className={`wrap ${styles.layout}`}>
        <div className={styles.list} aria-live="polite">
          {shown.length === 0 ? (
            <div className={styles.empty}>
              <p>{blog.search.empty}</p>
              <button type="button" className="btn btn-o" onClick={() => setQuery('')}>
                {blog.search.clear}
              </button>
            </div>
          ) : (
            shown.map((card, i) => (
              <Card key={card.slug} card={card} featured={i === 0 && !searching} />
            ))
          )}
        </div>
        <aside className={styles.side}>{sidebar}</aside>
      </div>
    </>
  );
}
