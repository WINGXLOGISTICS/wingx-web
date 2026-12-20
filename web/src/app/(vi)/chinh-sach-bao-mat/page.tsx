import { PrivacyPage, privacyMeta } from '@/components/pages/PrivacyPage';

export const generateMetadata = () => privacyMeta('vi');

export default function PrivacyVi() {
  return <PrivacyPage locale="vi" />;
}
