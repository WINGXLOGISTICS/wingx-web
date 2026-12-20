import type { ReactNode } from 'react';
import { barLayout } from '@/lib/bars';
import type { Locale } from '@/lib/i18n/locales';
import { formatDate } from '@/lib/i18n/format';
import { photoSrc, photoSrcSet } from '@/lib/warehouse-view';
import {
  cleanCaption,
  FIGURE_TEXT,
  type BarsBlock,
  type CardBlock,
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

/** Khung chung: thẻ trắng, rồi "Figure n." / "Hình n." và nguồn như hình ảnh. */
function Frame(props: {
  block: DataBlock;
  n: number | undefined;
  locale: Locale;
  children: ReactNode;
}) {
  const { block, n, locale, children } = props;
  const t = FIGURE_TEXT[locale];
  return (
    <figure className={styles.data}>
      {children}
      <figcaption>
        <b>
          {t.figure} {n}. {cleanCaption(block.caption)}
        </b>
        <span>
          {t.source} {block.credit}
        </span>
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

/** Màu từng nhóm của bars, chỉ từ token. */
const SERIES = [styles.s0, styles.s1, styles.s2, styles.s3];

function Bars({ b }: { b: BarsBlock }) {
  const multi = b.kind === 'grouped' || b.kind === 'stacked';
  const layout = barLayout(
    b.kind,
    b.rows.map((r) => r.values),
  );
  const heads = multi ? (b.series ?? []) : [b.unit];
  return (
    <div className={styles.panel}>
      <Head title={b.title} subtitle={b.unit} />
      <table className={styles.bars}>
        <caption className="visually-hidden">
          {b.title} ({b.unit})
        </caption>
        {/* Tên nhóm hiện như chú giải; single và range chỉ có đơn vị, ẩn khỏi mắt. */}
        <thead className={multi ? undefined : 'visually-hidden'}>
          <tr>
            <td />
            <td aria-hidden="true" />
            {heads.map((h, i) => (
              <th key={i} scope="col">
                {multi && (
                  <span className={`${styles.swatch} ${SERIES[i % 4]}`} aria-hidden="true" />
                )}
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {b.rows.map((r, i) => {
            const segs = layout[i] ?? [];
            // grouped: mỗi nhóm một làn; còn lại một làn (stacked nối đoạn, range từ số nhỏ).
            const lanes = b.kind === 'grouped' ? segs.map((s) => [s]) : [segs];
            return (
              <tr key={i}>
                <th scope="row">{r.label}</th>
                <td className={styles.barCell} aria-hidden="true">
                  {lanes.map((lane, l) => (
                    <div key={l} className={styles.track}>
                      {lane.map((s, j) => (
                        <span
                          key={j}
                          data-bar
                          className={`${styles.bar} ${SERIES[(b.kind === 'grouped' ? l : j) % 4]}`}
                          style={{ left: `${s.start}%`, width: `${s.width}%` }}
                        />
                      ))}
                    </div>
                  ))}
                </td>
                {r.texts.map((t, j) => (
                  <td key={j} className={styles.barText}>
                    {t}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function Card({ b, locale }: { b: CardBlock; locale: Locale }) {
  return (
    <div className={`${styles.panel} ${styles.card}`}>
      {b.image && (
        <div className={styles.photo}>
          <img
            src={photoSrc(b.image.url, 960)}
            srcSet={photoSrcSet(b.image.url, [480, 720, 960])}
            sizes="(max-width: 600px) 100vw, 300px"
            width={b.image.width}
            height={b.image.height}
            alt={b.alt}
            loading="lazy"
            decoding="async"
          />
          <p className={styles.photoCredit}>
            {FIGURE_TEXT[locale].photo} {b.imageCredit}
          </p>
        </div>
      )}
      <div>
        <p className={styles.title}>{b.title}</p>
        <dl className={styles.rows}>
          {b.rows.map((r, i) => (
            <div key={i}>
              <dt>{r.label}</dt>
              <dd>{r.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

/** Một khối số liệu; n là số thứ tự hình. */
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
  else if (b._type === 'bars') inner = <Bars b={b} />;
  else inner = <Card b={b} locale={locale} />;
  return (
    <Frame block={b} n={n} locale={locale}>
      {inner}
    </Frame>
  );
}
