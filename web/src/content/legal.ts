// Chữ hai trang Điều khoản sử dụng, Phản ánh và khiếu nại (SPEC R21). Nhi duyệt nội dung và số ngày
// 23/12/2026: đổi chữ hay số phải có Nhi duyệt lại. Để trong code vì ít đổi.
// [[trang|chữ]] là link (lib/legal.ts). Dữ liệu công ty lấy từ Sanity qua CompanyFacts.
import { topicLabel } from '@wingx/contact';
import type { CompanyFacts } from '../lib/legal';
import type { Locale } from '../lib/i18n/locales';
import { contactText } from './contact';

/**
 * Ngày đăng, dạng 2026-12-31, hiện ở đầu trang Điều khoản và ghi vào sitemap. null: chưa phát hành,
 * web thật chưa có hai trang và chưa có link ở chân trang. Điền trong bản phát hành, đổi mỗi lần sửa chữ.
 */
export const LEGAL_UPDATED: string | null = '2026-12-24';

/** Neo của phần Thông tin công ty ở cuối trang Điều khoản (chân trang trỏ tới). */
export const COMPANY_ANCHOR = 'company';
/** Neo của mục giấy phép trên trang Vận tải. */
export const LICENCES_ANCHOR = 'licences';

export type LegalPageKey = 'terms' | 'complaints';

export type Block =
  | string
  | { h3: string }
  | { list: string[] }
  | { steps: { title: string; text: string }[] }
  | { table: { head: string[]; rows: string[][] } }
  | { facts: [string, string][] };

export interface LegalSection {
  heading: string;
  id?: string;
  blocks: Block[];
}

interface LegalDoc {
  title: string;
  description: string;
  lead?: string;
  sections: (c: CompanyFacts) => LegalSection[];
}

interface LegalText extends Record<LegalPageKey, LegalDoc> {
  /** Dòng ở đầu trang khi chưa có ngày đăng (chỉ staging và máy). */
  draft: string;
}

/** Người đại diện đồng ý để tên trên web (Nhi, 23/12/2026). Không ghi thêm thông tin cá nhân nào khác. */
const REPRESENTATIVE = { vi: 'Trần Đức Thương', en: 'Tran Duc Thuong' };

/** Bỏ dòng thiếu dữ liệu, không để chữ giữ chỗ. */
const facts = (rows: [string, string | null][]): Block => ({
  facts: rows.filter((r): r is [string, string] => r[1] !== null),
});

/** Tên form và chủ đề lấy đúng chữ đang có trên trang Liên hệ. */
const contactForm = (l: Locale) => ({
  form: contactText[l].form.title,
  topic: topicLabel('order-support', l),
});

const vi: LegalText = {
  draft: 'Bản xem trước, chưa có trên web thật. Ngày cập nhật được điền khi phát hành.',
  terms: {
    title: 'Điều khoản sử dụng',
    description:
      'Điều khoản khi dùng website wingx-logistics.vn và gửi form báo giá: quyền và trách nhiệm của bạn và WingX, cách giải quyết tranh chấp, thông tin công ty.',
    sections: (c) => [
      {
        heading: 'Về website này',
        blocks: [
          `Website wingx-logistics.vn do ${c.nameVi} vận hành, để giới thiệu dịch vụ kho bãi, vận tải và logistics trọn gói của chính công ty. Điều khoản này áp dụng khi bạn xem website hoặc gửi form báo giá, form liên hệ, form ứng tuyển.`,
          'Khi bạn thuê dịch vụ, hai bên có hợp đồng riêng. Nếu hợp đồng và trang này ghi khác nhau thì áp dụng theo hợp đồng.',
        ],
      },
      {
        heading: 'Gửi form báo giá chưa phải là ký hợp đồng',
        blocks: [
          'Website không nhận đặt hàng và không thu tiền trực tuyến. Gửi form báo giá là để hỏi giá: bạn chưa phải trả khoản nào, WingX cũng chưa giữ kho hay giữ xe cho bạn.',
          'Giá ghi trên website là giá tham khảo. Giá áp dụng cho bạn nằm trong báo giá hoặc hợp đồng. Dịch vụ chỉ bắt đầu sau khi hai bên xác nhận bằng hợp đồng hoặc bằng văn bản, kể cả email.',
        ],
      },
      {
        heading: 'Trách nhiệm và quyền của WingX',
        blocks: [
          { h3: 'WingX có trách nhiệm' },
          {
            list: [
              'Giới thiệu đúng dịch vụ, khu vực phục vụ và loại hàng có nhận.',
              'Ghi rõ từng khoản phí trong báo giá để bạn xem trước khi ký.',
              'Giữ kín thông tin bạn gửi và chỉ dùng theo [[privacy|Chính sách bảo mật]].',
              'Tiếp nhận và giải quyết khiếu nại theo [[complaints|quy trình và thời hạn đã công bố]].',
              'Giữ website chạy ổn định, an toàn và sửa thông tin sai khi phát hiện.',
              'Cung cấp thông tin cho cơ quan nhà nước khi pháp luật yêu cầu.',
            ],
          },
          { h3: 'WingX có quyền' },
          {
            list: [
              'Hỏi thêm thông tin hoặc kiểm tra hàng trước khi báo giá.',
              'Từ chối hàng cấm, hàng ngoài phạm vi dịch vụ hoặc hàng khai không đúng.',
              'Được thanh toán đúng hạn theo hợp đồng.',
              'Chặn form gửi tự động hoặc mạo danh, và tạm ngừng website để bảo trì.',
            ],
          },
        ],
      },
      {
        heading: 'Quyền và trách nhiệm của bạn',
        blocks: [
          { h3: 'Bạn có quyền' },
          {
            list: [
              'Biết giá và từng khoản phí trước khi quyết định.',
              'Hỏi lại, so sánh hoặc từ chối báo giá mà không mất phí.',
              'Xem, sửa hoặc yêu cầu xóa thông tin cá nhân đã gửi cho WingX.',
              'Gửi phản ánh, khiếu nại và nhận trả lời đúng thời hạn.',
            ],
          },
          { h3: 'Bạn có trách nhiệm' },
          {
            list: [
              'Để lại tên và thông tin liên hệ đúng.',
              'Khai đúng loại hàng, số lượng, khối lượng, kích thước và giá trị hàng.',
              'Báo trước nếu là hóa chất hoặc hàng nguy hiểm, gửi kèm MSDS (Material Safety Data Sheet, phiếu an toàn hóa chất). Hàng dễ vỡ, giá trị cao hoặc quá khổ cũng cần báo trước.',
              'Có đủ giấy tờ của lô hàng và không gửi hàng cấm.',
              'Thanh toán đúng hạn theo hợp đồng.',
              'Không dùng website để phát tán mã độc, gửi thư rác hoặc mạo danh người khác.',
            ],
          },
        ],
      },
      {
        heading: 'Kho và xe của đối tác',
        blocks: [
          'WingX làm việc cùng các chủ kho đối tác và nhà xe đối tác. Dù hàng nằm ở kho nào hay đi xe nào, WingX vẫn là bên ký hợp đồng với bạn và là đầu mối giải quyết khi có sự cố. Việc bồi thường, nếu có, theo hợp đồng và quy định pháp luật.',
        ],
      },
      {
        heading: 'Nội dung trên website',
        blocks: [
          'Bài viết trên blog để tham khảo, không thay cho tư vấn pháp lý hay hải quan cho lô hàng cụ thể của bạn. Bạn có thể dẫn link hoặc trích ngắn nội dung và ghi rõ nguồn. Bạn chỉ dùng tên và logo WingX khi được WingX đồng ý.',
        ],
      },
      {
        heading: 'Luật áp dụng và giải quyết tranh chấp',
        blocks: [
          'Điều khoản này theo pháp luật Việt Nam. Khi có tranh chấp, hai bên trao đổi để tìm cách giải quyết trước. Nếu không thống nhất được, mỗi bên đều có thể đưa vụ việc ra tòa án có thẩm quyền tại Việt Nam.',
        ],
      },
      {
        heading: 'Thay đổi và liên hệ',
        blocks: [
          `Khi sửa điều khoản này, WingX cập nhật ngày ở đầu trang. Có điểm nào chưa rõ, bạn gửi email tới ${c.email}${c.phone ? ` hoặc gọi [[tel|${c.phone}]]` : ''}.`,
        ],
      },
      {
        heading: 'Thông tin công ty',
        id: COMPANY_ANCHOR,
        blocks: [
          facts([
            ['Tên công ty', c.nameVi],
            ['Tên tiếng Anh', c.nameEn],
            ['Người đại diện theo pháp luật', REPRESENTATIVE.vi],
            [
              'Giấy chứng nhận đăng ký doanh nghiệp',
              c.taxCode &&
                `Số ${c.taxCode}, cấp ngày 02/11/2026, nơi cấp: Sở Tài chính Thành phố Hồ Chí Minh`,
            ],
            ['Trụ sở chính', c.headOffice],
            ['Văn phòng', c.office],
            [
              'Giấy phép kinh doanh vận tải',
              c.licence &&
                `Số ${c.licence}, xem bản chụp ở [[transport#${LICENCES_ANCHOR}|trang Vận tải]]`,
            ],
            ['Liên hệ', `${c.phone ? `[[tel|${c.phone}]], ` : ''}${c.email}`],
          ]),
        ],
      },
    ],
  },
  complaints: {
    title: 'Phản ánh và khiếu nại',
    description:
      'Cách gửi phản ánh, khiếu nại tới WingX Logistics, các bước xử lý, thời hạn trả lời và giải quyết cho từng loại vấn đề.',
    lead: 'Hàng hóa, phí hay cách phục vụ có điểm chưa ổn, bạn báo cho WingX theo hướng dẫn dưới đây. Gửi khiếu nại không mất phí.',
    sections: (c) => [
      {
        heading: 'Gửi khiếu nại ở đâu',
        blocks: [
          {
            list: [
              `Email: ${c.email}. Nên dùng cách này để gửi kèm được hình ảnh và giấy tờ.`,
              ...(c.phone ? [`Hotline, Zalo: [[tel|${c.phone}]]`] : []),
              `Form "${contactForm('vi').form}" ở [[contact|trang Liên hệ]], chọn chủ đề "${contactForm('vi').topic}"`,
              ...(c.office ? [`Văn phòng: ${c.office}`] : []),
            ],
          },
        ],
      },
      {
        heading: 'Cần gửi những gì',
        blocks: [
          {
            list: [
              'Họ tên, công ty, số điện thoại hoặc email',
              'Số hợp đồng hoặc mã đơn hàng',
              'Chuyện gì đã xảy ra, vào ngày nào',
              'Ảnh, video, biên bản giao hàng hoặc hóa đơn, nếu có',
              'Cách bạn muốn WingX giải quyết',
            ],
          },
          'Nếu hàng hư hỏng, thiếu hoặc mất, bạn chụp ảnh và ghi vào biên bản giao hàng ngay khi nhận. Sau đó gửi khiếu nại trong 14 ngày kể từ ngày giao hàng, trừ khi hợp đồng ghi khác.',
        ],
      },
      {
        heading: 'WingX xử lý thế nào',
        blocks: [
          {
            steps: [
              {
                title: 'Tiếp nhận',
                text: 'WingX xác nhận đã nhận khiếu nại và cho bạn biết người phụ trách.',
              },
              {
                title: 'Kiểm tra',
                text: 'WingX đối chiếu hợp đồng, biên bản giao hàng, hình ảnh và làm việc với kho hoặc nhà xe liên quan. Thiếu thông tin thì WingX hỏi lại bạn.',
              },
              {
                title: 'Đề xuất cách giải quyết',
                text: 'WingX gửi bạn kết quả kiểm tra và cách giải quyết qua email.',
              },
              {
                title: 'Thực hiện',
                text: 'Khi bạn đồng ý, WingX thực hiện và báo lại khi xong.',
              },
            ],
          },
        ],
      },
      {
        heading: 'Thời hạn trả lời và giải quyết',
        blocks: [
          {
            table: {
              head: ['Vấn đề', 'Trả lời lần đầu', 'Dự kiến giải quyết'],
              rows: [
                ['Hàng hư hỏng, thiếu hoặc mất', '1 ngày làm việc', '7 ngày làm việc'],
                ['Giao trễ, giao sai địa điểm', '1 ngày làm việc', '3 ngày làm việc'],
                ['Phí, báo giá, hóa đơn', '1 ngày làm việc', '5 ngày làm việc'],
                ['Bảo quản, an ninh, xuất nhập hàng tại kho', '1 ngày làm việc', '5 ngày làm việc'],
                [
                  'Thông tin cá nhân',
                  '2 ngày làm việc',
                  'Xem hoặc sửa: 10 ngày. Rút lại đồng ý: 15 ngày. Xóa: 20 ngày',
                ],
                ['Vấn đề khác', '1 ngày làm việc', '7 ngày làm việc'],
              ],
            },
          },
          'Thời hạn tính từ khi WingX nhận được khiếu nại. Ngày làm việc không gồm ngày nghỉ hằng tuần và ngày lễ. Nếu cần thêm thời gian, WingX báo lý do và ngày trả lời mới trước khi hết hạn.',
        ],
      },
      {
        heading: 'Các cách giải quyết',
        blocks: [
          'Tùy vụ việc, WingX có thể giao bổ sung hoặc giao lại, điều chỉnh phí, sửa hóa đơn, sửa hoặc xóa dữ liệu, hoặc bồi thường theo hợp đồng và quy định pháp luật.',
        ],
      },
      {
        heading: 'Nếu bạn chưa đồng ý với kết quả',
        blocks: [
          'Bạn trả lời email kết quả để đề nghị xem lại. Quản lý vận hành của WingX sẽ xem lại vụ việc và trả lời trong 5 ngày làm việc.',
          'Nếu vẫn chưa thống nhất, hai bên có thể nhờ hòa giải hoặc đưa vụ việc ra tòa án có thẩm quyền. Khách hàng cá nhân có thể liên hệ cơ quan bảo vệ quyền lợi người tiêu dùng.',
        ],
      },
    ],
  },
};

const inVietnam = (address: string | null) => address && `${address}, Vietnam`;

const en: LegalText = {
  draft: 'Preview, not on the live site yet. The date is added when we publish.',
  terms: {
    title: 'Terms of use',
    description:
      'The terms for using wingx-logistics.vn and asking us for a quote: your rights, our responsibilities, how disputes are settled, and our company details.',
    sections: (c) => [
      {
        heading: 'About this website',
        blocks: [
          `${c.nameEn} runs wingx-logistics.vn to present its own warehousing, transport and all-in-one logistics services. These terms apply when you browse the site or send a quote, contact or job application form.`,
          'When you hire us, we sign a separate contract with you. If the contract and this page say different things, the contract applies.',
        ],
      },
      {
        heading: 'A quote request is not a contract',
        blocks: [
          'You cannot place an order or pay on this website. Sending the quote form only asks us for a price: you owe nothing, and we have not reserved warehouse space or a truck for you.',
          'Prices on the website are a guide. The price that applies to you is the one in your quote or contract. Work starts only after both sides confirm it in a contract or in writing, including by email.',
        ],
      },
      {
        heading: 'Our responsibilities and rights',
        blocks: [
          { h3: 'We will' },
          {
            list: [
              'Describe our services, service areas and accepted cargo accurately.',
              'List every charge in your quote, so you see it before you sign.',
              'Keep your information confidential and use it only as our [[privacy|Privacy policy]] describes.',
              'Handle complaints using the [[complaints|steps and time limits we publish]].',
              'Keep the website stable and secure, and correct mistakes when we find them.',
              'Give information to the authorities when the law requires it.',
            ],
          },
          { h3: 'We may' },
          {
            list: [
              'Ask for more details or inspect your cargo before we quote.',
              'Refuse banned goods, cargo we do not handle, or cargo that was not declared correctly.',
              'Expect payment on time, as set out in the contract.',
              'Block automated or fake form submissions, and take the website offline for maintenance.',
            ],
          },
        ],
      },
      {
        heading: 'Your rights and responsibilities',
        blocks: [
          { h3: 'You can' },
          {
            list: [
              'See the price and every charge before you decide.',
              'Ask questions, compare or turn down a quote at no cost.',
              'See, correct or ask us to delete the personal data you sent us.',
              'Send feedback or a complaint and get a reply on time.',
            ],
          },
          { h3: 'We ask you to' },
          {
            list: [
              'Give your real name and correct contact details.',
              'Declare the type, quantity, weight, size and value of your cargo correctly.',
              'Tell us in advance about chemicals or dangerous goods and send the MSDS (Material Safety Data Sheet). Tell us about fragile, high-value or oversized cargo too.',
              'Have the right paperwork for your cargo, and never send banned goods.',
              'Pay on time, as set out in the contract.',
              'Never use the website to spread malware, send spam or pose as someone else.',
            ],
          },
        ],
      },
      {
        heading: 'Partner warehouses and trucks',
        blocks: [
          'We work with partner warehouse owners and partner carriers. Whichever warehouse or truck handles your cargo, your contract is with WingX, and we are your point of contact if something goes wrong. Any compensation follows the contract and the law.',
        ],
      },
      {
        heading: 'Website content',
        blocks: [
          'Our blog is general information. It does not replace legal or customs advice for your own shipment. You may link to our pages or quote short passages if you name the source. Please ask us before you use the WingX name or logo.',
        ],
      },
      {
        heading: 'Governing law and disputes',
        blocks: [
          'These terms follow the laws of Vietnam. If we disagree, we will first try to settle it together. If that fails, either side may take the matter to a competent court in Vietnam.',
        ],
      },
      {
        heading: 'Changes and questions',
        blocks: [
          `When we change these terms, we update the date at the top of the page. If anything is unclear, email ${c.email}${c.phone ? ` or call [[tel|${c.phone}]]` : ''}.`,
        ],
      },
      {
        heading: 'Company details',
        id: COMPANY_ANCHOR,
        blocks: [
          facts([
            ['Company', c.nameEn],
            ['Vietnamese name', c.nameVi],
            ['Legal representative', REPRESENTATIVE.en],
            [
              'Business registration certificate',
              c.taxCode &&
                `No. ${c.taxCode}, issued 2 November 2026 by the Ho Chi Minh City Department of Finance`,
            ],
            ['Head office', inVietnam(c.headOffice)],
            ['Office', inVietnam(c.office)],
            [
              'Road freight transport licence',
              c.licence &&
                `No. ${c.licence}. See the copy on our [[transport#${LICENCES_ANCHOR}|Transport page]]`,
            ],
            ['Contact', `${c.phone ? `[[tel|${c.phone}]], ` : ''}${c.email}`],
          ]),
        ],
      },
    ],
  },
  complaints: {
    title: 'Feedback and complaints',
    description:
      'How to send WingX Logistics feedback or a complaint, what happens next, and how long each type of issue takes to resolve.',
    lead: 'If something is wrong with your cargo, a charge or our service, here is how to tell us and what happens next. It costs nothing to complain.',
    sections: (c) => [
      {
        heading: 'Where to send it',
        blocks: [
          {
            list: [
              `Email: ${c.email}. This works best, because you can attach photos and documents.`,
              ...(c.phone ? [`Hotline and Zalo: [[tel|${c.phone}]]`] : []),
              `The "${contactForm('en').form}" form on our [[contact|Contact page]]: choose "${contactForm('en').topic}"`,
              ...(c.office ? [`Our office: ${c.office}`] : []),
            ],
          },
        ],
      },
      {
        heading: 'What to include',
        blocks: [
          {
            list: [
              'Your name, company, and phone number or email',
              'Your contract or order number',
              'What happened, and when',
              'Photos, videos, the delivery note or invoice, if you have them',
              'What you would like us to do',
            ],
          },
          'If cargo is damaged, short or lost, take photos and note it on the delivery note when you receive it. Then send your complaint within 14 days of delivery, unless your contract says otherwise.',
        ],
      },
      {
        heading: 'What we do',
        blocks: [
          {
            steps: [
              {
                title: 'Confirm',
                text: 'We confirm we have your complaint and tell you who is handling it.',
              },
              {
                title: 'Check',
                text: 'We go through the contract, delivery note and photos, and talk to the warehouse or carrier involved. If something is missing, we ask you.',
              },
              {
                title: 'Propose a solution',
                text: 'We email you what we found and how we suggest fixing it.',
              },
              {
                title: 'Fix it',
                text: 'Once you agree, we carry it out and tell you when it is done.',
              },
            ],
          },
        ],
      },
      {
        heading: 'How long it takes',
        blocks: [
          {
            table: {
              head: ['Issue', 'First reply', 'Expected resolution'],
              rows: [
                ['Damaged, short or lost cargo', '1 working day', '7 working days'],
                ['Late delivery or wrong address', '1 working day', '3 working days'],
                ['Charges, quotes, invoices', '1 working day', '5 working days'],
                ['Storage, security, goods in and out', '1 working day', '5 working days'],
                [
                  'Personal data',
                  '2 working days',
                  'See or correct: 10 days. Withdraw consent: 15 days. Delete: 20 days',
                ],
                ['Anything else', '1 working day', '7 working days'],
              ],
            },
          },
          'Time runs from when we receive your complaint. Working days exclude weekly days off and public holidays. If we need longer, we will tell you why and give you a new date before the deadline passes.',
        ],
      },
      {
        heading: 'Possible solutions',
        blocks: [
          'Depending on the case, we may complete or repeat a delivery, adjust a charge, correct an invoice, correct or delete data, or pay compensation under the contract and the law.',
        ],
      },
      {
        heading: 'If you disagree with the result',
        blocks: [
          'Reply to the result email and ask for a review. Our operations manager will look at the case again and answer within 5 working days.',
          'If we still cannot agree, we can use mediation, or either side can go to a competent court. Individual customers can also contact the consumer protection authorities.',
        ],
      },
    ],
  },
};

export const legalText: Record<Locale, LegalText> = { en, vi };
