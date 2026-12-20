import { ContactPage, contactMeta } from '@/components/pages/ContactPages';

export const metadata = contactMeta('vi');

export default function ContactVi() {
  return <ContactPage locale="vi" />;
}
