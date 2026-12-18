import type { StructureResolver } from 'sanity/structure';
import { singletonTypes } from './schemaTypes';

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Nội dung')
    .items([
      S.listItem()
        .title('Thông tin chung')
        .id('siteSettings')
        .child(S.document().schemaType('siteSettings').documentId('siteSettings')),
      S.listItem()
        .title('Bảng giá thuê kho')
        .id('warehousePriceTable')
        .child(S.document().schemaType('warehousePriceTable').documentId('warehousePriceTable')),
      S.listItem()
        .title('Chính sách dữ liệu')
        .id('privacyPolicy')
        .child(S.document().schemaType('privacyPolicy').documentId('privacyPolicy')),
      S.divider(),
      ...S.documentTypeListItems().filter((item) => !singletonTypes.has(item.getId() ?? '')),
    ]);
