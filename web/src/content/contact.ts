// Chữ trang Liên hệ (SPEC R18 mục 3, mẫu A Nhi chọn 20/12/2026). Email, hotline, mạng xã hội, địa chỉ
// văn phòng lấy từ Sanity "Thông tin chung" như chân trang; tên chủ đề lấy từ packages/contact.
import type { ContactField } from '@wingx/contact';

const en = {
  meta: {
    title: 'Contact',
    description:
      'Email, hotline, Zalo and office address of WingX Logistics, or send us a message. We get back to you as soon as possible.',
    sentTitle: 'Message sent',
    errorTitle: 'Message not sent',
  },
  title: 'Contact WingX Logistics',
  lead: 'Need a warehouse, transport or an all-in-one solution? Message WingX and our team will get back to you as soon as possible.',
  info: {
    label: 'How to reach WingX',
    email: 'Email',
    hotline: 'Hotline · Zalo',
    call: 'Call hotline',
    zalo: 'Chat on Zalo',
    office: 'Office',
    follow: 'Follow WingX',
  },
  map: {
    label: 'Map to the WingX office',
    open: 'Open Google Maps',
    frame: 'Google Maps: WingX Logistics office',
    directions: 'Directions in Google Maps',
  },
  form: {
    title: 'Need help?',
    lead: 'Leave a few details and WingX will get back to you as soon as possible.',
    name: 'Full name',
    company: 'Company',
    email: 'Email',
    phone: 'Phone',
    optional: '(optional)',
    topic: 'Topic',
    message: 'Message',
    messagePlaceholder: 'Tell us what you need, for example the goods, the volume and the area.',
    send: 'Send message',
    sending: 'Sending…',
    privacy: 'How we handle your data',
    hasErrors: 'Check the highlighted fields.',
    tooFast: 'That was quick. Wait a few seconds, then send again.',
    rate: 'Too many messages from this connection. Try again in an hour, or email info@wingx-logistics.vn.',
    captcha:
      'We could not confirm the security check. Reload the page and send again, or email info@wingx-logistics.vn.',
    server: 'We could not send your message. Try again, or email info@wingx-logistics.vn.',
  },
  errors: {
    name: 'Enter your name.',
    company: 'Company name is too long.',
    email: 'Enter a valid email, for example name@company.com.',
    phone: 'Enter a valid phone number, for example 0901 234 567.',
    topic: 'Choose a topic.',
    message: 'Write your message (up to 2,000 characters).',
  } satisfies Record<ContactField, string>,
  sent: {
    title: (name: string) => (name ? `Thanks, ${name}.` : 'Thanks for your message.'),
    lead: 'WingX will get back to you as soon as possible.',
    ref: 'MESSAGE ID',
    again: 'Send another message',
  },
  errorPage: {
    title: 'Your message did not go through',
    lead: 'Go back and send again, or email info@wingx-logistics.vn.',
    back: 'Back to Contact',
  },
};

export type ContactText = typeof en;

// Bản tiếng Việt (SPEC R14 mục 8): viết cho người Việt đọc, không dịch từng câu.
const vi: ContactText = {
  meta: {
    title: 'Liên hệ',
    description:
      'Email, hotline, Zalo và địa chỉ văn phòng WingX Logistics, hoặc gửi tin nhắn cho WingX. Chúng tôi sẽ liên hệ lại sớm nhất có thể.',
    sentTitle: 'Đã gửi tin nhắn',
    errorTitle: 'Chưa gửi được tin nhắn',
  },
  title: 'Liên hệ WingX Logistics',
  lead: 'Cần kho, vận tải hay một giải pháp trọn gói? Nhắn cho WingX, đội ngũ sẽ phản hồi sớm nhất có thể.',
  info: {
    label: 'Kênh liên hệ WingX',
    email: 'Email',
    hotline: 'Hotline · Zalo',
    call: 'Gọi hotline',
    zalo: 'Nhắn Zalo',
    office: 'Văn phòng',
    follow: 'Theo dõi WingX',
  },
  map: {
    label: 'Bản đồ tới văn phòng WingX',
    open: 'Mở Google Maps',
    frame: 'Google Maps: văn phòng WingX Logistics',
    directions: 'Chỉ đường trên Google Maps',
  },
  form: {
    title: 'Cần hỗ trợ?',
    lead: 'Điền vài thông tin, WingX sẽ liên hệ lại sớm nhất có thể.',
    name: 'Họ tên',
    company: 'Công ty',
    email: 'Email',
    phone: 'Số điện thoại',
    optional: '(không bắt buộc)',
    topic: 'Chủ đề',
    message: 'Nội dung',
    messagePlaceholder: 'Bạn cần gì? Ví dụ loại hàng, số lượng, khu vực.',
    send: 'Gửi tin nhắn',
    sending: 'Đang gửi…',
    privacy: 'WingX xử lý dữ liệu của bạn thế nào',
    hasErrors: 'Bạn kiểm tra lại các ô được đánh dấu.',
    tooFast: 'Bạn gửi hơi nhanh. Đợi vài giây rồi gửi lại nhé.',
    rate: 'Có quá nhiều tin nhắn từ kết nối này. Bạn thử lại sau một giờ, hoặc gửi email tới info@wingx-logistics.vn.',
    captcha:
      'Bước kiểm tra bảo mật chưa hoàn tất. Bạn tải lại trang rồi gửi lại, hoặc gửi email tới info@wingx-logistics.vn.',
    server:
      'WingX chưa nhận được tin nhắn của bạn. Bạn thử lại, hoặc gửi email tới info@wingx-logistics.vn.',
  },
  errors: {
    name: 'Bạn nhập họ tên.',
    company: 'Tên công ty quá dài.',
    email: 'Bạn nhập email hợp lệ, ví dụ ten@congty.vn.',
    phone: 'Bạn nhập số điện thoại hợp lệ, ví dụ 0901 234 567.',
    topic: 'Bạn chọn một chủ đề.',
    message: 'Bạn nhập nội dung (tối đa 2.000 ký tự).',
  },
  sent: {
    title: (name: string) => (name ? `Cảm ơn ${name}.` : 'Cảm ơn bạn đã nhắn cho WingX.'),
    lead: 'WingX sẽ liên hệ lại sớm nhất có thể.',
    ref: 'MÃ TIN NHẮN',
    again: 'Gửi tin nhắn khác',
  },
  errorPage: {
    title: 'Tin nhắn chưa gửi được',
    lead: 'Bạn quay lại gửi lần nữa, hoặc gửi email tới info@wingx-logistics.vn.',
    back: 'Quay lại trang Liên hệ',
  },
};

export const contactText = { en, vi };
