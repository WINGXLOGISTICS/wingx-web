import { ContactResultPage, contactSentMeta } from '@/components/pages/ContactPages';

export const metadata = contactSentMeta('vi');

export default function ContactSentVi() {
  return <ContactResultPage locale="vi" ok={true} />;
}
