# Writing

Copy rules for every WingX Logistics screen. Vietnamese is the first language of the website; English pages follow the same rules.

## Voice

A warehouse operator talking to a business owner: practical, clear, specific with numbers, and someone is responsible.

- WingX calls itself "WingX", the customer is "bạn". Never "quý khách", never "chúng tôi" in a headline.
- Full sentences with a real subject. No two-fragment rhythm (Một đội. Bốn bước.).
- Talk in the customer's cost and time, not in WingX's process.
- Say what WingX cannot do.
- Plain industry words: kho ngoại quan, thông quan, vận chuyển. No 3PL, VAS, fulfillment, handling on SME pages.
- Always full Vietnamese accents, also in images and long hashtags. No "ko", "dc".

## Punctuation

- No em dashes or long dashes. Use a comma or a new sentence. Ranges use "đến" (English "to").
- No exclamation marks in headlines, no "!!!" anywhere.
- No emoji or decorative icons in copy.
- Sentence case everywhere: headlines, buttons, menu items. Eyebrows are uppercase by style, not typed in caps.

## Numbers

| Item | Vietnamese | English | Not |
| --- | --- | --- | --- |
| Money | 1.250.000 đ | VND 1,250,000 | 1.250.000 VND, 1,25tr |
| Price with unit | Từ 20.000 đ một pallet mỗi ngày | From VND 20,000 per pallet per day | 20k/pallet |
| Response time | 2 giờ làm việc | 2 working hours | 2h, ASAP (2h only inside a number card) |
| Pallets | 120 pallet | 120 pallets | 120PLT |
| Area | 500 m² | 500 m² | 500m2, 500 sqm |
| Weight | 15 tấn | 15 tonnes | 15T |
| Ranges | 2 đến 15 tấn | 2 to 15 tonnes | 2-15T |
| Dates | 12/12/2026 | 12 Dec 2026 | 12/12/26 |
| Hours | 7:00 đến 22:00, thứ 2 đến thứ 7 | 7:00 to 22:00, Mon to Sat | 7h-22h |
| Temperature | 20 đến 25°C | 20 to 25°C | 20-25 độ |
| Codes | WX-014, Kho Z11 | WX-014, Warehouse Z11 | wx014, kho z11 |
| Places | TP. Hồ Chí Minh, Bình Dương | Ho Chi Minh City | Saigon, HCM city |

Never split a number from its unit or a code across lines (use `wx-num`, which sets `white-space: nowrap`).

## Ten pairs

| Write | Don't write |
| --- | --- |
| WingX báo giá trước khi bạn gửi hàng. | Chúng tôi cung cấp giải pháp logistics toàn diện. |
| Bạn nhận phản hồi trong 2 giờ làm việc. | Hỗ trợ nhanh chóng 24/7. |
| Kho Z11 còn 120 vị trí pallet. | Kho bãi rộng lớn, hiện đại. |
| Từ 20.000 đ một pallet mỗi ngày. | Giá cực kỳ cạnh tranh! |
| Người điều phối của bạn lo cả 4 bước, từ cảng tới kho. | Một đội ngũ. Bốn bước. Trọn vẹn. |
| WingX chưa nhận hàng cần giữ lạnh dưới 20°C. | Đáp ứng mọi loại hàng hóa. |
| Thông quan luồng xanh từ 700.000 đ một tờ khai. | Dịch vụ hải quan chuyên nghiệp, uy tín hàng đầu. |
| Có sự cố, WingX gọi bạn trước. | Cam kết chất lượng dịch vụ tuyệt đối. |
| Gửi 3 thông tin, nhận giá trong 1 phút. | Liên hệ ngay để được tư vấn miễn phí!!! |
| Kho ngoại quan Long Đức, Đồng Nai. | Kho ngoại quan (bonded warehouse) chuẩn quốc tế. |

## Interface copy

| Element | Rule | Examples |
| --- | --- | --- |
| Primary button | Verb first, 1 to 4 words, says what happens | Nhận báo giá, Xem giá của tôi, Gọi ngay, Gửi yêu cầu |
| Secondary button | The alternative, never "Hủy" next to a primary on marketing pages | Xem danh sách kho, Xem bảng giá |
| Link | Names the destination | Bảng giá đầy đủ, Xem kho Z11 |
| Field label | Noun, what to type | Loại hàng, Số pallet mỗi tháng, Số điện thoại |
| Help text | One reassurance or format hint | Ước lượng cũng được. |
| Error | What is wrong and how to fix it | Số điện thoại cần 10 chữ số. |
| Success | What happened, what comes next, when | WingX đã nhận yêu cầu. Người điều phối sẽ gọi bạn trong 2 giờ làm việc. |
| Empty / unknown data | A placeholder in brackets; the block does not ship | [N] m² trống, [Tên] |

Banned words: giải pháp toàn diện, hàng đầu, uy tín, chuyên nghiệp (as a claim), tối ưu, cực kỳ, siêu, miễn phí (unless it is free), 24/7 (WingX works 7:00 to 22:00, Monday to Saturday).

## Line breaks

1. Break by meaning, not by box width. Prefer breaking at a comma or full stop.
2. Lines roughly equal: the shortest line is at least 60% of the longest (`text-wrap: balance` is on for h1 to h3).
3. Headlines: 2 lines max on the desktop hero, 3 on social.
4. Never end a line on a connecting word: của, và, cho, để, với, từ, tại, ở (English: a, the, of, to, in, for, and, with, by).
5. No single word alone on the last line.
