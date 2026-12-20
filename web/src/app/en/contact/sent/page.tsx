import { ContactResultPage, contactSentMeta } from '@/components/pages/ContactPages';

export const metadata = contactSentMeta('en');

export default function ContactSent() {
  return <ContactResultPage locale="en" ok={true} />;
}
