import type { ReactNode } from 'react';
import {
  cleanCaption,
  FIGURE_TEXT,
  figureNumbers,
  groupLists,
  type BodyBlock,
  type TextBlock,
} from '@/lib/post-body';
import type { Locale } from '@/lib/i18n/locales';
import { contentHref } from '@/lib/i18n/routes';
import { graphicSrc, graphicSrcSet } from '@/lib/warehouse-view';
import { DataBlockView } from './DataBlocks';
import styles from './post.module.css';

// Hiển thị nội dung bài (Portable Text) theo mẫu T2-v6. Chỉ các khối schema post cho phép.

// Link nội bộ trong bài sửa theo địa chỉ R18 của trang đang xem (contentHref).
function Spans({ block, locale }: { block: TextBlock; locale: Locale }) {
  const links = new Map((block.markDefs ?? []).map((d) => [d._key, d.href]));
  return block.children.map((span, i) => {
    let node: ReactNode = span.text;
    for (const mark of span.marks ?? []) {
      if (mark === 'strong') node = <strong>{node}</strong>;
      else if (mark === 'em') node = <em>{node}</em>;
      else if (links.has(mark)) {
        const href = contentHref(links.get(mark)!, locale);
        const external = /^https?:\/\//.test(href);
        node = (
          <a
            className="inline-link"
            href={href}
            {...(external ? { target: '_blank', rel: 'noopener' } : {})}
          >
            {node}
          </a>
        );
      }
    }
    return <span key={i}>{node}</span>;
  });
}

interface Props {
  body: BodyBlock[];
  /** id neo của từng H2, theo _key (lấy từ tableOfContents). */
  headingIds: Map<string, string>;
  /** Định dạng ngày trong khối mốc thời gian (SPEC R17). */
  locale: Locale;
}

export function PostBody({ body, headingIds, locale }: Props) {
  const numbers = figureNumbers(body);
  return groupLists(body).map((b) => {
    switch (b._type) {
      case 'list': {
        const Tag = b.kind === 'number' ? 'ol' : 'ul';
        return (
          <Tag key={b._key} className={styles.list}>
            {b.items.map((item) => (
              <li key={item._key}>
                <Spans block={item} locale={locale} />
              </li>
            ))}
          </Tag>
        );
      }
      case 'block':
        if (b.style === 'h2')
          return (
            <h2 key={b._key} id={headingIds.get(b._key)} className={styles.h2}>
              <Spans block={b} locale={locale} />
            </h2>
          );
        if (b.style === 'h3')
          return (
            <h3 key={b._key} className={styles.h3}>
              <Spans block={b} locale={locale} />
            </h3>
          );
        return (
          <p key={b._key}>
            <Spans block={b} locale={locale} />
          </p>
        );
      case 'figure':
        return (
          <figure key={b._key} className={styles.figure}>
            {b.image && (
              <img
                // Hình trong bài thường là biểu đồ có chữ: giữ PNG cho nét (SPEC R17, Nhi 20/12).
                src={graphicSrc(b.image.url, 1440)}
                srcSet={graphicSrcSet(b.image.url, [720, 1080, 1440])}
                sizes="(max-width: 900px) 100vw, 720px"
                width={b.image.width}
                height={b.image.height}
                alt={b.alt}
                loading="lazy"
                decoding="async"
              />
            )}
            <figcaption>
              <b>
                {FIGURE_TEXT[locale].figure} {numbers.get(b._key)}. {cleanCaption(b.caption)}
              </b>
              <span>
                {FIGURE_TEXT[locale].source} {b.credit}
              </span>
            </figcaption>
          </figure>
        );
      case 'pullQuote':
        return (
          <figure key={b._key} className={styles.quote}>
            <blockquote>
              <p>{b.text}</p>
            </blockquote>
            <figcaption>{b.attribution}</figcaption>
          </figure>
        );
      case 'callout':
        return (
          <aside key={b._key} className={styles.callout}>
            {b.title && <p className={styles.calloutTitle}>{b.title}</p>}
            <p>{b.text}</p>
          </aside>
        );
      default:
        return <DataBlockView key={b._key} b={b} n={numbers.get(b._key)} locale={locale} />;
    }
  });
}
