import { PrivacyPage, privacyMeta } from '@/components/pages/PrivacyPage';

export const generateMetadata = () => privacyMeta('en');

export default function Privacy() {
  return <PrivacyPage locale="en" />;
}
