import { LegalPage, legalMeta } from '@/components/pages/LegalPage';

export const metadata = legalMeta('complaints', 'vi');

export default function ComplaintsVi() {
  return <LegalPage page="complaints" locale="vi" />;
}
