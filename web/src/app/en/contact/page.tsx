import { ContactPage, contactMeta } from '@/components/pages/ContactPages';

export const metadata = contactMeta('en');

export default function Contact() {
  return <ContactPage locale="en" />;
}
