// Chữ trang About us (AboutUs2.dc.html). Số liệu nằm trong Sanity (stat, page "about").
import type { Locale } from '../lib/i18n/locales';

export const about = {
  // Mô tả trang (meta description), Nhi duyệt 19/12/2026 (SPEC R13 mục 6).
  meta: {
    description:
      'WingX Logistics gives SMEs in Ho Chi Minh City and Dong Nai one contact for warehousing, transport and customs, with prices shown before you book.',
  },
  hero: {
    eyebrow: 'Our vision',
    title: 'Every SME sees the price before it ships, and knows who is handling the order.',
    lead: 'We give small and mid-sized businesses in Vietnam one contact for warehousing and transport: clear prices, real capacity and a person who answers.',
  },
  model: {
    eyebrow: 'How WingX works',
    // SPEC R18 mục 22: đối tác chiến lược.
    title: 'Strategic partners, one service run end to end.',
    lead: 'WingX works with partner warehouse operators and carriers we trust as strategic partners. Together we run storage, transport and delivery as one service, and one coordinator handles your order from start to finish.',
    steps: (count: number) => [
      { icon: 'instant-quote', title: 'You', text: 'Tell us what to store and deliver.' },
      {
        icon: 'coordinator',
        title: 'Your WingX coordinator',
        text: 'One person plans storage and trucks.',
      },
      {
        icon: 'warehouse',
        title: 'Partner warehouses',
        text:
          count > 0
            ? `${count} ${count === 1 ? 'site' : 'sites'} we picked and work in every day.`
            : 'Sites we picked and work in every day.',
      },
      { icon: 'trucking', title: 'Partner trucks', text: 'Containers, full and shared loads.' },
    ],
  },
  values: {
    title: 'We commit to what we do best.',
    items: [
      {
        icon: 'instant-quote',
        title: 'Fair',
        text: 'The price matches the service. You see every cost before you sign.',
      },
      {
        icon: 'coordinator',
        title: 'Accountable',
        text: 'A named person owns your order. If something goes wrong, we tell you first.',
      },
      {
        icon: '2h-reply',
        title: 'Caring',
        text: 'Fifty m² or five thousand, the same team and the same reply time.',
      },
      {
        icon: 'location',
        title: 'Transparent',
        text: 'Real photos, real free space and a clear scope for every service.',
      },
    ],
  },
  band: {
    // Chưa có tên, ảnh người thật thì không hứa gặp mặt (SPEC R8 Đợt 4, mục 8).
    title: 'Talk to us directly.',
    lead: 'Tell us what you store and where it goes. A coordinator replies as soon as possible.',
    cta: 'Get a quote',
  },
  page: { title: 'About us' },
};

export type AboutText = typeof about;

const vi: AboutText = {
  meta: {
    description:
      'WingX Logistics là đầu mối duy nhất về kho bãi, vận tải và hải quan cho doanh nghiệp vừa và nhỏ tại TP.HCM và Đồng Nai, có giá trước khi đặt.',
  },
  hero: {
    eyebrow: 'Tầm nhìn',
    title:
      'Doanh nghiệp nhỏ nào cũng biết giá trước khi gửi hàng, và biết ai đang lo đơn của mình.',
    lead: 'WingX là đầu mối duy nhất về kho bãi và vận tải cho doanh nghiệp vừa và nhỏ tại Việt Nam: giá rõ ràng, năng lực thật và có người trả lời.',
  },
  model: {
    eyebrow: 'WingX làm việc thế nào',
    title: 'Đối tác chiến lược, vận hành trọn gói cho bạn.',
    lead: 'WingX hợp tác chiến lược với các chủ kho đối tác và nhà xe đáng tin cậy để vận hành trọn gói lưu kho, vận tải và giao hàng cho bạn. Một điều phối viên lo đơn hàng của bạn từ đầu tới cuối.',
    steps: (count: number) => [
      { icon: 'instant-quote', title: 'Bạn', text: 'Cho WingX biết bạn cần lưu gì, giao gì.' },
      {
        icon: 'coordinator',
        title: 'Điều phối viên WingX',
        text: 'Một người lên kế hoạch cả kho lẫn xe.',
      },
      {
        icon: 'warehouse',
        title: 'Kho của chủ kho đối tác',
        text:
          count > 0
            ? `${count} kho WingX đã chọn và làm việc hằng ngày.`
            : 'Những kho WingX đã chọn và làm việc hằng ngày.',
      },
      {
        icon: 'trucking',
        title: 'Nhà xe đối tác',
        text: 'Xe container, thuê nguyên xe và ghép xe.',
      },
    ],
  },
  values: {
    title: 'Chúng tôi cam kết những gì chúng tôi làm tốt nhất.',
    items: [
      {
        icon: 'instant-quote',
        title: 'Công bằng',
        text: 'Giá đúng với dịch vụ. Bạn thấy mọi khoản phí trước khi ký.',
      },
      {
        icon: 'coordinator',
        title: 'Trách nhiệm',
        text: 'Một người cụ thể lo đơn hàng của bạn. Có sự cố, WingX báo bạn trước.',
      },
      {
        icon: '2h-reply',
        title: 'Tận tâm',
        text: '50 m² hay 5.000 m², vẫn cùng một đội và được trả lời nhanh như nhau.',
      },
      {
        icon: 'location',
        title: 'Minh bạch',
        text: 'Ảnh thật, diện tích trống thật và phạm vi rõ ràng cho từng dịch vụ.',
      },
    ],
  },
  band: {
    title: 'Trao đổi trực tiếp với WingX.',
    lead: 'Cho WingX biết bạn cần lưu hàng gì và giao đi đâu. Điều phối viên sẽ trả lời sớm nhất có thể.',
    cta: 'Nhận báo giá',
  },
  page: { title: 'Giới thiệu' },
};

export const aboutText: Record<Locale, AboutText> = { en: about, vi };
