// Chữ trang tuyển dụng (SPEC R15), lấy nguyên văn từ canvas "WingX Careers: demo layout"
// (OptionB.dc.html, Job.dc.html). Vị trí, văn phòng và email nằm trong Sanity.

export const careers = {
  meta: {
    title: 'Careers',
    description:
      'Join WingX Logistics in Ho Chi Minh City. See open roles, read the full description and apply online with your CV.',
  },
  hero: {
    eyebrow: 'Careers',
    title: 'Join WingX and help shape the future of logistics for SMEs.',
    lead: 'We are growing the team. You work with real warehouses, real trucks and real customers, and you use AI every day.',
    cta: 'See open roles',
  },
  working: {
    title: 'Working at WingX',
    // Nhi thêm 20/12/2026 (SPEC R15 mục 3).
    highlights: [
      'A fast-paced startup: small team, quick decisions, no red tape',
      'Own your full scope from day one',
      'Work directly with the CEO',
      'Learn and use new technology, AI included',
      'Grow as fast as the company grows',
    ],
    workMode: 'Work mode',
    workModeValue: 'Hybrid, 2 days a week from home, flexible hours',
    office: 'Office',
    hours: 'Hours',
    hoursValue: 'Monday to Saturday, 9:00 to 18:00',
    visits: 'Site visits',
    visitsValue: 'Partner warehouses around HCMC, fuel allowance included',
  },
  open: {
    title: 'Open roles',
    doTitle: 'What you will do',
    bringTitle: 'What you bring',
    apply: 'Apply',
    readMore: 'Read the full description',
    none: 'No open roles right now',
    // Câu có link email ở giữa: [trước] email [sau].
    noneBody: [
      'You can still send your CV to',
      '. We keep it on file and get in touch when a role opens.',
    ],
  },
  steps: {
    title: 'From application to offer, you always know where you stand.',
    label: (n: number) => `Step ${String(n).padStart(2, '0')}`,
    items: [
      { title: 'Apply', text: 'Fill in the form on this page and attach your CV as a PDF.' },
      {
        title: 'Get a confirmation',
        text: 'An email with your application ID, so you can follow up.',
      },
      {
        title: 'Phone screen',
        text: 'If it looks like a fit, we call you for a short chat about the role.',
      },
      {
        title: 'Interview',
        text: 'Online or at our office, 22C Dong Xoai, Tan Binh Ward, depending on the role. We email you the time.',
      },
      { title: 'Hear back', text: 'Whatever the outcome, we reply by email.' },
    ],
  },
  job: {
    applyCta: 'Apply for this role',
    posted: (date: string) => `Posted ${date} · Open until filled`,
    about: 'About the role',
    facts: {
      type: 'Type',
      experience: 'Experience',
      pay: 'Salary',
      hours: 'Hours',
      workMode: 'Work mode',
      office: 'Office',
    },
    apply: 'Apply',
    others: 'See other roles',
    band: {
      title: 'Sound like you?',
      text: 'Applying takes about 3 minutes. You get a confirmation email straight away.',
    },
    applyTitle: (title: string) => `Apply for ${title}`,
  },
  // Form ứng tuyển (SPEC R15 mục 5), chữ từ canvas Apply.dc.html.
  form: {
    close: 'Close',
    intro:
      'Fill in your details and attach your CV. You get a confirmation email as soon as you send it.',
    name: 'Full name',
    phone: 'Phone',
    email: 'Email',
    emailHelp: 'We send your confirmation and interview details here.',
    cv: 'CV',
    cvChoose: 'Choose your CV',
    cvHelp: 'PDF, up to 5 MB',
    link: 'Portfolio or LinkedIn link',
    why: 'Why are you a good fit?',
    whyHelp: 'Up to 500 characters.',
    optional: '(optional)',
    foundVia: 'Where did you hear about this role?',
    // Câu đồng ý có link Privacy ở cuối: [trước] Privacy policy [sau].
    consent: [
      'I agree that WingX Logistics may keep and use this application for hiring for 12 months, as set out in the',
      'Privacy policy',
      '.',
    ],
    submit: 'Send application',
    sending: 'Sending…',
    hasErrors: 'Please check the highlighted fields.',
    errors: {
      name: 'Enter your full name.',
      phone: 'Enter a phone number we can call, for example 0901 234 567.',
      email: 'Enter an email address, for example name@example.com.',
      cv: 'Attach your CV as a PDF.',
      cvType: 'Your CV must be a PDF file.',
      cvSize: 'Your CV is larger than 5 MB. Please make it smaller and try again.',
      link: 'Enter a full link starting with https://.',
      why: 'Keep it to 500 characters.',
      found_via: 'Choose where you heard about this role.',
      consent: 'Tick the box so we can keep your application.',
    },
  },
  sent: {
    metaTitle: 'Application sent',
    title: 'We have your application',
    // [trước] email [sau]; không có email (trang tĩnh) thì dùng noEmail.
    lead: ['A confirmation is on its way to', '. If you cannot find it, check your spam folder.'],
    noEmail:
      'A confirmation is on its way to your email. If you cannot find it, check your spam folder.',
    idLabel: 'Application ID',
    next: 'We read every application and get back to you as soon as possible if it looks like a fit.',
    others: 'See other roles',
  },
  failed: {
    metaTitle: 'Application not sent',
    title: 'If something goes wrong',
    // [trước] email [sau]
    body: [
      'Your application did not go through. Please try again, or email your CV to',
      'with the role in the subject line.',
    ],
    rate: 'You have sent several applications in a short time. Please wait an hour and try again.',
    closed: 'This role is no longer open.',
    back: 'See open roles',
  },
  // Dòng ở trang About khi có vị trí mở (SPEC R15 mục 8), theo ngôn ngữ của trang About.
  aboutHiring: { en: 'We are hiring', vi: 'WingX đang tuyển dụng' },
};
