import { ContactResultPage, contactErrorMeta } from '@/components/pages/ContactPages';

export const metadata = contactErrorMeta('vi');

export default function ContactErrorVi() {
  return <ContactResultPage locale="vi" ok={false} />;
}
