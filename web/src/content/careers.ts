// Chữ trang tuyển dụng (SPEC R15), lấy nguyên văn từ canvas "WingX Careers: demo layout"
// (OptionB.dc.html, Job.dc.html). Vị trí, văn phòng và email nằm trong Sanity.
// Bản tiếng Việt: SPEC R15 mục 10, quy tắc tiếng Việt SPEC R14 mục 8.
import type { Locale } from '../lib/i18n/locales';

const en = {
  // Chữ cho trình đọc màn hình.
  a11y: {
    details: 'Role details',
    breadcrumb: 'Breadcrumb',
    applyFor: (title: string) => `for ${title}`,
  },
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
    workMode: 'Work mode',
    workModeValue: 'Hybrid, 2 days a week from home, flexible hours',
    office: 'Office',
    hours: 'Hours',
    hoursValue: 'Monday to Saturday, 9:00 to 18:00',
    visits: 'Site visits',
    visitsValue: 'Partner warehouses around HCMC, fuel allowance included',
  },
  // Khối sau Open roles (Nhi chọn phương án B nền sáng 20/12/2026, SPEC R15 mục 3).
  why: {
    eyebrow: 'Why WingX',
    title: 'Small team, big scope, and room to grow fast.',
    lead: 'What it is like to work here, and what you get on top of your salary.',
    points: [
      { title: 'Move fast', text: 'Small team, quick decisions, no red tape.' },
      {
        title: 'Own it from day one',
        text: 'Your scope is yours from the first day, not after a year of waiting.',
      },
      {
        title: 'Work with the CEO',
        text: 'A direct line to the person who decides. No layers in between.',
      },
      {
        title: 'Learn new tech',
        text: 'Claude, AI tools and new workflows are part of the job, not a side project.',
      },
      {
        title: 'Grow as we grow',
        text: 'As WingX takes on more customers and services, your role grows with it.',
      },
    ],
    perks: [
      { title: 'Hybrid', text: '2 days a week from home, flexible hours' },
      { title: '12 days', text: 'paid annual leave a year' },
      {
        title: 'Full-salary insurance',
        text: 'social, health and unemployment, after probation; not for internships',
      },
      { title: 'Fuel allowance', text: 'for visits to partner warehouses' },
    ],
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
    // Tiêu đề trang trên Google (SPEC R20 mục 4): chức danh giống nhau ở hai ngôn ngữ vẫn phân biệt được.
    metaTitle: (title: string) => title,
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
    // Các vị trí khác đang tuyển, ở cột bên (SPEC R20 mục 4).
    alsoOpen: 'Also hiring',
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
    // Giá trị gửi đi giữ tiếng Anh (packages/careers/apply.json); đây chỉ là chữ hiện ra.
    foundViaOptions: {
      'WingX website': 'WingX website',
      LinkedIn: 'LinkedIn',
      Facebook: 'Facebook',
      'A friend': 'A friend',
      Other: 'Other',
    } as Record<string, string>,
    // Câu đồng ý có link Privacy ở cuối: [trước] Privacy policy [sau].
    consent: [
      'I agree that WingX Logistics may keep and use this application for hiring for 12 months, as set out in the',
      'Privacy policy',
      '.',
    ],
    submit: 'Send application',
    sending: 'Sending…',
    hasErrors: 'Please check the highlighted fields.',
    tooFast: 'That was quick. Wait a few seconds, then send again.',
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
};

export type CareersText = typeof en;

// Bản tiếng Việt (SPEC R15 mục 10, quy tắc tiếng Việt SPEC R14 mục 8).
const vi: CareersText = {
  a11y: {
    details: 'Thông tin vị trí',
    breadcrumb: 'Đường dẫn',
    applyFor: (title: string) => `vị trí ${title}`,
  },
  meta: {
    title: 'Tuyển dụng',
    description:
      'Gia nhập WingX Logistics tại TP.HCM. Xem các vị trí đang tuyển, đọc mô tả công việc và nộp CV trực tuyến.',
  },
  hero: {
    eyebrow: 'Tuyển dụng',
    title: 'Cùng WingX định hình tương lai logistics cho doanh nghiệp vừa và nhỏ.',
    lead: 'Đội ngũ đang mở rộng. Bạn làm việc với kho thật, xe thật, khách hàng thật và dùng AI mỗi ngày.',
    cta: 'Xem vị trí đang tuyển',
  },
  working: {
    title: 'Làm việc tại WingX',
    office: 'Văn phòng',
    hours: 'Giờ làm',
    hoursValue: 'Thứ Hai đến thứ Bảy, 9:00 đến 18:00',
    workMode: 'Hình thức',
    workModeValue: 'Hybrid, làm tại nhà 2 ngày mỗi tuần, giờ giấc linh hoạt',
    visits: 'Đi kho',
    visitsValue: 'Kho đối tác quanh TP.HCM, có phụ cấp xăng xe',
  },
  why: {
    eyebrow: 'Vì sao chọn WingX',
    title: 'Đội nhỏ, việc lớn, phát triển nhanh.',
    lead: 'Làm việc ở đây ra sao, và bạn nhận được gì ngoài lương.',
    points: [
      { title: 'Nhịp làm việc nhanh', text: 'Đội nhỏ, quyết nhanh, không rườm rà thủ tục.' },
      {
        title: 'Làm chủ từ ngày đầu',
        text: 'Phần việc của bạn thuộc về bạn ngay từ ngày đầu, không phải chờ cả năm.',
      },
      {
        title: 'Làm việc trực tiếp với CEO',
        text: 'Trao đổi thẳng với người ra quyết định, không qua nhiều tầng.',
      },
      {
        title: 'Học công nghệ mới',
        text: 'Claude, công cụ AI và quy trình mới là một phần công việc, không phải việc làm thêm.',
      },
      {
        title: 'Lớn lên cùng công ty',
        text: 'WingX có thêm khách hàng và dịch vụ, vai trò của bạn cũng rộng ra.',
      },
    ],
    perks: [
      { title: 'Hybrid', text: 'làm tại nhà 2 ngày mỗi tuần, giờ giấc linh hoạt' },
      { title: '12 ngày', text: 'phép năm có lương' },
      {
        title: 'Bảo hiểm trên lương đầy đủ',
        text: 'xã hội, y tế, thất nghiệp, sau thử việc; không áp dụng cho thực tập',
      },
      { title: 'Phụ cấp xăng xe', text: 'khi đi kho đối tác' },
    ],
  },
  open: {
    title: 'Vị trí đang tuyển',
    doTitle: 'Bạn sẽ làm',
    bringTitle: 'Bạn cần có',
    apply: 'Ứng tuyển',
    readMore: 'Xem mô tả đầy đủ',
    none: 'Hiện chưa có vị trí đang tuyển',
    noneBody: [
      'Bạn vẫn có thể gửi CV tới',
      '. Chúng tôi lưu hồ sơ và liên hệ khi có vị trí phù hợp.',
    ],
  },
  steps: {
    title: 'Từ lúc nộp hồ sơ đến khi nhận việc, bạn luôn biết mình đang ở bước nào.',
    label: (n: number) => `Bước ${String(n).padStart(2, '0')}`,
    items: [
      { title: 'Ứng tuyển', text: 'Điền form trên trang này và đính kèm CV dạng PDF.' },
      { title: 'Nhận xác nhận', text: 'Email kèm mã hồ sơ để bạn tiện theo dõi.' },
      {
        title: 'Trao đổi qua điện thoại',
        text: 'Nếu hồ sơ phù hợp, chúng tôi gọi cho bạn để trao đổi ngắn về vị trí.',
      },
      {
        title: 'Phỏng vấn',
        text: 'Trực tuyến hoặc tại văn phòng 22C Đồng Xoài, phường Tân Bình, tùy vị trí. Chúng tôi gửi lịch qua email.',
      },
      { title: 'Nhận kết quả', text: 'Dù kết quả thế nào, chúng tôi đều trả lời qua email.' },
    ],
  },
  job: {
    metaTitle: (title: string) => `Tuyển dụng ${title}`,
    applyCta: 'Ứng tuyển vị trí này',
    posted: (date: string) => `Đăng ngày ${date} · Tuyển đến khi đủ người`,
    about: 'Về vị trí',
    facts: {
      type: 'Hình thức',
      experience: 'Kinh nghiệm',
      pay: 'Lương',
      hours: 'Giờ làm',
      workMode: 'Làm việc',
      office: 'Văn phòng',
    },
    apply: 'Ứng tuyển',
    others: 'Xem vị trí khác',
    alsoOpen: 'Vị trí khác đang tuyển',
    band: {
      title: 'Thấy hợp với mình?',
      text: 'Nộp hồ sơ mất khoảng 3 phút. Bạn nhận email xác nhận ngay sau đó.',
    },
    applyTitle: (title: string) => `Ứng tuyển ${title}`,
  },
  form: {
    close: 'Đóng',
    intro: 'Điền thông tin và đính kèm CV. Bạn nhận email xác nhận ngay khi gửi.',
    name: 'Họ và tên',
    phone: 'Số điện thoại',
    email: 'Email',
    emailHelp: 'Chúng tôi gửi xác nhận và lịch phỏng vấn tới địa chỉ này.',
    cv: 'CV',
    cvChoose: 'Chọn file CV',
    cvHelp: 'PDF, tối đa 5 MB',
    link: 'Link portfolio hoặc LinkedIn',
    why: 'Vì sao bạn hợp với vị trí này?',
    whyHelp: 'Tối đa 500 ký tự.',
    optional: '(không bắt buộc)',
    foundVia: 'Bạn biết vị trí này qua đâu?',
    foundViaOptions: {
      'WingX website': 'Website WingX',
      LinkedIn: 'LinkedIn',
      Facebook: 'Facebook',
      'A friend': 'Bạn bè giới thiệu',
      Other: 'Khác',
    },
    consent: [
      'Tôi đồng ý để WingX Logistics lưu và dùng hồ sơ này cho việc tuyển dụng trong 12 tháng, theo',
      'Chính sách bảo mật',
      '.',
    ],
    submit: 'Gửi hồ sơ',
    sending: 'Đang gửi…',
    hasErrors: 'Vui lòng kiểm tra các ô được đánh dấu.',
    tooFast: 'Bạn gửi hơi nhanh. Đợi vài giây rồi gửi lại nhé.',
    errors: {
      name: 'Nhập họ và tên của bạn.',
      phone: 'Nhập số điện thoại gọi được, ví dụ 0901 234 567.',
      email: 'Nhập địa chỉ email, ví dụ ten@example.com.',
      cv: 'Đính kèm CV dạng PDF.',
      cvType: 'CV phải là file PDF.',
      cvSize: 'CV lớn hơn 5 MB. Bạn giảm dung lượng rồi thử lại nhé.',
      link: 'Nhập link đầy đủ, bắt đầu bằng https://.',
      why: 'Viết tối đa 500 ký tự.',
      found_via: 'Chọn nơi bạn biết tới vị trí này.',
      consent: 'Đánh dấu ô này để chúng tôi được lưu hồ sơ của bạn.',
    },
  },
  sent: {
    metaTitle: 'Đã gửi hồ sơ',
    title: 'Chúng tôi đã nhận hồ sơ của bạn',
    lead: ['Email xác nhận đang được gửi tới', '. Nếu không thấy, bạn kiểm tra thư mục spam nhé.'],
    noEmail:
      'Email xác nhận đang được gửi tới hộp thư của bạn. Nếu không thấy, bạn kiểm tra thư mục spam nhé.',
    idLabel: 'Mã hồ sơ',
    next: 'Chúng tôi đọc mọi hồ sơ và liên hệ sớm nhất có thể nếu bạn phù hợp.',
    others: 'Xem vị trí khác',
  },
  failed: {
    metaTitle: 'Chưa gửi được hồ sơ',
    title: 'Nếu có trục trặc',
    body: [
      'Hồ sơ của bạn chưa gửi được. Vui lòng thử lại, hoặc gửi CV qua email tới',
      'kèm tên vị trí ở tiêu đề.',
    ],
    rate: 'Bạn đã gửi nhiều hồ sơ trong thời gian ngắn. Vui lòng chờ một giờ rồi thử lại.',
    closed: 'Vị trí này đã ngừng tuyển.',
    back: 'Xem vị trí đang tuyển',
  },
};

export const careersText: Record<Locale, CareersText> = { en, vi };

/** Bản tiếng Anh, cho chỗ chưa tách theo ngôn ngữ. */
export const careers = en;

/** Dòng ở trang About khi có vị trí mở (SPEC R15 mục 8), theo ngôn ngữ của trang About. */
export const aboutHiring: Record<Locale, string> = {
  en: 'We are hiring',
  vi: 'WingX đang tuyển dụng',
};
