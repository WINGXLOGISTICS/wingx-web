// Nội dung riêng và thông số 6 kho (SPEC R23). Bản Việt: tài liệu "Nội dung riêng cho 6 trang kho",
// bản đã duyệt, Nhi giao 25/12/2026. Bản Anh viết lại theo ý, không dịch từng câu.
// Chỉ dùng để đưa vào Sanity một lần (scripts/r23-warehouses.mjs). Sau đó sửa trong Studio, không sửa ở đây.

const t = (en, vi) => ({ _type: 'localeText', en, vi });
const s = (en, vi) => ({ _type: 'localeString', en, vi });

/** [heading en, heading vi, body en, body vi] → các mục có _key cố định. */
const sections = (rows) =>
  rows.map(([hEn, hVi, en, vi], i) => ({
    _key: `s${i + 1}`,
    _type: 'storySection',
    heading: s(hEn, hVi),
    body: t(en, vi),
  }));

const readMore = (...slugs) =>
  slugs.map((slug) => ({ _key: slug, _type: 'reference', _ref: `post-${slug}-vi` }));

const GOOD_FOR = ['Good for', 'Hợp với'];
const LOOK_ELSEWHERE = ['Consider another warehouse if', 'Nên xem kho khác nếu'];
const INSIDE = ['Inside the warehouse', 'Bên trong kho'];

export const STORIES = {
  AS: {
    storyTitle: s(
      'On National Route 1, handy for inner-city drops and the road to Tay Ninh',
      'Kho trên Quốc lộ 1, giao vào nội thành hay đi Tây Ninh đều tiện',
    ),
    storyIntro: t(
      'The warehouse sits on National Route 1, on the stretch now named Do Muoi Street, in Trung My Tay Ward (former District 12). An Suong bus station is about 2 km away. From the interchange there, trucks can turn onto National Route 22 for Cu Chi and Tay Ninh, or stay on Route 1 towards the Mekong Delta.',
      'Kho nằm trên Quốc lộ 1, đoạn nay mang tên đường Đỗ Mười, thuộc phường Trung Mỹ Tây (Quận 12 cũ). Bến xe An Sương cách khoảng 2 km. Từ nút giao này, xe rẽ lên Quốc lộ 22 đi Củ Chi, Tây Ninh, hoặc chạy tiếp Quốc lộ 1 về miền Tây.',
    ),
    storySections: sections([
      [
        'When can trucks get in and out?',
        'Xe tải ra vào giờ nào?',
        'City truck-ban hours do not apply to the warehouse. National Route 1 is the boundary of the restricted inner-city area, so trucks can use it at any time. Our receiving hours are listed under Key facts below. The bans only matter on the next leg into town: trucks over 2.5 tonnes are kept out from 6:00 to 22:00, and smaller trucks need to avoid 6:00–9:00 and 16:00–20:00. You can bring large trucks to the warehouse during the day, then use small ones to split the load across the districts.',
        'Kho không bị giới hạn bởi giờ cấm tải. Quốc lộ 1 là đường ranh của khu vực nội đô, nên xe tải chạy trên trục này lúc nào cũng được. Giờ nhận hàng của kho ghi ở phần Thông tin chính bên dưới. Giờ cấm chỉ áp dụng khi xe từ kho đi tiếp vào nội đô: xe trên 2,5 tấn không vào từ 6 giờ đến 22 giờ, xe nhỏ hơn tránh 6–9 giờ và 16–20 giờ. Bạn có thể cho xe lớn về kho ban ngày, rồi dùng xe nhỏ chia hàng vào các quận.',
      ],
      [
        ...INSIDE,
        'Tall pallet racking runs the length of the aisles, with a separate shelving area for picking loose items. The racking is load-tested, and forklifts handle loading and unloading.',
        'Kệ pallet cao chạy dọc các lối đi dài, có thêm khu kệ tầng để soạn hàng lẻ. Kệ đã kiểm định tải trọng, bốc xếp bằng xe nâng.',
      ],
      [
        ...GOOD_FOR,
        'Boxed goods with many product lines that move in and out all the time, such as consumer goods, homeware and accessories.',
        'Hàng đóng thùng, nhiều mã, xuất nhập liên tục, như hàng tiêu dùng, đồ gia dụng, phụ kiện.',
      ],
      [
        ...LOOK_ELSEWHERE,
        'Your goods are too large for racking (see [Hiep Phuoc](/en/warehouse/hiep-phuoc/) or [Song Than 1](/en/warehouse/song-than-1/)), or most of them go to Cai Mep (see [Long Duc](/en/warehouse/long-duc/)).',
        'Hàng quá khổ không lên kệ được (xem [kho Hiệp Phước](/kho-bai/hiep-phuoc/), [kho Sóng Thần 1](/kho-bai/song-than-1/)), hoặc hàng chủ yếu đi Cái Mép (xem [kho Long Đức](/kho-bai/long-duc/)).',
      ],
    ]),
    readMore: readMore('hcmc-truck-ban-inner-city-2028'),
    seoDescription: t(
      'Warehouse on National Route 1, former District 12: no truck-ban hours, tall pallet racking, easy runs into the city and out to Tay Ninh. Rent from 3 months.',
      'Kho trên Quốc lộ 1, Quận 12 cũ: không vướng giờ cấm tải, kệ pallet cao, tiện chia hàng vào nội thành và đi Tây Ninh. Thuê từ 3 tháng.',
    ),
  },

  DG: {
    storyTitle: s(
      'A dedicated chemical warehouse in Le Minh Xuan 3 Industrial Park',
      'Kho dành riêng cho hóa chất, trong khu công nghiệp Lê Minh Xuân 3',
    ),
    storyIntro: t(
      'Le Minh Xuan 3 Industrial Park covers about 311 hectares in Binh Loi Commune (former Binh Chanh District). Trucks leave by Tran Van Giau Street and join National Route 1.',
      'Khu công nghiệp Lê Minh Xuân 3 rộng khoảng 311 ha, thuộc xã Bình Lợi (huyện Bình Chánh cũ). Xe ra đường Trần Văn Giàu rồi nối vào Quốc lộ 1.',
    ),
    storySections: sections([
      [
        'How are chemicals stored?',
        'Hóa chất được xếp thế nào?',
        'Bags, drums and IBCs (Intermediate Bulk Containers, plastic tanks in a steel frame) all sit on racking. Each row has its own number and hazard labels, rack legs are protected by forklift guards, and hazard class charts hang inside the warehouse. The fire system uses both water and foam. Roller doors open at ground level, so forklifts drive straight in.',
        'Hàng đóng bao, thùng phuy và bồn IBC (Intermediate Bulk Container, bồn nhựa có khung thép) đều nằm trên kệ. Mỗi dãy có số và nhãn cảnh báo riêng, chân kệ có thanh chắn xe nâng, bảng phân loại nguy hiểm treo ngay trong kho. Hệ thống chữa cháy dùng cả nước và bọt foam. Cửa cuốn ngang mặt đất, xe nâng chạy thẳng vào.',
      ],
      [
        'What does the law require?',
        'Luật yêu cầu gì khi thuê kho hóa chất?',
        'Under Decree 26/2026, a company trading in conditional chemicals must have a compliant warehouse of its own, or rent from an operator certified to provide chemical storage services. You will need your contract with that warehouse when you apply for your own licence.',
        'Theo Nghị định 26/2026, doanh nghiệp kinh doanh hóa chất có điều kiện phải có kho đạt chuẩn, hoặc thuê kho của đơn vị đã được cấp Giấy chứng nhận đủ điều kiện hoạt động dịch vụ tồn trữ hóa chất. Khi xin giấy phép của mình, bạn sẽ cần hợp đồng với kho đó.',
      ],
      [
        'What to send us for a check and a quote',
        'Để WingX kiểm tra và báo giá, bạn gửi trước',
        '- the safety data sheet for each product\n- product names, expected quantities and packaging\n- storage period and your in and out schedule',
        '- phiếu an toàn hóa chất của từng sản phẩm\n- tên hàng, số lượng dự kiến và kiểu đóng gói\n- thời gian gửi và lịch xuất nhập',
      ],
      [
        ...LOOK_ELSEWHERE,
        'You store general cargo. This warehouse is for chemicals only.',
        'Hàng của bạn là hàng thông thường. Kho này dành cho hóa chất.',
      ],
    ]),
    readMore: readMore('how-to-choose-a-warehouse-by-product-type'),
    seoDescription: t(
      'Dangerous goods warehouse in Le Minh Xuan 3 Industrial Park: hazard-labelled racking, water and foam fire system. Send your safety data sheets for a quote.',
      'Kho chứa hóa chất nguy hiểm tại KCN Lê Minh Xuân 3: kệ có nhãn cảnh báo, chữa cháy bằng nước và foam. Gửi phiếu an toàn hóa chất để nhận báo giá.',
    ),
  },

  HP: {
    storyTitle: s(
      'In the same industrial park as three seaports',
      'Kho nằm cùng khu công nghiệp với ba cảng biển',
    ),
    storyIntro: t(
      'Hiep Phuoc Industrial Park covers nearly 1,700 hectares in Hiep Phuoc Commune (former Nha Be District). It has three ports: SPCT (Saigon Premier Container Terminal), Saigon – Hiep Phuoc Port and Tan Cang – Hiep Phuoc Port. If your cargo moves through any of them, the truck leg between port and warehouse is only a few kilometres.',
      'Khu công nghiệp Hiệp Phước rộng gần 1.700 ha ở xã Hiệp Phước (huyện Nhà Bè cũ). Trong khu có ba cảng: SPCT (Saigon Premier Container Terminal, cảng container trung tâm Sài Gòn), cảng Sài Gòn – Hiệp Phước và cảng Tân Cảng – Hiệp Phước. Nếu hàng đi qua một trong ba cảng này, chặng xe từ cảng về kho chỉ vài cây số.',
    ),
    storySections: sections([
      [
        'What about Cat Lai?',
        'Đi Cát Lái thì sao?',
        'It is about 25 km, by Nguyen Huu Tho, Nguyen Van Linh, Phu My Bridge and Vo Chi Cong. The last three form the edge of the restricted inner-city area, so container trucks can use them all day.',
        'Khoảng 25 km, theo Nguyễn Hữu Thọ, Nguyễn Văn Linh, cầu Phú Mỹ rồi Võ Chí Công. Ba trục cuối là đường ranh nội đô, xe container được chạy cả ngày.',
      ],
      [
        ...INSIDE,
        'The floor is wide and open under a high roof with skylights, and sprinkler heads run along the ceiling. Loading doors have dock levelers, so forklifts drive straight from the floor into the truck.',
        'Mặt sàn rộng và thoáng, mái cao có tấm lấy sáng, đầu phun chữa cháy bố trí trên trần. Cửa nhập hàng có sàn nâng (dock leveler), xe nâng chạy thẳng từ kho vào thùng xe.',
      ],
      [
        ...GOOD_FOR,
        'Floor-stacked pallets, large crates, machinery, materials, and export cargo built up over time for a sailing. The photos show an open floor. If you need racking, tell us when you ask for a quote.',
        'Pallet xếp sàn, kiện lớn, máy móc, vật liệu, hàng xuất khẩu gom dần chờ chuyến tàu. Ảnh hiện tại là mặt sàn trống, nếu cần kệ, bạn ghi rõ khi hỏi giá.',
      ],
      [
        ...LOOK_ELSEWHERE,
        'You deliver small orders to the city center or the north of the city every day. [An Suong](/en/warehouse/an-suong/) is closer.',
        'Ngày nào cũng giao lẻ vào trung tâm hoặc phía bắc thành phố. Khi đó [kho An Sương](/kho-bai/an-suong/) gần hơn.',
      ],
    ]),
    readMore: readMore('barge-or-truck-moving-containers-southern-vietnam'),
    seoDescription: t(
      'Warehouse in Hiep Phuoc Industrial Park, a few kilometres from SPCT, Saigon – Hiep Phuoc and Tan Cang – Hiep Phuoc ports. Wide floor, doors with dock levelers.',
      'Kho trong KCN Hiệp Phước, cách các cảng SPCT, Sài Gòn – Hiệp Phước và Tân Cảng – Hiệp Phước vài cây số. Sàn rộng, cửa có sàn nâng.',
    ),
  },

  ST1: {
    storyTitle: s(
      'Our closest warehouse to Cat Lai port, with Song Than rail station nearby',
      'Kho gần cảng Cát Lái nhất, có ga Sóng Thần ở gần',
    ),
    storyIntro: t(
      'Song Than 1 Industrial Park in Di An Ward (former Binh Duong) is about 20 km from Cat Lai port, the shortest run of our six warehouses. Tan Son Nhat airport is about 15 km away.',
      'Từ khu công nghiệp Sóng Thần 1 ở phường Dĩ An (Bình Dương cũ) tới cảng Cát Lái khoảng 20 km, ngắn nhất trong sáu kho của WingX. Sân bay Tân Sơn Nhất cách khoảng 15 km.',
    ),
    storySections: sections([
      [
        'Rail is an option',
        'Có thể đi tàu hỏa',
        'Song Than station is about 3 km from the warehouse, and Tan Cang Song Than ICD (Inland Container Depot) is about 6 km away. Cargo for central and northern Vietnam can go by rail as well as by truck.',
        'Ga Sóng Thần cách kho khoảng 3 km, ICD (Inland Container Depot, cảng cạn) Tân Cảng Sóng Thần khoảng 6 km. Hàng đi miền Trung, miền Bắc có thêm lựa chọn đường sắt bên cạnh xe tải.',
      ],
      [
        'One site, several buildings',
        'Một khuôn viên, nhiều nhà kho',
        'Steel-frame buildings stand side by side, with an internal road and a yard for container trailers between them. Loading doors have dock levelers. Inside there are rows of marked columns, so if your goods are long or oversized, send us the dimensions and we will match them to the right building.',
        'Các nhà kho khung thép nằm liền nhau, ở giữa là đường nội bộ và sân cho rơ moóc container đỗ. Cửa nhập hàng có sàn nâng. Bên trong có các hàng cột được sơn đánh dấu, nên nếu hàng dài hoặc quá khổ, bạn gửi kích thước để WingX chọn đúng nhà kho.',
      ],
      [
        ...GOOD_FOR,
        'Factory materials and bagged goods, palletised goods, and cargo waiting to be loaded into containers.',
        'Nguyên liệu và hàng đóng bao cho nhà máy, hàng pallet, hàng chờ đóng container.',
      ],
      [
        'Planning your trucks',
        'Lưu ý khi xếp lịch xe',
        'The Song Than interchange is usually busy at rush hour, so book container trucks outside those times.',
        'Nút giao Sóng Thần thường đông vào giờ cao điểm, nên hẹn xe container lệch giờ.',
      ],
    ]),
    readMore: readMore('what-is-cross-docking'),
    seoDescription: t(
      'Warehouse in Song Than 1 Industrial Park, Di An: near Song Than rail station and an inland depot, with a container yard and dock levelers. Rent from 3 months.',
      'Kho trong KCN Sóng Thần 1, Dĩ An: gần ga Sóng Thần và cảng cạn ICD, có sân cho xe container, cửa nhập hàng có sàn nâng. Thuê từ 3 tháng.',
    ),
  },

  ST3: {
    storyTitle: s(
      'North of former Binh Duong, for finished goods that ship in full lots',
      'Kho phía bắc Bình Dương cũ, dành cho hàng thành phẩm xuất theo lô',
    ),
    storyIntro: t(
      'This warehouse serves factories around Thu Dau Mot, Tan Uyen and Ben Cat. Storing close to the production line saves you a trip into the city and back out again. Trucks take Binh Duong Boulevard (National Route 13) down to Ho Chi Minh City.',
      'Kho phục vụ các nhà máy quanh Thủ Dầu Một, Tân Uyên và Bến Cát. Gửi hàng ngay gần nơi sản xuất, bạn bớt được một chặng chở về thành phố rồi lại chở đi. Xe theo Đại lộ Bình Dương (Quốc lộ 13) xuống TP.HCM.',
    ),
    storySections: sections([
      [
        'How are goods stored?',
        'Hàng xếp ra sao?',
        'Pallets stand in rows on the floor, each with its own number, inside marked bays. That makes them easy to count and check, and quick to pull as a full lot. Doors have dock levelers, so trucks back in and load straight away.',
        'Pallet xếp thành hàng trên sàn, mỗi pallet có số, sàn kẻ vạch chia ô. Cách này dễ đếm, dễ kiểm và lấy hàng nguyên lô nhanh. Cửa có sàn nâng, xe tải lùi vào là bốc được.',
      ],
      [
        ...GOOD_FOR,
        'Palletised finished goods, stock for dealers and store chains, and cargo that is gathered in one place before going out to several provinces.',
        'Thành phẩm đóng pallet, hàng giao cho đại lý và chuỗi cửa hàng, hàng cần tập kết rồi chia đi nhiều tỉnh.',
      ],
      [
        ...LOOK_ELSEWHERE,
        'You send containers to the port every week. [Song Than 1](/en/warehouse/song-than-1/) is closer to Cat Lai.',
        'Tuần nào cũng có container ra cảng. [Kho Sóng Thần 1](/kho-bai/song-than-1/) gần cảng Cát Lái hơn.',
      ],
    ]),
    readMore: readMore('regional-distribution-centres-stock-closer-to-stores'),
    seoDescription: t(
      'Warehouse for factories around Thu Dau Mot, Tan Uyen and Ben Cat: numbered pallets on the floor, fast full-lot dispatch, dock levelers. Rent from 3 months.',
      'Kho cho nhà máy quanh Thủ Dầu Một, Tân Uyên, Bến Cát: pallet đánh số, xếp sàn, xuất nguyên lô nhanh, cửa có sàn nâng. Thuê từ 3 tháng.',
    ),
  },

  LD: {
    storyTitle: s(
      'Bonded warehouse and CFS, between Cat Lai and Cai Mep',
      'Kho ngoại quan và CFS, nằm giữa Cát Lái và Cái Mép',
    ),
    storyIntro: t(
      'Long Duc Industrial Park is in Binh An Commune, Dong Nai (former Long Thanh District). From National Route 51, trucks can head either way: about 35 km to Cat Lai, about 45 km to Cai Mep – Thi Vai. Long Thanh airport is about 30 km away.',
      'Khu công nghiệp Long Đức thuộc xã Bình An, Đồng Nai (huyện Long Thành cũ). Xe ra Quốc lộ 51 là đi được cả hai hướng: Cát Lái khoảng 35 km, Cái Mép – Thị Vải khoảng 45 km. Sân bay Long Thành cách khoảng 30 km.',
    ),
    storySections: sections([
      [
        'When do you need a bonded warehouse?',
        'Khi nào cần kho ngoại quan?',
        'When goods have arrived but you do not want to pay import duty yet, or when they are waiting to move on to another country. They stay under customs supervision, and duty is due only when you actually import them. From 1 March 2027, goods can stay for up to 24 months, with no extensions.',
        'Khi hàng nhập về mà bạn chưa muốn nộp thuế ngay, hoặc hàng chờ đi tiếp nước khác. Hàng nằm dưới sự giám sát của hải quan, tới lúc nhập khẩu thật mới nộp thuế. Từ 1/3/2027, hàng được gửi tối đa 24 tháng và không còn gia hạn.',
      ],
      [
        'And CFS?',
        'Còn CFS?',
        'A CFS (Container Freight Station) consolidates and splits small shipments that share a container. From 1 March 2027, the time limit is 180 days.',
        'CFS dành cho lô nhỏ đi chung container. Từ 1/3/2027, thời hạn là 180 ngày.',
      ],
      [
        ...INSIDE,
        'It is one large building. Loading doors with dock levelers line one side, facing a wide concrete yard where container trucks can turn. The site has its own fire pump room and backup generator.',
        'Một nhà kho lớn, dãy cửa nhập hàng có sàn nâng chạy dọc mặt bên, trước cửa là sân bê tông rộng cho xe container quay đầu. Kho có phòng bơm chữa cháy và máy phát điện riêng.',
      ],
      [
        ...GOOD_FOR,
        'Imports waiting for customs clearance, cross-border e-commerce goods, and factories in Long Thanh and Nhon Trach.',
        'Hàng nhập khẩu chờ thông quan, hàng thương mại điện tử xuyên biên giới, nhà máy ở Long Thành, Nhơn Trạch.',
      ],
      [
        ...LOOK_ELSEWHERE,
        'Most of your customers are in inner Ho Chi Minh City.',
        'Khách của bạn chủ yếu ở nội thành TP.HCM.',
      ],
    ]),
    readMore: readMore(
      'bonded-warehouse-cfs-new-time-limits',
      'long-thanh-airport-opens-when-can-cargo-fly',
    ),
    seoDescription: t(
      'Bonded warehouse and CFS in Long Duc Industrial Park, near National Route 51, 45 km from Cai Mep and 30 km from Long Thanh airport. Wide yard for containers.',
      'Kho ngoại quan và CFS tại KCN Long Đức, gần Quốc lộ 51, cách Cái Mép 45 km và sân bay Long Thành 30 km. Có sân rộng cho xe container.',
    ),
  },
};

const HOURS = '8:00–12:00, 13:00–17:00';
const spec = (stackHeight, dockDoors, racking) => ({
  stackHeight,
  floorLoad: 3,
  ...(dockDoors ? { dockDoors } : {}),
  ...(racking ? { racking } : {}),
  receivingHours: HOURS,
  source: 'Bảng "Số liệu nhờ đội kho điền", tài liệu nội dung 6 trang kho',
  asOf: '2026-12-25',
});

/**
 * Thông số theo bảng trong tài liệu. Để trống (web không hiện) những ô chưa rõ:
 * - An Sương: số cửa ghi "nhiều", chưa có con số.
 * - Hiệp Phước, Sóng Thần 3: bảng ghi "có" kệ nhưng phần giới thiệu tả mặt sàn trống, pallet xếp sàn.
 */
export const SPECS = {
  AS: spec(10, null, true),
  DG: spec(8, 10, true),
  HP: spec(8, 15, false),
  ST1: spec(8, 12, true),
  ST3: spec(8, 10, false),
  LD: spec(10, 15, true),
};
