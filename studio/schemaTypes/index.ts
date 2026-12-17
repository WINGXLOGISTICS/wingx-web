import { siteSettings } from './siteSettings';
import { warehouse } from './warehouse';
import { warehousePriceTable } from './warehousePriceTable';

export const schemaTypes = [siteSettings, warehouse, warehousePriceTable];
export const singletonTypes = new Set(['siteSettings', 'warehousePriceTable']);
