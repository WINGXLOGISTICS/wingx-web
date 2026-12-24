import { LegalPage, legalMeta } from '@/components/pages/LegalPage';

export const metadata = legalMeta('terms', 'en');

export default function Terms() {
  return <LegalPage page="terms" locale="en" />;
}
