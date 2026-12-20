import styles from './invoice.module.css';

/**
 * Hình minh họa "một hóa đơn": các hóa đơn rời phía sau, hóa đơn WingX phía trước.
 * Không có số tiền: chưa có giá xác nhận (mockup để [PRICE], [TOTAL]).
 * Thẻ minh họa: điện thoại ẩn hẳn (lớp chung .mock-card, SPEC R18 mục 13).
 */
export function InvoiceStage({
  papers,
  title,
  reference,
  lines,
  reply,
  coordinator = 'Your coordinator',
}: {
  papers: readonly string[];
  title?: string;
  reference?: string;
  lines: readonly { label: string; note?: string }[];
  reply: string;
  coordinator?: string;
}) {
  return (
    <div className={`mock-card ${styles.invStage}`}>
      {papers.map((label, i) => (
        <div key={label} aria-hidden="true" className={`${styles.paper} ${styles[`paper${i}`]}`}>
          <div className="tag">{label}</div>
          <div className={styles.bar} style={{ width: '70%' }} />
          <div className={styles.bar} style={{ width: '50%' }} />
          <div className={styles.bar} style={{ width: '60%' }} />
        </div>
      ))}
      <div className={styles.invCard}>
        <div className={styles.invHead}>
          <img src="/logo.svg" alt="WingX Logistics" className={styles.invLogo} />
          {reference && <span className="tag muted">{reference}</span>}
        </div>
        {title && <p className="eb">{title}</p>}
        <ul className={styles.invLines}>
          {lines.map((l) => (
            <li key={l.label}>
              <span>{l.label}</span>
              {l.note && <span className="tag muted">{l.note}</span>}
            </li>
          ))}
        </ul>
        <div className={styles.coord}>
          <img src="/icons/wingx-coordinator-light.svg" alt="" width={40} height={40} />
          <div>
            <b>{coordinator}</b>
            <br />
            <span className="muted">{reply}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
