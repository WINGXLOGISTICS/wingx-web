import { LegalPage, legalMeta } from '@/components/pages/LegalPage';

export const metadata = legalMeta('terms', 'vi');

export default function TermsVi() {
  return <LegalPage page="terms" locale="vi" />;
}
