import { jobOpening } from './jobOpening';
import { localeTypes } from './locale';
import { post } from './post';
import { privacyPolicy } from './privacyPolicy';
import { siteSettings } from './siteSettings';
import { stat } from './stat';
import { transportService } from './transportService';
import { warehouse } from './warehouse';
import { warehousePriceTable } from './warehousePriceTable';

export const schemaTypes = [
  ...localeTypes,
  siteSettings,
  warehouse,
  warehousePriceTable,
  transportService,
  stat,
  privacyPolicy,
  post,
  jobOpening,
];
export const singletonTypes = new Set(['siteSettings', 'warehousePriceTable', 'privacyPolicy']);
