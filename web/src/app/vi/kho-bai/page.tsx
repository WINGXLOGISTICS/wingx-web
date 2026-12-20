import { WarehousesPage, warehousesMeta } from '@/components/pages/WarehousesPage';

export const generateMetadata = () => warehousesMeta('vi');

export default function WarehouseLandingVi() {
  return <WarehousesPage locale="vi" />;
}
