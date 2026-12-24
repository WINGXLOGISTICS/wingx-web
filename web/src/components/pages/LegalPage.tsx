import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LEGAL_UPDATED, legalText, type Block, type LegalPageKey } from '@/content/legal';
import { homeText } from '@/content/home';
import { privacyText } from '@/content/privacy';
import { BreadcrumbLd } from '@/components/shared/JsonLd';
import styles from '@/components/privacy/privacy.module.css';
import { formatDate } from '@/lib/i18n/format';
import type { Locale } from '@/lib/i18n/locales';
import { pagePath } from '@/lib/i18n/routes';
import { companyFacts, legalState, splitLinks } from '@/lib/legal';
import { getSiteData } from '@/lib/sanity';
import { pageMeta } from '@/lib/seo';
import { site } from '@/lib/site';

// Trang Điều khoản sử dụng, Phản ánh và khiếu nại (SPEC R21), cùng khung với trang bảo mật.
export function legalMeta(page: LegalPageKey, locale: Locale): Metadata {
  const { title, description } = legalText[locale][page];
  return {
    ...pageMeta({ title, description, path: pagePath(page, locale) }),
    ...(legalState(LEGAL_UPDATED, site.env) === 'draft'
      ? { robots: { index: false, follow: false } }
      : {}),
  };
}

function Linked({ text, locale }: { text: string; locale: Locale }) {
  return splitLinks(text, locale).map((part, i) =>
    typeof part === 'string' ? (
      part
    ) : (
      <a key={i} href={part.href}>
        {part.label}
      </a>
    ),
  );
}

/** Dấu cách không ngắt trước chữ cuối, để tiêu đề không rớt một chữ xuống dòng. */
const keepLastWord = (title: string) => title.replace(/ (?=\S+$)/, '\u00a0');

/** Ô có nhiều câu ("Xem hoặc sửa: 10 ngày. Xóa: 20 ngày"): mỗi câu một dòng, số đi liền đơn vị. */
function Cell({ text }: { text: string }) {
  const lines = text.replace(/(\d) /g, '$1\u00a0').split(/(?<=\.) /);
  return lines.length === 1 ? lines[0] : lines.map((line) => <span key={line}>{line} </span>);
}

/** Bảng: điện thoại xếp mỗi dòng thành một khối, nên khai role để trình đọc màn hình vẫn đọc là bảng. */
function Table({ head, rows, label }: { head: string[]; rows: string[][]; label: string }) {
  return (
    <table className={styles.table} role="table" aria-label={label}>
      <thead role="rowgroup">
        <tr role="row">
          {head.map((h) => (
            <th key={h} role="columnheader" scope="col">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup">
        {rows.map(([first, ...rest]) => (
          <tr key={first} role="row">
            <th role="rowheader" scope="row">
              {first}
            </th>
            {rest.map((cell, i) => (
              <td key={head[i + 1]} role="cell" data-label={head[i + 1]}>
                <Cell text={cell} />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function BlockView({ block, heading, locale }: { block: Block; heading: string; locale: Locale }) {
  if (typeof block === 'string')
    return (
      <p>
        <Linked text={block} locale={locale} />
      </p>
    );
  if ('h3' in block) return <h3 className={styles.h3}>{block.h3}</h3>;
  if ('list' in block)
    return (
      <ul className={`bullets ${styles.list}`}>
        {block.list.map((item) => (
          <li key={item}>
            <Linked text={item} locale={locale} />
          </li>
        ))}
      </ul>
    );
  if ('steps' in block)
    return (
      <ol className={styles.steps}>
        {block.steps.map((s) => (
          <li key={s.title}>
            <h3 className={styles.h3}>{s.title}</h3>
            <p>{s.text}</p>
          </li>
        ))}
      </ol>
    );
  if ('table' in block) return <Table {...block.table} label={heading} />;
  return (
    <dl className={styles.facts}>
      {block.facts.map(([term, value]) => (
        <div key={term}>
          <dt>{term}</dt>
          <dd>
            <Linked text={value} locale={locale} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

export async function LegalPage({ page, locale }: { page: LegalPageKey; locale: Locale }) {
  const state = legalState(LEGAL_UPDATED, site.env);
  if (state === 'hidden') notFound();
  const { settings } = await getSiteData(locale);
  const text = legalText[locale];
  const doc = text[page];

  return (
    <>
      <BreadcrumbLd
        trail={[{ name: homeText[locale].pageNames[page], path: pagePath(page, locale) }]}
        locale={locale}
      />
      <article className={`wrap ${styles.page}`}>
        {state === 'draft' && (
          <p className={styles.draft} role="note">
            {text.draft}
          </p>
        )}
        <h1 className={styles.h1}>{keepLastWord(doc.title)}</h1>
        {page === 'terms' && LEGAL_UPDATED && (
          <p className="muted">{privacyText[locale].updated(formatDate(LEGAL_UPDATED, locale))}</p>
        )}
        {doc.lead && <p className={`lead ${styles.lead}`}>{doc.lead}</p>}

        {doc.sections(companyFacts(settings)).map((s) => (
          <section key={s.heading} id={s.id} className={styles.section}>
            <h2 className={styles.h2}>{s.heading}</h2>
            {s.blocks.map((block, i) => (
              <BlockView key={i} block={block} heading={s.heading} locale={locale} />
            ))}
          </section>
        ))}
      </article>
    </>
  );
}
