import {
  WarehouseDetailPage,
  warehouseMeta,
  warehouseParams,
} from '@/components/pages/WarehouseDetailPage';

type Props = { params: Promise<{ slug: string }> };

// Trang tĩnh: chỉ các slug có trong Sanity lúc build, slug lạ ra 404 (SPEC R3).
export const dynamicParams = false;
export const generateStaticParams = warehouseParams;
export const generateMetadata = (props: Props) => warehouseMeta(props, 'vi');

export default function WarehouseDetailVi(props: Props) {
  return <WarehouseDetailPage {...props} locale="vi" />;
}
