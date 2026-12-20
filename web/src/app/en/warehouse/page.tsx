import { WarehousesPage, warehousesMeta } from '@/components/pages/WarehousesPage';

export const generateMetadata = () => warehousesMeta('en');

export default function WarehouseLanding() {
  return <WarehousesPage locale="en" />;
}
