export interface BlogArticleMetric {
  label: string;
  value: string;
  percent?: number;
  color?: string;
}

export interface BlogArticleSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  tip?: string;
}

export interface BlogPost {
  id: string;
  featured?: boolean;
  hot?: string;
  category: string;
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  views: string;
  image?: string;
  author: {
    name: string;
    role: string;
    initials: string;
    avatarClass: string;
  };
  badgeClass: string;
  barColor: string;
  heroGradient: string;
  keyMetric: {
    label: string;
    value: string;
    progress: number;
  };
  highlights: BlogArticleMetric[];
  sections: BlogArticleSection[];
  conclusion: string;
}

export const BLOG_ASSET_BASE =
  "https://c.animaapp.com/q314I1-Hkyg1LKZILHLECw/img/";

export const BLOG_POSTS: BlogPost[] = [
  {
    id: "bao-cao-2026-tiet-kiem-28-4-tu-dong-hoa-50-30-20",
    featured: true,
    hot: "Nổi bật",
    category: "Báo cáo tài chính",
    title:
      "Báo cáo 2026: Người trẻ Việt tiết kiệm thêm 28.4% thu nhập nhờ tự động hóa quy tắc 50/30/20",
    excerpt:
      "Phân tích trên 180.000 người dùng Meme cho thấy nhóm thiết lập cảnh báo ngân sách 80% và chia hũ tiết kiệm tự động ngay ngày nhận lương duy trì kỷ luật tài chính cao gấp 3.2 lần.",
    date: "20/11/2026",
    readTime: "8 phút đọc",
    views: "18.4K lượt xem",
    image: "b-o-c-o-h-nh-vi-chi-ti-u-v--t--l--ti-t-ki-m-2026.png",
    author: {
      name: "Minh Anh",
      role: "Chuyên gia Tài chính Cá nhân • Meme Research",
      initials: "M",
      avatarClass: "bg-sky-500 text-white",
    },
    badgeClass: "bg-sky-100 text-sky-700 border-sky-200",
    barColor: "bg-sky-500",
    heroGradient: "from-sky-600 via-blue-600 to-indigo-700",
    keyMetric: {
      label: "Tỷ lệ tiết kiệm TB tăng thêm",
      value: "+28.4%",
      progress: 89,
    },
    highlights: [
      {
        label: "Tỷ lệ tiết kiệm TB",
        value: "+28.4%",
        percent: 82,
        color: "bg-sky-500",
      },
      {
        label: "Tích lũy thêm/tháng",
        value: "3.2M ₫",
        percent: 76,
        color: "bg-indigo-500",
      },
      {
        label: "Duy trì thói quen sau 6 tháng",
        value: "89%",
        percent: 89,
        color: "bg-emerald-500",
      },
    ],
    sections: [
      {
        heading: "1. Bức tranh chi tiêu & tiết kiệm theo 4 nhóm độ tuổi năm 2026",
        paragraphs: [
          "Dữ liệu ẩn danh tổng hợp từ 180.000 tài khoản hoạt động trên hệ sinh thái MeMe Finance cho thấy sự bứt phá rõ rệt ở tất cả các nhóm tuổi sau 3 tháng áp dụng tự động hóa ngân sách.",
          "Cụ thể: nhóm 18–24 tuổi tăng tỷ lệ tiết kiệm từ 9% lên 20%; nhóm 25–30 tuổi tăng mạnh từ 12% lên 28%; nhóm 31–38 tuổi chạm mốc 30% và các gia đình trẻ nâng tỷ lệ dự phòng từ 11% lên 25%.",
        ],
        bullets: [
          "Nhóm thiết lập cảnh báo ở ngưỡng 80% ngân sách giảm được 64% nguy cơ thâm hụt cuối tháng.",
          "Nhóm trích tiền vào hũ tiết kiệm ngay ngày nhận lương duy trì kỷ luật cao gấp 3.2 lần so với nhóm đợi cuối tháng mới cất.",
          "Trung bình mỗi người dùng tích cực giữ lại được thêm 3.200.000 ₫ mỗi tháng mà không cần cắt giảm nhu cầu thiết yếu.",
        ],
      },
      {
        heading: "2. Quy tắc 50/30/20 kết hợp cảnh báo 80% hoạt động như thế nào?",
        paragraphs: [
          "Thay vì để tiền nằm chung một tài khoản thanh toán khiến tâm lý dễ chi quá tay vào giữa tháng, người dùng phân bổ thu nhập ròng ngay lập tức thành 3 rổ: 50% Thiết yếu, 30% Cá nhân và 20% Tiết kiệm.",
          "Khi bất kỳ nhóm nào chạm 80% hạn mức tháng, hệ thống gửi nhắc nhở nhẹ nhàng kèm số tiền tối đa nên chi mỗi ngày cho các ngày còn lại.",
        ],
        tip: "Gợi ý áp dụng ngay: Hãy bật cảnh báo 80% cho 2 danh mục biến động nhiều nhất của bạn (thường là Ăn uống ngoài và Mua sắm) trong phần Ngân sách.",
      },
      {
        heading: "3. Xu hướng dùng AI dự báo chi tiêu tháng tới",
        paragraphs: [
          "89% người dùng duy trì sau 6 tháng cho biết biểu đồ đối chiếu 6 tháng và dự báo tháng tiếp theo dựa trên EMA + Hồi quy tuyến tính giúp họ nhận diện sớm các tháng cao điểm (như lễ, Tết, mua sắm cuối năm) để chuẩn bị trước ngân sách.",
        ],
      },
    ],
    conclusion:
      "Tự động hóa là chìa khóa biến quyết tâm nhất thời thành thói quen tài chính bền vững. Chỉ cần thiết lập 1 lần theo quy tắc 50/30/20 và theo dõi đều đặn 3 phút mỗi ngày, tỷ lệ tích lũy của bạn sẽ cải thiện rõ rệt ngay từ quý đầu tiên.",
  },
  {
    id: "quy-tac-50-30-20-chia-luong-tu-dong",
    hot: "HOT • Đọc nhiều",
    category: "Quản lý ngân sách",
    title:
      'Quy tắc 50/30/20: Cách chia lương tự động để không còn "cháy túi" cuối tháng',
    excerpt:
      "Hướng dẫn từng bước thiết lập 3 rổ ngân sách thông minh trên Meme giúp 84% người mới cắt giảm chi tiêu cảm tính ngay trong tháng đầu tiên.",
    date: "19/11/2026",
    readTime: "6 phút đọc",
    views: "24.8K lượt xem",
    image: "quy-t-c-50-30-20-tr-n--ng-d-ng-meme.png",
    author: {
      name: "Hoàng Nam Trần",
      role: "Chuyên gia Hoạch định Ngân sách",
      initials: "HN",
      avatarClass: "bg-indigo-600 text-white",
    },
    badgeClass: "bg-sky-100 text-sky-700 border-sky-200",
    barColor: "bg-sky-500",
    heroGradient: "from-sky-500 via-blue-600 to-indigo-600",
    keyMetric: {
      label: "Hiệu quả tiết kiệm trung bình",
      value: "+4.200.000 ₫/tháng",
      progress: 84,
    },
    highlights: [
      { label: "Nhóm Nhu cầu thiết yếu (50%)", value: "50%", percent: 50, color: "bg-[#00a6f2]" },
      { label: "Nhóm Mong muốn cá nhân (30%)", value: "30%", percent: 30, color: "bg-[#00d8ff]" },
      { label: "Nhóm Tiết kiệm & Dự phòng (20%)", value: "20%", percent: 20, color: "bg-[#00e79a]" },
    ],
    sections: [
      {
        heading: "1. Bẫy tâm lý ngày nhận lương & cách chia lương ngược",
        paragraphs: [
          "Sai lầm phổ biến nhất của người đi làm là tiêu trước – tiết kiệm sau. Khi tài khoản vừa ting ting lương, chúng ta có xu hướng nới lỏng chi tiêu trong 10 ngày đầu và rơi vào cảnh thắt lưng buộc bụng ở tuần cuối tháng.",
          "Với quy tắc chia lương tự động 50/30/20, ngay trong ngày nhận lương bạn trích 20% vào hũ tiết kiệm trước, phần 50% cố định cho nhà cửa – ăn uống thiết yếu, và chỉ tiêu thoải mái trong trần 30% mong muốn cá nhân.",
        ],
      },
      {
        heading: "2. Thiết lập 3 rổ ngân sách chỉ trong 2 phút trên MeMe",
        paragraphs: [
          "Với mức lương 20.000.000 ₫/tháng làm ví dụ chuẩn, hạn mức từng rổ sẽ tự động được tính rõ ràng để bạn không bao giờ tiêu lẹm sang quỹ khác:",
        ],
        bullets: [
          "10.000.000 ₫ (50%) – Thiết yếu: Tiền nhà, điện nước, đi chợ, đi lại bắt buộc.",
          "6.000.000 ₫ (30%) – Cá nhân: Cà phê, tụ tập, giải trí, mua sắm nâng cao chất lượng sống.",
          "4.000.000 ₫ (20%) – Tiết kiệm: Quỹ dự phòng khẩn cấp, mục tiêu 100 triệu đầu tiên và đầu tư.",
        ],
        tip: "Mẹo thực tế: Nếu chi phí thuê nhà tại thành phố lớn đẩy nhóm thiết yếu lên 55%, hãy giữ nguyên 20% tiết kiệm và co nhẹ nhóm cá nhân về 25%.",
      },
    ],
    conclusion:
      "Khi ranh giới giữa tiền được phép tiêu và tiền tiết kiệm được tách bạch rõ ràng ngay từ đầu tháng, bạn có thể tận hưởng cuộc sống thoải mái trong phần 30% mà không còn cảm giác tội lỗi hay lo cháy túi cuối tháng.",
  },
  {
    id: "lo-trinh-tich-luy-100-trieu-dau-tien",
    hot: "HOT • Xu hướng",
    category: "Mẹo tiết kiệm",
    title:
      "Lộ trình tích lũy 100 triệu đầu tiên trong 18 tháng với thu nhập 18 triệu/tháng",
    excerpt:
      "Cách kết hợp hũ tiết kiệm tự động theo ngày và cắt giảm các khoản đăng ký định kỳ bị lãng quên giúp tăng tốc mục tiêu lên 35%.",
    date: "17/11/2026",
    readTime: "7 phút đọc",
    views: "19.2K lượt xem",
    image: "k--ho-ch-t-ch-l-y-100-tri-u---u-ti-n.png",
    author: {
      name: "Thảo Vy Lê",
      role: "Biên tập viên Tài chính Đời sống",
      initials: "TV",
      avatarClass: "bg-emerald-600 text-white",
    },
    badgeClass: "bg-emerald-100 text-emerald-700 border-emerald-200",
    barColor: "bg-emerald-500",
    heroGradient: "from-emerald-600 via-teal-600 to-sky-600",
    keyMetric: {
      label: "Tiến độ mẫu sau 12 tháng",
      value: "68.5M / 100M (68.5%)",
      progress: 68.5,
    },
    highlights: [
      { label: "Tiến độ mẫu sau 12 tháng", value: "68.5%", percent: 68.5, color: "bg-sky-500" },
      { label: "Mức trích tự động đều đặn", value: "5.5M/tháng", percent: 72, color: "bg-emerald-500" },
      { label: "Tăng tốc nhờ tối ưu chi cố định", value: "+35%", percent: 78, color: "bg-indigo-500" },
    ],
    sections: [
      {
        heading: "1. Chia nhỏ mục tiêu 100 triệu thành từng ngày để dễ hành động",
        paragraphs: [
          "Con số 100 triệu nghe có vẻ lớn nếu nhìn tổng thể, nhưng khi chia đều cho 18 tháng (khoảng 540 ngày), mức tích lũy cần thiết tương đương ~185.000 ₫/ngày hoặc ~5.550.000 ₫/tháng.",
          "Nếu tính thêm tiền thưởng quý, tháng lương thứ 13 hoặc lãi tiết kiệm định kỳ, cột mốc 68.5 triệu sau 12 tháng đầu tiên hoàn toàn nằm trong tầm tay với mức thu nhập 18 triệu/tháng.",
        ],
      },
      {
        heading: "2. 3 đòn bẩy rút ngắn thời gian về đích thêm 35%",
        paragraphs: [
          "Thay vì thắt chặt quá mức khiến dễ bỏ cuộc giữa chừng, hãy tập trung vào 3 đòn bẩy có tác động lớn nhất:",
        ],
        bullets: [
          "Tách tài khoản hũ 100M sang nơi sinh lời 5–6%/năm thay vì để tiền mặt không lãi suất.",
          "Rà soát và hủy toàn bộ gói thành viên tự gia hạn không dùng đến trong 30 ngày.",
          "Đẩy 50% mọi khoản thu phụ (thưởng dự án, hoàn tiền, bán đồ cũ) thẳng vào hũ mục tiêu.",
        ],
      },
    ],
    conclusion:
      "100 triệu đầu tiên luôn là cột mốc khó nhất vì bạn phải xây dựng đồng thời kỷ luật lẫn thói quen. Một khi vượt qua cột mốc này sau 18 tháng, những cột mốc 200M hay 500M tiếp theo sẽ đến nhanh hơn nhờ hiệu ứng lãi kép.",
  },
  {
    id: "meme-4-2-ban-phim-3-giay-va-dong-tien-6-thang",
    category: "Cập nhật Meme",
    title:
      "Meme 4.2: Ra mắt bàn phím ghi chép 3 giây & đối chiếu dòng tiền 6 tháng",
    excerpt:
      "Giảm 82% thao tác nhập liệu và tự động gợi ý đúng danh mục với độ chính xác 98%.",
    date: "15/11/2026",
    readTime: "4 phút đọc",
    views: "7.4K xem",
    image: "c-p-nh-t-meme-4-2.png",
    author: {
      name: "Đội ngũ Sản phẩm MeMe",
      role: "Product & Engineering",
      initials: "MP",
      avatarClass: "bg-violet-600 text-white",
    },
    badgeClass: "bg-violet-100 text-violet-700 border-violet-200",
    barColor: "bg-violet-500",
    heroGradient: "from-violet-600 via-indigo-600 to-sky-600",
    keyMetric: {
      label: "Giảm thao tác nhập liệu",
      value: "-82%",
      progress: 98,
    },
    highlights: [
      { label: "Độ chính xác gợi ý danh mục", value: "98%", percent: 98, color: "bg-sky-500" },
      { label: "Thời gian ghi xong 1 giao dịch", value: "3 giây", percent: 94, color: "bg-emerald-500" },
      { label: "Giảm số lần chạm màn hình", value: "-82%", percent: 82, color: "bg-violet-500" },
    ],
    sections: [
      {
        heading: "1. Ghi chép siêu tốc ngay tại quầy thanh toán trong 3 giây",
        paragraphs: [
          "Phiên bản Meme 4.2 thiết kế lại hoàn toàn luồng nhập liệu nhanh: chỉ cần gõ số tiền và vài chữ khóa (ví dụ '45k cafe'), bàn phím thông minh tự động nhận diện danh mục Cà phê & Đồ uống, chọn ví thanh toán gần nhất và điền ngày giờ tức thì.",
        ],
      },
      {
        heading: "2. Biểu đồ đối chiếu Thu – Chi 6 tháng trực quan & Dự báo AI",
        paragraphs: [
          "Ngay trên bảng điều khiển, người dùng xem được song song cột thu nhập – chi tiêu của 6 tháng liên tiếp cùng phần thặng dư ròng và công thức AI dự đoán chi tiêu tháng tới (EMA 60% + Hồi quy tuyến tính 40%).",
        ],
        bullets: [
          "Nút Hành động nhanh đồng bộ ở tất cả các trang trong khu vực người dùng.",
          "Nhập Excel/CSV hàng loạt kèm kiểm tra lỗi trực quan trước khi lưu.",
          "Tách biệt hoàn toàn danh mục chuẩn hệ thống và danh mục cá nhân tự tạo.",
        ],
      },
    ],
    conclusion:
      "Mọi nâng cấp trong Meme 4.2 đều hướng đến một mục tiêu duy nhất: khiến việc quản lý tài chính cá nhân trở nên nhẹ nhàng đến mức bạn luôn muốn mở app mỗi ngày.",
  },
  {
    id: "ma-hoa-zero-knowledge-aes-256-tai-chinh",
    category: "Bảo mật & Đa ví",
    title:
      "Hiểu đúng về mã hóa Zero-Knowledge & AES-256 khi dùng app tài chính",
    excerpt:
      "Tại sao chỉ mình bạn mới có khóa giải mã lịch sử giao dịch và số dư tài khoản của mình mà không ai khác có thể truy cập.",
    date: "12/11/2026",
    readTime: "5 phút đọc",
    views: "6.1K xem",
    image: "b-o-m-t-zero-knowledge-tr-n-meme.png",
    author: {
      name: "Quốc Bảo Phạm",
      role: "Kiến trúc sư Bảo mật Hệ thống",
      initials: "QB",
      avatarClass: "bg-cyan-700 text-white",
    },
    badgeClass: "bg-cyan-100 text-cyan-800 border-cyan-200",
    barColor: "bg-cyan-600",
    heroGradient: "from-slate-800 via-sky-800 to-cyan-700",
    keyMetric: {
      label: "Tiêu chuẩn bảo vệ dữ liệu",
      value: "AES-256 • TLS 1.3",
      progress: 100,
    },
    highlights: [
      { label: "Mã hóa lưu trữ chuẩn ngân hàng", value: "AES-256", percent: 100, color: "bg-sky-500" },
      { label: "Cách ly dữ liệu từng người dùng", value: "100%", percent: 100, color: "bg-emerald-500" },
      { label: "Chu kỳ sao lưu an toàn tự động", value: "6 giờ", percent: 90, color: "bg-cyan-500" },
    ],
    sections: [
      {
        heading: "1. Zero-Knowledge nghĩa là gì đối với dữ liệu tài chính cá nhân?",
        paragraphs: [
          "Trong kiến trúc bảo mật tôn trọng quyền riêng tư, thông tin nhạy cảm của người dùng được mã hóa ngay trên tầng truyền tải TLS 1.3 và lưu trữ bằng chuẩn AES-256 với phân quyền tách biệt tuyệt đối.",
          "Hệ thống không bao giờ yêu cầu mật khẩu ngân hàng gốc hay mã OTP giao dịch, và cam kết không chia sẻ dữ liệu chi tiêu của bạn cho bên thứ ba hay mạng lưới quảng cáo.",
        ],
      },
      {
        heading: "2. 3 nguyên tắc tự bảo vệ tài khoản dành cho người dùng",
        paragraphs: [
          "Bên cạnh lớp bảo vệ từ hạ tầng máy chủ, thói quen bảo mật cá nhân đóng vai trò quyết định:",
        ],
        bullets: [
          "Kích hoạt xác thực 2 lớp (2FA) ngay trong phần Cài đặt tài khoản.",
          "Không chia sẻ mã OTP hoặc mật khẩu cho bất kỳ ai tự xưng là nhân viên hỗ trợ.",
          "Xuất sao lưu dữ liệu định kỳ (CSV/Excel) hoặc yêu cầu xóa dữ liệu bất cứ lúc nào.",
        ],
      },
    ],
    conclusion:
      "Dữ liệu tài chính là tài sản riêng tư tối quan trọng. Lựa chọn nền tảng minh bạch về mã hóa và không bán dữ liệu quảng cáo là bước đầu tiên để an tâm tích lũy dài hạn.",
  },
  {
    id: "7-khoan-chi-tieu-vo-hinh-3-1-trieu",
    category: "Mẹo tiết kiệm",
    title:
      '7 khoản "chi tiêu vô hình" âm thầm ngốn 3.1 triệu/tháng và cách cắt giảm nhẹ nhàng',
    excerpt:
      "Phí giao hàng, gói app ít dùng và cà phê ngẫu hứng chiếm tới 18% tổng chi tiêu hàng tháng của nhân viên văn phòng.",
    date: "10/11/2026",
    readTime: "5 phút đọc",
    views: "9.8K xem",
    author: {
      name: "Thảo Vy Lê",
      role: "Biên tập viên Tài chính Đời sống",
      initials: "TV",
      avatarClass: "bg-emerald-600 text-white",
    },
    badgeClass: "bg-emerald-100 text-emerald-700 border-emerald-200",
    barColor: "bg-emerald-500",
    heroGradient: "from-emerald-600 via-teal-600 to-cyan-700",
    keyMetric: {
      label: "Số tiền thu hồi trung bình",
      value: "3.100.000 ₫/tháng",
      progress: 74,
    },
    highlights: [
      { label: "Đặt đồ ăn & phí ship nhỏ lẻ", value: "1.45M ₫", percent: 78, color: "bg-rose-400" },
      { label: "Gói thuê bao / app bị lãng quên", value: "620K ₫", percent: 48, color: "bg-amber-500" },
      { label: "Mua sắm cảm hứng lúc khuya", value: "1.03M ₫", percent: 62, color: "bg-sky-500" },
    ],
    sections: [
      {
        heading: "1. Những giao dịch dưới 50.000 ₫ nhưng lặp lại 25 lần mỗi tháng",
        paragraphs: [
          "Ít ai cảm thấy xót ví khi bấm đặt một đơn trà sữa 45.000 ₫ hay trả thêm 22.000 ₫ phí ship, nhưng cộng dồn sau 30 ngày, tổng số tiền rò rỉ thường vượt 3 triệu đồng — tương đương hơn 37 triệu đồng mỗi năm.",
          "Khi xem thống kê theo danh mục con trên MeMe, phần lớn nhân viên văn phòng bất ngờ vì chi phí giao đồ ăn và đồ uống vặt vượt cả tiền điện nước và đi lại cộng lại.",
        ],
      },
      {
        heading: "2. 4 bước cắt giảm nhẹ nhàng mà vẫn giữ nguyên niềm vui sống",
        paragraphs: [
          "Bạn không cần bỏ hoàn toàn cà phê hay mua sắm, chỉ cần áp dụng cơ chế kiểm soát thông minh:",
        ],
        bullets: [
          "Quy tắc 48 giờ: Chờ 2 ngày trước khi thanh toán bất kỳ món đồ không thiết yếu nào trên 300.000 ₫.",
          "Gom đơn mua sắm nhu yếu phẩm 1 lần/tuần để triệt tiêu phí giao hàng lặt vặt.",
          "Kiểm toán toàn bộ thẻ/ví điện tử vào ngày 1 hàng tháng để hủy các gói đăng ký ít dùng.",
          "Đặt ngân sách tuần riêng cho ăn vặt để vừa tận hưởng vừa nằm gọn trong kế hoạch.",
        ],
      },
    ],
    conclusion:
      "Giữ lại được 3.1 triệu đồng mỗi tháng từ các khoản chi vô hình giúp bạn tăng tốc quỹ tiết kiệm ngay lập tức mà chất lượng cuộc sống hàng ngày gần như không đổi.",
  },
  {
    id: "quan-ly-4-vi-ngan-hang-khong-lech-bao-cao",
    category: "Bảo mật & Đa ví",
    title:
      "Quản lý 4 ví ngân hàng & thẻ tín dụng trên 1 màn hình mà không lệch báo cáo",
    excerpt:
      "Hướng dẫn tách giao dịch chuyển tiền nội bộ và đặt lịch nhắc thanh toán sao kê thẻ tín dụng trước 3 ngày.",
    date: "06/11/2026",
    readTime: "5 phút đọc",
    views: "5.9K xem",
    author: {
      name: "Thanh Hương Đỗ",
      role: "Chuyên viên Hỗ trợ Sản phẩm",
      initials: "TH",
      avatarClass: "bg-sky-600 text-white",
    },
    badgeClass: "bg-sky-100 text-sky-700 border-sky-200",
    barColor: "bg-sky-500",
    heroGradient: "from-sky-600 via-cyan-600 to-blue-700",
    keyMetric: {
      label: "Độ chính xác đối soát đa ví",
      value: "100%",
      progress: 100,
    },
    highlights: [
      { label: "Độ chuẩn xác dòng tiền ròng", value: "100%", percent: 100, color: "bg-sky-500" },
      { label: "Nhắc hạn thanh toán thẻ tín dụng", value: "Trước 3 ngày", percent: 90, color: "bg-emerald-500" },
      { label: "Tổng hợp nguồn tiền trên 1 màn hình", value: "4+ ví", percent: 85, color: "bg-indigo-500" },
    ],
    sections: [
      {
        heading: "1. Tại sao rút tiền hoặc nạp ví điện tử lại làm tổng chi tiêu tăng ảo?",
        paragraphs: [
          "Khi bạn chuyển 2.000.000 ₫ từ tài khoản ngân hàng sang ví điện tử, rồi tiêu 500.000 ₫ từ ví đó, tổng tiền thực sự mất đi chỉ là 500.000 ₫. Nếu ghi cả giao dịch nạp ví là 'Chi tiêu', báo cáo tháng sẽ báo bạn tiêu tới 2.500.000 ₫.",
          "Việc tách riêng giao dịch luân chuyển nội bộ giúp bảo toàn tính chính xác của tổng tài sản ròng và không làm nhiễu biểu đồ phân tích AI.",
        ],
      },
      {
        heading: "2. Kiểm soát thẻ tín dụng an toàn, tránh lãi phạt trễ hạn",
        paragraphs: [
          "Thẻ tín dụng mang lại nhiều ưu đãi hoàn tiền nếu bạn thanh toán đủ dư nợ sao kê đúng hạn. Hãy tạo lịch giao dịch định kỳ nhắc thanh toán trước ngày đến hạn 3 ngày để không bao giờ bị tính phí chậm trả.",
        ],
        tip: "Mẹo hay: Dùng bộ lọc tìm kiếm theo danh mục & nguồn tiền mỗi cuối tuần để đối soát số dư ví thực tế chỉ trong 30 giây.",
      },
    ],
    conclusion:
      "Quản lý nhiều tài khoản ngân hàng và ví điện tử không hề phức tạp nếu bạn tách biệt luân chuyển nội bộ khỏi chi tiêu thật và theo dõi sao kê tập trung tại một nơi.",
  },
];

export function getBlogPostById(id?: string): BlogPost | undefined {
  if (!id) return undefined;
  return BLOG_POSTS.find((post) => post.id === id);
}
