import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { homeText } from '@/content/home';
import type { Locale } from '@/lib/i18n/locales';
import { localizedPath } from '@/lib/i18n/routes';
import type { MapWarehouse } from '@/lib/sanity';
import { WarehouseMap } from './WarehouseMap';
import styles from './home.module.css';

export async function Network({
  warehouses,
  locale,
}: {
  warehouses: MapWarehouse[];
  locale: Locale;
}) {
  const { network } = homeText[locale];
  // Hình lấy từ gói hand-off (npm run sync:design). Đọc lúc build, trang vẫn là HTML tĩnh.
  const map: Record<string, string> = network.mapText;
  const art = (await readFile(path.join(process.cwd(), 'public/home-map.svg'), 'utf8'))
    .replace(/aria-label="[^"]*"/, `aria-label="${network.mapLabel}"`)
    // Chữ trên bản đồ theo ngôn ngữ trang (tên quận, cảng, vùng); chữ không có trong bảng giữ nguyên.
    .replace(
      /(<text\b[^>]*>)([^<]*)(<\/text>)/g,
      (all, open: string, label: string, close: string) =>
        map[label.trim()] ? `${open}${map[label.trim()]}${close}` : all,
    );
  return (
    <section className={`section ${styles.white}`}>
      <div className={`wrap g2 ${styles.networkGrid}`}>
        <div className={styles.stack16}>
          <p className="eb">{network.eyebrow}</p>
          <h2 className="h2">{network.title}</h2>
          <p className={`lead ${styles.lead18}`}>{network.lead}</p>
          <a className={`btn btn-o ${styles.alignStart}`} href={localizedPath('warehouse', locale)}>
            {network.cta}
          </a>
        </div>
        <WarehouseMap warehouses={warehouses} art={art} locale={locale} />
      </div>
    </section>
  );
}
