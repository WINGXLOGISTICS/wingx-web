'use client';

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { blogText } from '@/content/blog';
import type { Locale } from '@/lib/i18n/locales';
import { matchesQuery, PAGE_SIZE, pagePosts, sortByOrder } from '@/lib/blog';
import type { PostCard } from './cards';
import styles from './blog.module.css';

interface Props {
  title: string;
  /** Ghost X trang trí của phần đầu trang (server dựng sẵn). */
  decor: ReactNode;
  /** Bài mới nhất trước; bài đầu là thẻ lớn khi ô tìm kiếm trống. */
  cards: PostCard[];
  sidebar: ReactNode;
  /** Hàng nút chủ đề dưới ô tìm kiếm, chỉ hiện dưới 900 px (SPEC R16 mục 4). */
  chips?: ReactNode;
  /** Thứ tự slug "Most read" (SPEC R16 mục 1); null thì không có nút xếp. Không chứa số lượt. */
  mostRead?: string[] | null;
  locale?: Locale;
}

type Sort = 'newest' | 'mostRead';

const noop = () => () => {};
/** true sau khi JavaScript chạy; HTML dựng sẵn luôn là false (đủ bài, không có nút). */
const useHydrated = () =>
  useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );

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

/**
 * Phần đầu trang có ô tìm kiếm, và danh sách bài lọc ngay trên trang. HTML dựng sẵn có đủ bài,
 * xếp Mới nhất; JavaScript chạy xong mới ẩn từ bài thứ 6 và hiện nút xếp (SPEC R16 mục 1, 2).
 */
export function BlogBrowser({
  title,
  decor,
  cards,
  sidebar,
  chips,
  mostRead = null,
  locale = 'en',
}: Props) {
  const blog = blogText[locale];
  const hydrated = useHydrated();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<Sort>('newest');
  const [count, setCount] = useState(PAGE_SIZE);
  const [focusAt, setFocusAt] = useState<number | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const ordered = sort === 'mostRead' && mostRead ? sortByOrder(cards, mostRead) : cards;
  const matched = ordered.filter((c) => matchesQuery(c, query));
  const { shown, left } = hydrated ? pagePosts(matched, count) : { shown: matched, left: 0 };
  const searching = query.trim() !== '';

  // Bấm "Xem thêm": con trỏ bàn phím tới bài đầu tiên vừa hiện.
  useEffect(() => {
    if (focusAt === null) return;
    const card = listRef.current?.querySelectorAll('article')[focusAt];
    card?.querySelector<HTMLAnchorElement>('h2 a')?.focus();
  }, [focusAt]);

  const reset = () => {
    setCount(PAGE_SIZE);
    setFocusAt(null);
  };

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
              onChange={(e) => {
                setQuery(e.target.value);
                reset();
              }}
              placeholder={blog.search.placeholder}
              autoComplete="off"
            />
          </form>
          {chips}
        </div>
      </section>

      <div className={`wrap ${styles.layout}`}>
        <div className={styles.list} ref={listRef}>
          {hydrated && mostRead && (
            <div className={styles.sort} role="group" aria-label={blog.sort.label}>
              {(['newest', 'mostRead'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={sort === s}
                  onClick={() => {
                    setSort(s);
                    reset();
                  }}
                >
                  {blog.sort[s]}
                </button>
              ))}
            </div>
          )}
          <div className={styles.cards} aria-live="polite">
            {shown.length === 0 ? (
              <div className={styles.empty}>
                <p>{blog.search.empty}</p>
                <button
                  type="button"
                  className="btn btn-o"
                  onClick={() => {
                    setQuery('');
                    reset();
                  }}
                >
                  {blog.search.clear}
                </button>
              </div>
            ) : (
              shown.map((card, i) => (
                <Card key={card.slug} card={card} featured={i === 0 && !searching} />
              ))
            )}
          </div>
          {left > 0 && (
            <button
              type="button"
              className={`btn btn-o ${styles.more}`}
              onClick={() => {
                setFocusAt(count);
                setCount(count + PAGE_SIZE);
              }}
            >
              {blog.more(left)}
            </button>
          )}
        </div>
        <aside className={styles.side}>{sidebar}</aside>
      </div>
    </>
  );
}
