// Chữ trang Báo giá (Quote.dc.html, TransportForm.dc.html). Lựa chọn của form nằm trong packages/quote/options.json.
import { OPTION_VI, type QuoteField } from '@wingx/quote';
import type { Locale } from '../lib/i18n/locales';

/** Một dòng trong thẻ chọn dịch vụ; abbr hiện trong <abbr> có tên tiếng Anh từ bảng thuật ngữ. */
export type PickPoint = { abbr?: string; text: string };
const points = (...xs: PickPoint[]): readonly PickPoint[] => xs;

export const quote = {
  eyebrow: 'Get a quote',
  /** Nút đóng popup báo giá (SPEC R18 mục 8). */
  close: 'Close',
  title: 'Tell us what you need. We reply by email.',
  pick: {
    title: 'What do you need?',
    lead: "Need space, transport, or both? We take care of it all, with one team, one contact and one invoice. Just pick what fits and we'll handle the rest.",
    options: [
      {
        value: 'warehouse',
        name: 'Warehouse only',
        points: points({ text: 'Rent by m²' }, { text: 'Rent by pallet' }),
        icon: 'warehouse',
      },
      {
        value: 'transport',
        name: 'Transport only',
        points: points(
          { abbr: 'FCL', text: 'Full container load' },
          { abbr: 'LCL', text: 'Less than container load' },
          { abbr: 'FTL', text: 'Full truckload' },
          { abbr: 'LTL', text: 'Less than truckload' },
        ),
        icon: 'trucking',
      },
      {
        value: 'all-in-one',
        name: 'All in one',
        points: points(
          { text: 'Warehouse + transport' },
          { text: 'Customs clearance' },
          { text: 'Container haulage from port to warehouse' },
          { text: 'One contract, one invoice' },
        ),
        icon: 'one-invoice',
      },
    ],
    chosen: 'Service:',
    change: 'Change service',
    /** Chỉ hiện khi vào từ gói "Warehouse + transport" (SPEC R18 mục 11), không nằm trong 3 lựa chọn. */
    extra: {
      value: 'warehouse-transport',
      name: 'Warehouse + transport',
      desc: 'Your storage and your trucks, planned together on one invoice.',
      icon: 'route',
    },
  },
  cargo: {
    title: 'Cargo',
    leadBoth:
      'One answer for both warehouse and transport. Pick the type that makes up most of your goods. Mixed goods? Pick more than one. We handle dry cargo at normal temperature only.',
    leadTransport:
      'Pick the type that makes up most of your load. Mixed load? Pick more than one. Then tick anything that needs extra care. We carry dry cargo at normal temperature only.',
    special: 'Anything special?',
    specialNote:
      'Special cargo: our team may check the goods before quoting, so your quote can take longer.',
    otherPlaceholder: 'Describe the cargo',
  },
  warehouse: {
    titleOnly: 'Space and cargo',
    titleBoth: 'Warehouse space',
    lead: 'Fill what you know. Rough numbers are fine.',
    units: { m2: 'm²', pallet: 'Pallet' },
    qtyLabel: { m2: 'Area (m²)', pallet: 'Number of pallets' },
    anyWarehouse: 'Not sure yet, advise me',
    notesPlaceholder: 'Racking, labelling, packing, delivery window',
  },
  transport: {
    title: 'Transport service',
    lead: 'Pick one or more. Our transport team prices each route by hand and emails you as soon as possible.',
    services: {
      FCL: 'Full container. A whole 20ft or 40ft container between Ho Chi Minh City, Hanoi and Hai Phong.',
      LCL: 'Less than container. Share a container and pay by m³.',
      FTL: 'A whole truck from Ho Chi Minh City, up to 200 km.',
      LTL: 'Shared truck by kg or m³. Ho Chi Minh City and Can Tho.',
      'Last mile': 'Door delivery to your customers.',
      Express: 'Fast parcel delivery nationwide.',
    } as Record<string, string>,
    soon: 'COMING SOON',
    icons: {
      FCL: 'container',
      LCL: 'container',
      FTL: 'trucking',
      LTL: 'pallet',
      'Last mile': 'last-mile',
      Express: 'route',
    } as Record<string, string>,
  },
  route: {
    title: 'Route and load',
    lead: 'Fill what you know. Rough numbers are fine.',
    FCL: 'FULL CONTAINER (FCL)',
    LCL: 'LESS THAN CONTAINER (LCL)',
    FTL: 'FULL TRUCKLOAD, FROM HO CHI MINH CITY',
    LTL: 'SHARED TRUCKLOAD',
  },
  /** Chỉ trọn gói (SPEC R18 mục 9b, Nhi thêm 20/12/2026). */
  aio: {
    title: 'Customs and port haulage',
    lead: 'Tick what you also need. We include it in the same quote.',
    customs: 'Need customs clearance',
    haulage: 'Need container haulage from port to warehouse',
    port: 'Port',
    portAny: 'Not sure yet',
  },
  need: {
    title: 'Shipment details',
    lead: 'Tell us what to deliver and how often.',
    label: 'Describe your shipment',
    placeholder:
      'e.g. Electronics, about 20 tonnes a week from Ho Chi Minh City to Hanoi, starting in January',
  },
  contact: {
    title: 'Contact',
    lead: 'Used only to send your quote and follow up.',
    consent:
      'I agree that WingX Logistics stores this information to send me a quote and contact me about it.',
    privacy: 'Read how we handle your data (opens in a new tab)',
  },
  submit: {
    warehouse: 'Send request',
    transport: 'Send transport request',
    both: 'Send warehouse and transport request',
    sending: 'Sending…',
    pickFirst: 'Pick one service above to see the questions.',
    hasErrors: 'Some answers need a fix. They are marked in red above.',
    tooFast: 'That was quick. Wait a few seconds, then send again.',
    rate: 'Too many requests from this connection. Try again in an hour, or email info@wingx-logistics.vn.',
    server: 'We could not send your request. Try again, or email info@wingx-logistics.vn.',
    captcha:
      'We could not confirm the security check. Reload the page and send again, or email info@wingx-logistics.vn.',
  },
  sent: {
    ref: 'REFERENCE',
    title: (name: string) =>
      name ? `Thanks, ${name}. We have your request.` : 'Thanks. We have your request.',
    lead: (email: string) =>
      email
        ? `A quote will reach ${email} as soon as possible.`
        : 'A quote will reach you by email as soon as possible.',
    sooner: (hotline: string) => `Need it sooner? Call ${hotline}.`,
    steps: ['We check your details', 'You get the quote by email', 'Visit the warehouse or book'],
    browse: 'Browse warehouses',
    again: 'Send another request',
  },
  errorPage: {
    title: 'Some answers need a fix.',
    lead: 'Go back to the form, check the marked answers and send again. Or email info@wingx-logistics.vn.',
    back: 'Back to the form',
  },
  meta: {
    // SPEC R20 mục 1.
    title: 'Get a warehouse or transport quote',
    description:
      'Tell us what you need to store or move in Ho Chi Minh City and Dong Nai. We email you a quote for storage, transport or both, with every fee listed.',
    sentTitle: 'Request sent',
    errorTitle: 'Check your request',
  },
};

export const fieldErrors: Record<QuoteField, string> = {
  service: 'Pick one service.',
  wh_unit: 'Pick how you rent.',
  wh_qty: 'Give a whole number above 0.',
  wh_months: 'Give the number of months, from 1 to 120.',
  wh_cargo: 'Pick a cargo type.',
  wh_services: 'Pick the services you need.',
  wh_movein: 'Pick a date.',
  wh_warehouse: 'Pick a warehouse from the list.',
  wh_notes: 'Keep it under 1,500 characters.',
  tr: 'Pick at least one service.',
  fcl_route: 'From and To must be different cities.',
  fcl_size: 'Pick a container size.',
  fcl_qty: 'Give a whole number above 0, or leave it empty.',
  lcl_route: 'From and To must be different cities.',
  lcl_vol: 'Give a volume in m³.',
  lcl_qty: 'Give a whole number above 0, or leave it empty.',
  ftl_to: 'Pick a destination.',
  ftl_truck: 'Pick a truck size.',
  ftl_trips: 'Give a whole number above 0, or leave it empty.',
  ltl_route: 'Pick a route.',
  ltl_load: 'Give a weight or a volume.',
  tr_date: 'Pick a date.',
  tr_start: 'Pick an option.',
  tr_volume: 'Pick an option.',
  cargo: 'Pick a cargo type. If you pick Other, describe it.',
  special: 'Pick from the list.',
  need: 'Write at least 10 characters, and under 1,500.',
  aio_customs: 'Tick the box or leave it empty.',
  aio_haulage: 'Tick the box or leave it empty.',
  aio_port: 'Choose a port from the list.',
  name: 'Enter your name.',
  department: 'Pick from the list.',
  company: 'Enter your company name.',
  phone: 'Use a Vietnamese mobile number, e.g. 0901 234 567.',
  email: 'Check the email address. Your quote is sent here.',
  channel: 'Pick from the list.',
  consent: 'Tick this box to send your request.',
};

type QuoteText = typeof quote;

const vi: QuoteText = {
  eyebrow: 'Nhận báo giá',
  close: 'Đóng',
  title: 'Cho WingX biết bạn cần gì. WingX trả lời qua email.',
  pick: {
    title: 'Bạn cần dịch vụ nào?',
    lead: 'Cần kho, cần xe, hay cả hai? WingX lo trọn, với một đội, một đầu mối và một hóa đơn. Bạn chỉ cần chọn dịch vụ phù hợp, phần còn lại để WingX lo.',
    options: [
      {
        value: 'warehouse',
        name: 'Chỉ thuê kho',
        points: points({ text: 'Thuê theo m²' }, { text: 'Thuê theo pallet' }),
        icon: 'warehouse',
      },
      {
        value: 'transport',
        name: 'Chỉ vận tải',
        points: points(
          { abbr: 'FCL', text: 'Hàng nguyên container' },
          { abbr: 'LCL', text: 'Hàng lẻ ghép container' },
          { abbr: 'FTL', text: 'Thuê nguyên xe tải' },
          { abbr: 'LTL', text: 'Hàng lẻ ghép xe' },
        ),
        icon: 'trucking',
      },
      {
        value: 'all-in-one',
        name: 'Trọn gói',
        points: points(
          { text: 'Kho + vận tải' },
          { text: 'Thủ tục hải quan' },
          { text: 'Kéo container từ cảng về kho' },
          { text: 'Một hợp đồng, một hóa đơn' },
        ),
        icon: 'one-invoice',
      },
    ],
    chosen: 'Dịch vụ:',
    change: 'Đổi dịch vụ',
    extra: {
      value: 'warehouse-transport',
      name: 'Kho + vận tải',
      desc: 'Kho và xe của bạn được lên kế hoạch cùng nhau, chung một hóa đơn.',
      icon: 'route',
    },
  },
  cargo: {
    title: 'Hàng hóa',
    leadBoth:
      'Một câu trả lời cho cả kho và vận tải. Chọn loại chiếm phần lớn hàng của bạn. Hàng nhiều loại thì chọn nhiều ô. WingX chỉ nhận hàng khô ở nhiệt độ thường.',
    leadTransport:
      'Chọn loại chiếm phần lớn lô hàng. Hàng nhiều loại thì chọn nhiều ô, rồi đánh dấu hàng cần chú ý đặc biệt. WingX chỉ chở hàng khô ở nhiệt độ thường.',
    special: 'Hàng có gì đặc biệt không?',
    specialNote:
      'Hàng đặc biệt: đội WingX có thể kiểm tra hàng trước khi báo giá, nên báo giá có thể lâu hơn.',
    otherPlaceholder: 'Mô tả hàng hóa',
  },
  warehouse: {
    titleOnly: 'Diện tích và hàng hóa',
    titleBoth: 'Diện tích kho',
    lead: 'Điền những gì bạn biết. Số ước chừng cũng được.',
    units: { m2: 'm²', pallet: 'Pallet' },
    qtyLabel: { m2: 'Diện tích (m²)', pallet: 'Số pallet' },
    anyWarehouse: 'Chưa chắc, nhờ WingX tư vấn',
    notesPlaceholder: 'Kệ, dán nhãn, đóng gói, khung giờ giao hàng',
  },
  transport: {
    title: 'Dịch vụ vận tải',
    lead: 'Chọn một hoặc nhiều dịch vụ. Đội vận tải WingX tính giá từng tuyến và gửi email cho bạn sớm nhất có thể.',
    services: {
      FCL: 'Nguyên container 20 feet hoặc 40 feet giữa TP.HCM, Hà Nội và Hải Phòng.',
      LCL: 'Ghép container, trả tiền theo m³.',
      FTL: 'Thuê nguyên xe từ TP.HCM, trong bán kính 200 km.',
      LTL: 'Ghép xe, tính theo kg hoặc m³. Tuyến TP.HCM và Cần Thơ.',
      'Last mile': 'Giao hàng chặng cuối (last-mile) tới tận tay khách của bạn.',
      Express: 'Chuyển phát nhanh toàn quốc.',
    },
    soon: 'SẮP CÓ',
    icons: quote.transport.icons,
  },
  route: {
    title: 'Tuyến đường và khối lượng',
    lead: 'Điền những gì bạn biết. Số ước chừng cũng được.',
    FCL: 'HÀNG NGUYÊN CONTAINER (FCL)',
    LCL: 'HÀNG LẺ GHÉP CONTAINER (LCL)',
    FTL: 'THUÊ NGUYÊN XE, ĐI TỪ TP.HCM',
    LTL: 'HÀNG LẺ GHÉP XE',
  },
  aio: {
    title: 'Hải quan và kéo container',
    lead: 'Đánh dấu những việc bạn cần thêm. WingX báo giá chung trong một lần.',
    customs: 'Cần làm thủ tục hải quan',
    haulage: 'Cần kéo container từ cảng về kho',
    port: 'Cảng',
    portAny: 'Chưa rõ',
  },
  need: {
    title: 'Chi tiết lô hàng',
    lead: 'Cho WingX biết bạn cần chở gì và bao lâu một lần.',
    label: 'Mô tả lô hàng',
    placeholder:
      'Ví dụ: hàng điện tử, khoảng 20 tấn mỗi tuần từ TP.HCM ra Hà Nội, bắt đầu từ tháng 1',
  },
  contact: {
    title: 'Thông tin liên hệ',
    lead: 'Chỉ dùng để gửi báo giá và trao đổi tiếp với bạn.',
    consent:
      'Tôi đồng ý để WingX Logistics lưu thông tin này để gửi báo giá và liên hệ với tôi về báo giá.',
    privacy: 'Xem cách WingX xử lý dữ liệu của bạn (mở trong thẻ mới)',
  },
  submit: {
    warehouse: 'Gửi yêu cầu',
    transport: 'Gửi yêu cầu vận tải',
    both: 'Gửi yêu cầu kho và vận tải',
    sending: 'Đang gửi…',
    pickFirst: 'Chọn một dịch vụ ở trên để xem các câu hỏi.',
    hasErrors: 'Một vài câu trả lời cần sửa, đã đánh dấu màu đỏ ở trên.',
    tooFast: 'Bạn gửi hơi nhanh. Đợi vài giây rồi gửi lại nhé.',
    rate: 'Có quá nhiều yêu cầu từ kết nối này. Bạn thử lại sau một giờ, hoặc gửi email tới info@wingx-logistics.vn.',
    server:
      'WingX chưa nhận được yêu cầu của bạn. Bạn thử lại, hoặc gửi email tới info@wingx-logistics.vn.',
    captcha:
      'Bước kiểm tra bảo mật chưa hoàn tất. Bạn tải lại trang rồi gửi lại, hoặc gửi email tới info@wingx-logistics.vn.',
  },
  sent: {
    ref: 'MÃ YÊU CẦU',
    title: (name: string) =>
      name
        ? `Cảm ơn ${name}. WingX đã nhận yêu cầu của bạn.`
        : 'Cảm ơn bạn. WingX đã nhận yêu cầu.',
    lead: (email: string) =>
      email
        ? `Báo giá sẽ được gửi tới ${email} sớm nhất có thể.`
        : 'Báo giá sẽ được gửi qua email sớm nhất có thể.',
    sooner: (hotline: string) => `Cần gấp? Gọi ${hotline}.`,
    steps: ['WingX kiểm tra thông tin', 'Bạn nhận báo giá qua email', 'Xem kho hoặc đặt chỗ'],
    browse: 'Xem các kho',
    again: 'Gửi yêu cầu khác',
  },
  errorPage: {
    title: 'Một vài câu trả lời cần sửa.',
    lead: 'Quay lại form, kiểm tra các ô được đánh dấu rồi gửi lại. Hoặc gửi email tới info@wingx-logistics.vn.',
    back: 'Quay lại form',
  },
  meta: {
    title: 'Nhận báo giá',
    description:
      'Cho WingX Logistics biết bạn cần lưu kho hay vận chuyển gì. WingX trả lời qua email, ghi rõ từng khoản phí.',
    sentTitle: 'Đã gửi yêu cầu',
    errorTitle: 'Kiểm tra lại câu trả lời',
  },
};

const viFieldErrors: Record<QuoteField, string> = {
  service: 'Chọn một dịch vụ.',
  wh_unit: 'Chọn cách thuê.',
  wh_qty: 'Nhập số nguyên lớn hơn 0.',
  wh_months: 'Nhập số tháng, từ 1 đến 120.',
  wh_cargo: 'Chọn loại hàng.',
  wh_services: 'Chọn dịch vụ bạn cần.',
  wh_movein: 'Chọn ngày.',
  wh_warehouse: 'Chọn một kho trong danh sách.',
  wh_notes: 'Viết dưới 1.500 ký tự.',
  tr: 'Chọn ít nhất một dịch vụ.',
  fcl_route: 'Điểm đi và điểm đến phải là hai thành phố khác nhau.',
  fcl_size: 'Chọn loại container.',
  fcl_qty: 'Nhập số nguyên lớn hơn 0, hoặc để trống.',
  lcl_route: 'Điểm đi và điểm đến phải là hai thành phố khác nhau.',
  lcl_vol: 'Nhập thể tích theo m³.',
  lcl_qty: 'Nhập số nguyên lớn hơn 0, hoặc để trống.',
  ftl_to: 'Chọn điểm đến.',
  ftl_truck: 'Chọn loại xe.',
  ftl_trips: 'Nhập số nguyên lớn hơn 0, hoặc để trống.',
  ltl_route: 'Chọn tuyến.',
  ltl_load: 'Nhập khối lượng hoặc thể tích.',
  tr_date: 'Chọn ngày.',
  tr_start: 'Chọn một mục.',
  tr_volume: 'Chọn một mục.',
  cargo: 'Chọn loại hàng. Nếu chọn Khác, hãy mô tả hàng.',
  special: 'Chọn trong danh sách.',
  need: 'Viết ít nhất 10 ký tự và dưới 1.500 ký tự.',
  aio_customs: 'Đánh dấu ô hoặc để trống.',
  aio_haulage: 'Đánh dấu ô hoặc để trống.',
  aio_port: 'Chọn một cảng trong danh sách.',
  name: 'Nhập họ tên.',
  department: 'Chọn trong danh sách.',
  company: 'Nhập tên công ty.',
  phone: 'Nhập số di động Việt Nam, ví dụ 0901 234 567.',
  email: 'Kiểm tra lại địa chỉ email. Báo giá sẽ gửi về đây.',
  channel: 'Chọn trong danh sách.',
  consent: 'Đánh dấu ô này để gửi yêu cầu.',
};

/**
 * Chữ tiếng Việt cho nhãn ô, gợi ý nhập và lựa chọn của form (SPEC R14 mục 6).
 * Giá trị gửi lên vẫn là chữ tiếng Anh trong packages/quote/options.json, để PHP kiểm tra
 * và sheet Leads giữ một kiểu chữ; chỉ chữ hiển thị đổi theo ngôn ngữ.
 */
export const VI_UI: Readonly<Record<string, string>> = {
  // Nhãn ô
  'Rent by': 'Thuê theo',
  'Duration (months)': 'Thời gian thuê (tháng)',
  'Cargo type': 'Loại hàng',
  'Services needed': 'Dịch vụ cần',
  'Expected move-in date': 'Ngày dự kiến nhập kho',
  'Preferred warehouse': 'Kho mong muốn',
  'Special requirements': 'Yêu cầu đặc biệt',
  From: 'Điểm đi',
  To: 'Điểm đến',
  'Container size': 'Loại container',
  'Containers per month': 'Số container mỗi tháng',
  'Volume per shipment (m³)': 'Thể tích mỗi lô (m³)',
  'Shipments per month': 'Số lô mỗi tháng',
  Destination: 'Điểm đến',
  'Truck size': 'Loại xe',
  'Trips per month': 'Số chuyến mỗi tháng',
  Route: 'Tuyến',
  'Weight (kg) or volume (m³) per shipment': 'Khối lượng (kg) hoặc thể tích (m³) mỗi lô',
  'First pickup date': 'Ngày lấy hàng đầu tiên',
  'When do you need to start?': 'Khi nào bạn cần bắt đầu?',
  'Total volume per month': 'Tổng khối lượng mỗi tháng',
  'Full name': 'Họ tên',
  Department: 'Bộ phận',
  Company: 'Công ty',
  Phone: 'Điện thoại',
  'Work email': 'Email công việc',
  'Best way to reach you': 'Cách liên hệ thuận tiện nhất',
  'How did you find WingX?': 'Bạn biết WingX qua đâu?',
  Choose: 'Chọn',
  '(optional)': '(không bắt buộc)',
  // Gợi ý nhập
  'e.g. 200': 'ví dụ 200',
  'e.g. 6': 'ví dụ 6',
  'e.g. 4': 'ví dụ 4',
  'e.g. 6 m³': 'ví dụ 6 m³',
  'e.g. 2': 'ví dụ 2',
  'e.g. 10': 'ví dụ 10',
  'e.g. 800 kg or 3 m³': 'ví dụ 800 kg hoặc 3 m³',
  'Nguyen Van A': 'Nguyễn Văn A',
  'Company name': 'Tên công ty',
  '0901 234 567': '0901 234 567',
  'name@company.com': 'ten@congty.vn',
  // Lựa chọn của form: packages/quote/src/options-vi.ts, dùng chung với email báo giá.
  ...OPTION_VI,
};

export const quoteText: Record<
  Locale,
  { quote: QuoteText; fieldErrors: Record<QuoteField, string> }
> = {
  en: { quote, fieldErrors },
  vi: { quote: vi, fieldErrors: viFieldErrors },
};

/** Chữ hiển thị của một nhãn hoặc lựa chọn theo ngôn ngữ; thiếu bản dịch thì giữ chữ gốc. */
export const uiText = (l: Locale, s: string) => (l === 'vi' ? (VI_UI[s] ?? s) : s);
