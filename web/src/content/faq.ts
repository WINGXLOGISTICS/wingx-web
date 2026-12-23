// Hỏi đáp trên trang Kho bãi, Vận tải, Trọn gói (SPEC R20 mục 2). Chỉ trả lời điều đã có trên web,
// trong SPEC hoặc Sanity; số liệu truyền từ Sanity, không viết cứng. Thiếu số thì bỏ câu đó.
import { formatNumber } from '../lib/i18n/format';
import type { Locale } from '../lib/i18n/locales';

export interface FaqItem {
  q: string;
  a: string;
}

/** Số liệu cho hỏi đáp trang Kho, dựng ở lib/faq-data.ts. */
export interface WarehouseFaqData {
  /** Tên các kho, theo thứ tự trên trang. */
  names: string[];
  /** Giá thấp nhất trong bảng giá, VND/m²/tháng chưa VAT. */
  priceFrom: number | null;
  /** Thời gian thuê tối thiểu chung, tháng. */
  leaseMonths: number | null;
  /** Kho hóa chất: tên và thời gian thuê tối thiểu riêng (nếu dài hơn mức chung). */
  chemical: { name: string; leaseMonths: number | null } | null;
  /** Kho nào gần nhất với cảng, sân bay nào, gộp theo kho. */
  nearest: { warehouse: string; hubs: { name: string; km: string }[] }[];
}

/** Một dịch vụ vận tải đang chạy: chữ nguyên từ Sanity. */
export interface TransportFaqData {
  /** Ví dụ "Hàng nguyên container: TP.HCM, Hà Nội và Hải Phòng, cả hai chiều". */
  routes: string[];
  /** Ví dụ "FCL theo container". */
  pricing: string[];
}

interface FaqText {
  eyebrow: string;
  warehouse: { title: string; items: (d: WarehouseFaqData) => FaqItem[] };
  transport: { title: string; items: (d: TransportFaqData) => FaqItem[] };
  allInOne: { title: string; items: FaqItem[] };
}

/** Nối danh sách: "A, B và C" / "A, B and C". */
const join = (list: string[], and: string) =>
  list.length < 2 ? (list[0] ?? '') : `${list.slice(0, -1).join(', ')} ${and} ${list.at(-1)}`;

/** "cảng Cát Lái (khoảng 20 km)", nhiều điểm thì nối lại. */
const near = (hubs: { name: string; km: string }[], and: string) =>
  join(
    hubs.map((h) => `${h.name.replace(/ port cluster$/, ' ports')} (${h.km})`),
    and,
  );

/** Ghép các câu, bỏ câu trống. */
const say = (...parts: (string | 0 | false | null | undefined)[]) =>
  parts.filter(Boolean).join(' ');

const en: FaqText = {
  eyebrow: 'Q&A',
  warehouse: {
    title: 'Common questions about renting a warehouse',
    items: (d) => [
      {
        q: 'Where are your warehouses?',
        a: `We offer space in ${d.names.length} partner warehouses across Ho Chi Minh City (including former Binh Duong) and Dong Nai: ${join(d.names, 'and')}. Each warehouse page shows the location, photos and services.`,
      },
      {
        q: 'How much does it cost to rent warehouse space?',
        a: say(
          d.priceFrom &&
            `Rent starts at ${formatNumber(d.priceFrom, 'en')} VND/m² a month, before VAT.`,
          'The more space you take and the longer you stay, the lower the rate. Tell us what you store, how much space you need and for how long, and we will send a quote that lists every fee.',
        ),
      },
      {
        q: 'Can I rent a small space, or just for a short time?',
        a: say(
          `Yes. You can rent by the m² or by the pallet${d.leaseMonths ? `, from ${months(d.leaseMonths, 'en')}` : ''}, and we size the space to your needs.`,
          d.chemical?.leaseMonths &&
            `The ${d.chemical.name} chemical warehouse has a ${d.chemical.leaseMonths}-month minimum.`,
        ),
      },
      {
        q: 'What can I store?',
        a: say(
          'Dry goods at normal temperature.',
          d.chemical &&
            `Dangerous and specially controlled chemicals go to the ${d.chemical.name} warehouse. Send us the safety data sheet (MSDS) for each product, and we review it before quoting.`,
          'Not sure which warehouse fits? Tell us about your cargo and we will suggest one.',
        ),
      },
      {
        q: 'What about fire safety and security?',
        a: say(
          'Every warehouse has a fire suppression system, plus CCTV and guards 24/7.',
          d.chemical &&
            `The ${d.chemical.name} chemical warehouse has its own water and foam system.`,
        ),
      },
      ...(d.nearest.length
        ? [
            {
              q: 'Which warehouse is closest to the port or airport?',
              a: `${d.nearest.map((n) => `${n.warehouse} is closest to ${near(n.hubs, 'and')}`).join('; ')}. These are estimated road distances. You will find all of them on each warehouse page.`,
            },
          ]
        : []),
    ],
  },
  transport: {
    title: 'Common questions about transport',
    items: (d) => [
      ...(d.routes.length
        ? [
            {
              q: 'Which routes do you run?',
              a: `${d.routes.join('. ')}. Going somewhere else? Send us your pickup and drop-off points and we will check.`,
            },
          ]
        : []),
      {
        q: 'FCL, LCL, FTL or LTL: which one do I need?',
        a: 'If your goods fill a 20ft or 40ft container, choose FCL. If not, LCL lets you share one. For trucks, FTL gives you the whole truck, and LTL suits small, frequent loads that share a truck. With LCL and LTL you only pay for the space you use.',
      },
      {
        q: 'How is the price worked out?',
        a: say(
          d.pricing.length > 0 && `It depends on the service: ${d.pricing.join(', ')}.`,
          'Send us your route, cargo and load, and we will email a quote that lists every fee.',
        ),
      },
      {
        q: 'Do you carry chemicals, fragile goods or chilled goods?',
        a: 'Fragile, high-value and oversized goods: yes, though we may check them before quoting. Chemicals and dangerous goods: yes, with a safety data sheet (MSDS), after review. Chilled, frozen and pharma goods are outside our service.',
      },
      {
        q: 'How will I know my goods have arrived?',
        a: 'Your coordinator confirms the truck before pickup and sends you proof of delivery once the goods arrive. Any questions on the way, just ask your coordinator.',
      },
    ],
  },
  allInOne: {
    title: 'Common questions about All in one',
    items: [
      {
        q: 'What is included in All in one?',
        a: 'Storage, transport, customs clearance for imports, and container haulage from port to warehouse. It all comes under one contract and one invoice.',
      },
      {
        q: 'Do I have to take every service?',
        a: 'No. Start with storage and add transport or customs when you need them. You only pay for what you use.',
      },
      {
        q: 'Do you handle customs clearance?',
        a: 'Yes, for imports. Our team handles your import declarations, and the cost goes on the same invoice as your storage and transport.',
      },
      {
        q: 'Can you bring my container from the port to the warehouse?',
        a: 'Yes. We collect it at the port, such as Cat Lai, Cai Mep – Thi Vai or Hiep Phuoc, and bring it straight to the warehouse for unloading.',
      },
      {
        q: 'Who do I talk to when I have a question?',
        a: 'One named coordinator, from start to finish. You ask the same person about storage, transport and customs.',
      },
      {
        q: 'We are a small business. Is this for us?',
        a: 'Yes, we work with small and medium businesses. You can rent by the m² or by the pallet, from 1 month. If your goods do not fill a container or a truck, you can share one.',
      },
    ],
  },
};

const vi: FaqText = {
  eyebrow: 'Hỏi đáp',
  warehouse: {
    title: 'Câu hỏi thường gặp khi thuê kho',
    items: (d) => [
      {
        q: 'WingX có kho ở những khu vực nào?',
        a: `WingX cho thuê ${d.names.length} kho của các chủ kho đối tác tại TP.HCM (gồm cả Bình Dương cũ) và Đồng Nai: ${join(d.names, 'và')}. Trang của từng kho có vị trí, ảnh chụp và dịch vụ tại kho.`,
      },
      {
        q: 'Giá thuê kho là bao nhiêu?',
        a: say(
          d.priceFrom &&
            `Giá từ ${formatNumber(d.priceFrom, 'vi')} đồng/m²/tháng, chưa gồm thuế giá trị gia tăng.`,
          'Thuê diện tích càng lớn, thời gian càng dài thì đơn giá càng thấp. Bạn cho biết loại hàng, diện tích và thời gian cần thuê, WingX sẽ gửi báo giá ghi rõ từng khoản phí.',
        ),
      },
      {
        q: 'Cần ít diện tích hoặc thuê ngắn hạn có được không?',
        a: say(
          `Được. Bạn có thể thuê theo m² hoặc theo pallet${d.leaseMonths ? `, từ ${months(d.leaseMonths, 'vi')}` : ''}, diện tích chia theo nhu cầu.`,
          d.chemical?.leaseMonths &&
            `Riêng kho hóa chất ${d.chemical.name} thuê tối thiểu ${months(d.chemical.leaseMonths, 'vi')}.`,
        ),
      },
      {
        q: 'Kho nhận những loại hàng nào?',
        a: say(
          'Các kho nhận hàng khô, bảo quản ở nhiệt độ thường.',
          d.chemical &&
            `Hóa chất nguy hiểm và hóa chất cần kiểm soát đặc biệt được lưu tại kho ${d.chemical.name}. Với nhóm hàng này, bạn gửi phiếu an toàn hóa chất của từng sản phẩm để WingX xem xét trước khi báo giá.`,
          'Chưa biết kho nào phù hợp, bạn cứ mô tả hàng, WingX sẽ gợi ý.',
        ),
      },
      {
        q: 'Kho có hệ thống chữa cháy và bảo vệ không?',
        a: say(
          'Có. Kho nào cũng có hệ thống chữa cháy, camera giám sát và bảo vệ 24/7.',
          d.chemical &&
            `Kho hóa chất ${d.chemical.name} dùng hệ thống chữa cháy bằng nước và bọt foam chuyên dụng.`,
        ),
      },
      ...(d.nearest.length
        ? [
            {
              q: 'Kho nào gần cảng, gần sân bay nhất?',
              a: `${d.nearest.map((n) => `${n.warehouse} gần ${near(n.hubs, 'và')}`).join('; ')}. Đây là khoảng cách đường bộ ước tính, có đủ trên trang của từng kho.`,
            },
          ]
        : []),
    ],
  },
  transport: {
    title: 'Câu hỏi thường gặp về vận tải',
    items: (d) => [
      ...(d.routes.length
        ? [
            {
              q: 'WingX chạy những tuyến nào?',
              a: `${d.routes.join('. ')}. Nếu cần tuyến khác, bạn gửi điểm lấy hàng và điểm giao để WingX kiểm tra.`,
            },
          ]
        : []),
      {
        q: 'Nên chọn FCL, LCL, FTL hay LTL?',
        a: 'Hàng đủ đầy một container 20 feet hoặc 40 feet thì chọn FCL, chưa đủ thì chọn LCL để ghép chung container. Nếu đi bằng xe tải, chọn FTL khi cần nguyên một xe, chọn LTL khi lô hàng nhỏ và đi thường xuyên. Với LCL và LTL, bạn chỉ trả tiền cho phần chỗ mình dùng.',
      },
      {
        q: 'Giá vận chuyển được tính thế nào?',
        a: say(
          d.pricing.length > 0 && `Mỗi dịch vụ có cách tính riêng: ${d.pricing.join(', ')}.`,
          'Bạn gửi tuyến đường, loại hàng và khối lượng, WingX sẽ báo giá qua email, ghi rõ từng khoản phí.',
        ),
      },
      {
        q: 'WingX có chở hóa chất, hàng dễ vỡ hoặc hàng lạnh không?',
        a: 'Hàng dễ vỡ, giá trị cao hoặc quá khổ: có nhận, WingX có thể kiểm tra hàng trước khi báo giá. Hóa chất và hàng nguy hiểm: có nhận sau khi xem xét, bạn gửi kèm MSDS. Hàng mát, hàng đông lạnh và dược phẩm nằm ngoài phạm vi dịch vụ.',
      },
      {
        q: 'Làm sao biết hàng đã giao tới nơi?',
        a: 'Điều phối viên xác nhận xe trước khi lấy hàng và gửi bạn biên bản giao hàng khi giao xong. Trong lúc hàng đang đi, bạn cần biết gì cứ hỏi điều phối viên.',
      },
    ],
  },
  allInOne: {
    title: 'Câu hỏi thường gặp về dịch vụ trọn gói',
    items: [
      {
        q: 'Dịch vụ trọn gói gồm những gì?',
        a: 'Lưu kho, vận tải, thủ tục hải quan cho hàng nhập khẩu và kéo container từ cảng về kho. Tất cả nằm trong một hợp đồng và một hóa đơn.',
      },
      {
        q: 'Có phải dùng hết các dịch vụ không?',
        a: 'Không. Bạn có thể bắt đầu với lưu kho, khi nào cần thì thêm vận tải hoặc hải quan. Bạn chỉ trả tiền cho phần mình dùng.',
      },
      {
        q: 'WingX có làm thủ tục hải quan không?',
        a: 'Có, với hàng nhập khẩu. Đội WingX lo tờ khai, chi phí tính chung một hóa đơn với lưu kho và vận tải.',
      },
      {
        q: 'WingX có kéo container từ cảng về kho không?',
        a: 'Có. WingX nhận container tại cảng, ví dụ Cát Lái, Cái Mép – Thị Vải hoặc Hiệp Phước, rồi kéo thẳng về kho để dỡ hàng.',
      },
      {
        q: 'Khi cần hỏi, tôi liên hệ với ai?',
        a: 'Bạn có một điều phối viên riêng, lo từ đầu tới cuối. Chuyện kho, vận tải hay hải quan đều hỏi cùng một người.',
      },
      {
        q: 'Doanh nghiệp nhỏ, hàng chưa nhiều có dùng được không?',
        a: 'Được. WingX phục vụ doanh nghiệp vừa và nhỏ. Bạn thuê kho theo m² hoặc theo pallet, từ 1 tháng; hàng chưa đủ một container hay một xe thì đi ghép.',
      },
    ],
  },
};

function months(n: number, l: Locale) {
  return l === 'vi' ? `${n} tháng` : `${n} month${n === 1 ? '' : 's'}`;
}

export const faqText: Record<Locale, FaqText> = { en, vi };
