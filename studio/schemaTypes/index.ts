import { privacyPolicy } from './privacyPolicy';
import { siteSettings } from './siteSettings';
import { stat } from './stat';
import { transportService } from './transportService';
import { warehouse } from './warehouse';
import { warehousePriceTable } from './warehousePriceTable';

export const schemaTypes = [
  siteSettings,
  warehouse,
  warehousePriceTable,
  transportService,
  stat,
  privacyPolicy,
];
export const singletonTypes = new Set(['siteSettings', 'warehousePriceTable', 'privacyPolicy']);
