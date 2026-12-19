// Sinh studio/seed/privacy.ndjson: bản nháp đầu của trang Privacy policy (SPEC R8 Đợt 3, mục 3).
// Viết theo đúng cách web đang chạy (api/, db/migrations, apps-script). Chưa có "Ngày duyệt":
// web thật không hiện trang cho tới khi Nhi hoặc người tư vấn duyệt trong Studio.
// Dùng: node scripts/seed-privacy.mjs, rồi nhập theo docs/RUNBOOK.md (mục "Nhập dữ liệu vào Sanity").
// Sau khi nhập, Sanity là nơi sửa; file này chỉ để dựng bản đầu.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const OUT = 'studio/seed/privacy.ndjson';
export const RETENTION_MONTHS = 24;

export const SECTIONS = [
  {
    heading: 'What this policy covers',
    body: 'This policy explains what personal data WingX Logistics collects through this website, why, where it is kept, for how long, and how you can ask us to change or delete it. It applies to the quote form and to emails you send us from this site.',
  },
  {
    heading: 'What we collect',
    body: 'When you send the quote form, we collect your name, company, department (if you give one), phone number and email address, how you found WingX (if you tell us), and the details of what you want us to store or move. We also keep the first page you opened on this site, the name of the website that sent you here, and the campaign code in the link you followed, if any. Your browser holds these only until you close the tab, and we do not use cookies for this.\n\nWith each request we also keep the time you agreed to this policy, the type of browser you used, and a scrambled (hashed) form of your IP address. We cannot read your IP address back from it. We use it only to stop the form being sent too many times from one place.\n\nIf you email us, we keep the email and your address.',
  },
  {
    heading: 'Why we use it',
    body: 'We use your data to prepare your quote and to contact you about that request. We do not sell your data, share it for advertising, or add you to a mailing list.',
  },
  {
    heading: 'Where it is kept',
    body: 'Your request is stored on the server that runs this website, in a Google Sheet our team uses to track quote requests, and in the WingX Logistics mailbox. Only WingX staff who handle quotes can open them. Google may store the Sheet on servers outside Vietnam.',
  },
  {
    heading: 'How long we keep it',
    body: `We keep your request for ${RETENTION_MONTHS} months from our last contact about it, then delete it. If you become a customer, your contract sets how long we keep the records it needs.\n\nThe scrambled IP records used to limit how often the form can be sent are deleted after one day.`,
  },
  {
    heading: 'Your choices',
    body: 'You can ask to see the data we hold about you, correct it, delete it, or withdraw your consent. Email info@wingx-logistics.vn from the address you used, and we will reply as soon as possible. Withdrawing consent does not affect what we did before you asked.',
  },
  {
    heading: 'Cookies',
    body: 'This website does not use cookies to track you and has no advertising tools. To count visits and clicks, it uses Umami, a privacy-friendly analytics service. Umami sets no cookies, does not store your IP address, and cannot identify you. It records the page, the website that sent you here, your browser type and country, and which buttons you click, never what you type into the quote form.',
  },
  {
    heading: 'Changes',
    body: 'When we change this policy, we update the date at the top of this page.',
  },
];

export function privacyDoc(updatedAt) {
  return {
    _id: 'privacyPolicy',
    _type: 'privacyPolicy',
    updatedAt,
    sections: SECTIONS.map((s, i) => ({ _key: `s${i + 1}`, _type: 'section', ...s })),
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const today = new Date().toISOString().slice(0, 10);
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, `${JSON.stringify(privacyDoc(today))}\n`);
  console.log(OUT);
}
