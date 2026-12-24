import { LegalPage, legalMeta } from '@/components/pages/LegalPage';

export const metadata = legalMeta('complaints', 'en');

export default function Complaints() {
  return <LegalPage page="complaints" locale="en" />;
}
