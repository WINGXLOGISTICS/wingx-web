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
        title: 'Online interview',
        text: 'If it looks like a fit, we email you a time and a meeting link.',
      },
      {
        title: 'In-person interview',
        text: 'Meet the team at our office, 22C Dong Xoai, Tan Binh Ward.',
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
      office: 'Office',
    },
    apply: 'Apply',
    others: 'See other roles',
    band: {
      title: 'Sound like you?',
      text: 'Applying takes about 3 minutes. You get a confirmation email straight away.',
    },
    applyTitle: (title: string) => `Apply for ${title}`,
    // Form ứng tuyển ở R15 (b). Đến lúc đó ứng viên gửi CV qua email.
    applyByEmail: [
      'Email your CV as a PDF to',
      ', with the role in the subject line. We reply as soon as possible.',
    ],
  },
  // Dòng ở trang About khi có vị trí mở (SPEC R15 mục 8), theo ngôn ngữ của trang About.
  aboutHiring: { en: 'We are hiring', vi: 'WingX đang tuyển dụng' },
};
