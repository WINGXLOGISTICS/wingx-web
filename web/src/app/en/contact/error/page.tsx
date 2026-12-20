import { ContactResultPage, contactErrorMeta } from '@/components/pages/ContactPages';

export const metadata = contactErrorMeta('en');

export default function ContactError() {
  return <ContactResultPage locale="en" ok={false} />;
}
