import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { network, routes } from '@/content/home';
import type { MapWarehouse } from '@/lib/sanity';
import { WarehouseMap } from './WarehouseMap';
import styles from './home.module.css';

export async function Network({ warehouses }: { warehouses: MapWarehouse[] }) {
  // Hình lấy từ gói hand-off (npm run sync:design). Đọc lúc build, trang vẫn là HTML tĩnh.
  const art = (await readFile(path.join(process.cwd(), 'public/home-map.svg'), 'utf8')).replace(
    /aria-label="[^"]*"/,
    `aria-label="${network.mapLabel}"`,
  );
  return (
    <section className={`section ${styles.white}`}>
      <div className={`wrap g2 ${styles.networkGrid}`}>
        <div className={styles.stack16}>
          <p className="eb">{network.eyebrow}</p>
          <h2 className="h2">{network.title}</h2>
          <p className={`lead ${styles.lead18}`}>{network.lead}</p>
          <a className={`btn btn-o ${styles.alignStart}`} href={routes.warehouse}>
            {network.cta}
          </a>
        </div>
        <WarehouseMap warehouses={warehouses} art={art} />
      </div>
    </section>
  );
}
