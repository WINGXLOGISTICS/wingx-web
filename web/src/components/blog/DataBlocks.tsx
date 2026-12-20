import type { ReactNode } from 'react';
import type { Locale } from '@/lib/i18n/locales';
import { formatDate } from '@/lib/i18n/format';
import {
  cleanCaption,
  type ChecklistBlock,
  type DataBlock,
  type StatsBlock,
  type TableBlock,
  type TimelineBlock,
} from '@/lib/post-body';
import styles from './datablocks.module.css';

// Khối số liệu dạng chữ (SPEC R17): mọi chữ là chữ HTML, không ảnh, không cần JavaScript.
// Dựng theo kiểu các hình PNG cũ: thẻ trắng, tiêu đề đậm, số lớn đơn cách, nhãn ngày, kẻ mảnh.

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Khung chung: thẻ trắng, rồi "Figure n." và "Source:" như hình ảnh. */
function Frame(props: { block: DataBlock; n: number | undefined; children: ReactNode }) {
  const { block, n, children } = props;
  return (
    <figure className={styles.data}>
      {children}
      <figcaption>
        <b>
          Figure {n}. {cleanCaption(block.caption)}
        </b>
        <span>Source: {block.credit}</span>
      </figcaption>
    </figure>
  );
}

function Head({ title, subtitle }: { title: string; subtitle?: string | undefined }) {
  return (
    <>
      <p className={styles.title}>{title}</p>
      {subtitle && <p className={styles.sub}>{subtitle}</p>}
    </>
  );
}

function Stats({ b }: { b: StatsBlock }) {
  return (
    <div className={styles.panel}>
      <Head title={b.title} subtitle={b.subtitle} />
      <dl className={styles.stats}>
        {b.items.map((it, i) => (
          <div key={i} className={styles.stat}>
            <dt>{it.label}</dt>
            <dd className={styles.value}>{it.value}</dd>
            {it.note && <dd className={styles.note}>{it.note}</dd>}
            {/* Đọc sau số; CSS đặt nhãn ngày lên cùng hàng với tên mục. */}
            {it.date && <dd className={styles.date}>{it.date}</dd>}
          </div>
        ))}
      </dl>
    </div>
  );
}

function Checklist({ b }: { b: ChecklistBlock }) {
  return (
    <div className={styles.panel}>
      <Head title={b.title} />
      <ol className={styles.check}>
        {b.items.map((it, i) => (
          <li key={i}>
            <span className={styles.num} aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </span>
            <span>{it}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Timeline({ b, locale }: { b: TimelineBlock; locale: Locale }) {
  return (
    <div className={styles.panel}>
      <Head title={b.title} />
      <ol className={styles.timeline}>
        {b.items.map((it, i) => (
          <li key={i}>
            {ISO_DATE.test(it.when) ? (
              <time className={styles.when} dateTime={it.when}>
                {formatDate(it.when, locale)}
              </time>
            ) : (
              <span className={styles.when}>{it.when}</span>
            )}
            <span>{it.text}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Table({ b }: { b: TableBlock }) {
  const caption = cleanCaption(b.caption);
  return (
    // Bảng rộng cuộn ngang trong khung này; tabIndex để cuộn được bằng bàn phím.
    <div className={styles.scroll} role="region" aria-label={caption} tabIndex={0}>
      <table className={styles.table}>
        <caption className="visually-hidden">{caption}</caption>
        <thead>
          <tr>
            {b.head.map((h, i) => (
              <th key={i} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {b.rows.map((r, i) => (
            <tr key={i}>
              {r.cells.map((c, j) =>
                j === 0 ? (
                  <th key={j} scope="row">
                    {c}
                  </th>
                ) : (
                  <td key={j}>{c}</td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Một khối số liệu; n là số thứ tự hình. Loại chưa có giao diện thì chưa hiện. */
export function DataBlockView({
  b,
  n,
  locale,
}: {
  b: DataBlock;
  n: number | undefined;
  locale: Locale;
}) {
  let inner: ReactNode;
  if (b._type === 'stats') inner = <Stats b={b} />;
  else if (b._type === 'checklist') inner = <Checklist b={b} />;
  else if (b._type === 'timeline') inner = <Timeline b={b} locale={locale} />;
  else if (b._type === 'table') inner = <Table b={b} />;
  else return null;
  return (
    <Frame block={b} n={n}>
      {inner}
    </Frame>
  );
}
