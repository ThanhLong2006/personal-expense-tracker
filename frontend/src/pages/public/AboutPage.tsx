import { useState } from "react";
import type { ReactNode } from "react";
import { AnimatedBar, AnimatedTextNumber } from "../../components/common/ScrollMotion";
import {
  BellRing,
  Check,
  CheckCircle2,
  ChevronDown,
  Cloud,
  CreditCard,
  EyeOff,
  Fingerprint,
  Globe,
  Laptop,
  LockKeyhole,
  Menu,
  PieChart,
  ReceiptText,
  ShieldCheck,
  Smartphone,
  Sparkles,
  TrendingUp,
  Users,
  Wallet,
  X,
  Zap,
} from "lucide-react";

const navigation = [
  { label: "5 Tiêu chí", href: "#tieu-chi" },
  { label: "Vấn đề & Giải pháp", href: "#giai-phap" },
  { label: "Tính năng & Biểu đồ", href: "#tinh-nang" },
  { label: "Bảo mật", href: "#bao-mat" },
  { label: "Hỏi đáp", href: "#hoi-dap" },
];

const statistics = [
  {
    value: "120.450+",
    label: "Người dùng hoạt động",
    icon: Users,
    iconClass: "text-sky-600",
  },
  {
    value: "14.8 triệu",
    label: "Giao dịch ghi nhận/tháng",
    icon: ReceiptText,
    iconClass: "text-violet-600",
  },
  {
    value: "+28.5%",
    label: "Tiền tiết kiệm tăng thêm",
    icon: TrendingUp,
    iconClass: "text-emerald-600",
  },
  {
    value: "99.98%",
    label: "Uptime đồng bộ đám mây",
    icon: Cloud,
    iconClass: "text-amber-600",
  },
];

const criteria = [
  {
    icon: Zap,
    badge: "3s / giao dịch",
    title: "1. Ghi chép siêu tốc 3 giây",
    description:
      "Bàn phím số thông minh tự động gợi ý danh mục theo thói quen, giảm 82% số lần chạm màn hình so với nhập liệu truyền thống.",
    footer: "Tốc độ: 3s vs 12 phút/ngày",
    result: "Nhanh hơn 5x",
    iconClass: "bg-sky-100 text-sky-600",
    badgeClass: "border-sky-100 text-sky-700",
    span: "lg:col-span-4",
  },
  {
    icon: PieChart,
    badge: "12+ Biểu đồ động",
    title: "2. Trực quan hóa dòng tiền",
    description:
      "Chuyển đổi tức thì 100% số liệu thành biểu đồ tròn, cột và xu hướng với độ trễ phản hồi dưới 0.1 giây.",
    footer: "Tăng trưởng T11",
    result: "+23.5M ₫ (+18%)",
    iconClass: "bg-violet-100 text-violet-600",
    badgeClass: "border-violet-100 text-violet-700",
    span: "lg:col-span-4",
  },
  {
    icon: BellRing,
    badge: "Cảnh báo 80%",
    title: "3. Ngân sách tự động thông minh",
    description:
      "Phân bổ chuẩn 50/30/20 và nhắc nhở khi chạm 80% ngưỡng chi tiêu của bạn.",
    footer: "Thiết yếu 50% • Cá nhân 30%",
    result: "Tiết kiệm 20%",
    iconClass: "bg-amber-100 text-amber-600",
    badgeClass: "border-amber-100 text-amber-700",
    span: "lg:col-span-4",
  },
  {
    icon: ShieldCheck,
    badge: "256-bit E2EE",
    title: "4. Bảo mật chuẩn ngân hàng",
    description:
      "Mã hóa đầu cuối AES-256, không quảng cáo theo dõi và toàn quyền kiểm soát dữ liệu cá nhân.",
    footer: "ISO/IEC 27001 • Tier 3",
    result: "100% Riêng tư",
    iconClass: "bg-emerald-100 text-emerald-600",
    badgeClass: "border-emerald-100 text-emerald-700",
    span: "lg:col-span-5",
  },
  {
    icon: Cloud,
    badge: "Độ trễ < 0.5s",
    title: "5. Đồng bộ hóa đa thiết bị không giới hạn",
    description:
      "Hoạt động trên iOS, Android, Web và iPadOS. Ghi chép ngoại tuyến tới 30 ngày và tự động đồng bộ khi có mạng.",
    footer: "iOS 15+ • Android 10+ • Web App • iPadOS",
    result: "Offline 30 ngày",
    iconClass: "bg-indigo-100 text-indigo-600",
    badgeClass: "border-indigo-100 text-indigo-700",
    span: "lg:col-span-7",
  },
];

const comparison = [
  {
    old: true,
    title: "Ghi chép thủ công & Excel",
    subtitle: "Cách làm cũ tốn thời gian",
    badge: "85% bỏ cuộc",
    metrics: [
      ["12 phút", "Nhập liệu/ngày"],
      ["0", "Cảnh báo hạn mức"],
      ["14 ngày", "Thời gian duy trì"],
    ],
    details: [
      [
        "Quên ghi chép:",
        "Nhập tay nhiều bước khiến bạn dễ nản và bỏ sót khoản chi nhỏ lẻ.",
      ],
      [
        "Vượt ngân sách:",
        "Chỉ phát hiện thâm hụt khi tài khoản đã gần chạm đáy.",
      ],
      [
        "Excel bất tiện trên di động:",
        "Nhập liệu mất thời gian khi đang di chuyển.",
      ],
      [
        "Tích lũy bằng 0:",
        "Thiếu dữ liệu lịch sử để tính toán hạn mức tiết kiệm khả thi.",
      ],
    ],
    retention: "15%",
  },
  {
    old: false,
    title: "Giải pháp thông minh từ Meme",
    subtitle: "Tự động, trực quan & bền vững",
    badge: "94% duy trì",
    metrics: [
      ["3 giây", "Ghi 1 giao dịch"],
      ["24/7", "Giám sát hạn mức"],
      ["+28.5%", "Tăng tiền tiết kiệm"],
    ],
    details: [
      [
        "Nhập liệu 1 chạm:",
        "Giao diện tối ưu cho di động, ghi xong một khoản chi chỉ trong 3 giây.",
      ],
      [
        "Cảnh báo vượt ngưỡng tại 80%:",
        "Nhắc nhở tức thì giúp hạn chế chi tiêu quá tay.",
      ],
      [
        "Báo cáo trực quan:",
        "Tự động tổng hợp biểu đồ và tỷ lệ thặng dư ngay khi vừa nhập số.",
      ],
      [
        "Hũ mục tiêu chính xác từng ngày:",
        "Tính toán số tiền cần trích để đạt mục tiêu đúng hạn.",
      ],
    ],
    retention: "94%",
  },
];

const categories = [
  {
    name: "Ăn uống",
    detail: "42 GD",
    amount: "7.400.000 ₫",
    percent: 40,
    color: "bg-sky-500",
  },
  {
    name: "Nhà cửa",
    detail: "3 hóa đơn",
    amount: "4.625.000 ₫",
    percent: 25,
    color: "bg-blue-700",
  },
  {
    name: "Mua sắm",
    detail: "11 GD",
    amount: "3.700.000 ₫",
    percent: 20,
    color: "bg-emerald-500",
  },
  {
    name: "Di chuyển",
    detail: "18 GD",
    amount: "2.775.000 ₫",
    percent: 15,
    color: "bg-amber-500",
  },
];

const cashFlow = [
  { month: "T6", income: 32, expense: 21 },
  { month: "T7", income: 34, expense: 19 },
  { month: "T8", income: 36, expense: 22 },
  { month: "T9", income: 35, expense: 20 },
  { month: "T10", income: 39, expense: 21.1 },
  { month: "T11", income: 42, expense: 18.5 },
];

const budgets = [
  {
    name: "Ăn uống & Cà phê",
    used: "3.750.000 ₫",
    limit: "5.000.000 ₫",
    percent: 75,
    status: "An toàn",
    remaining: "Còn 1.250.000 ₫",
    color: "bg-sky-500",
  },
  {
    name: "Mua sắm & Thời trang",
    used: "2.760.000 ₫",
    limit: "3.000.000 ₫",
    percent: 92,
    status: "Vượt ngưỡng cảnh báo",
    remaining: "Còn 240.000 ₫",
    color: "bg-amber-500",
  },
  {
    name: "Giải trí & Thư giãn",
    used: "900.000 ₫",
    limit: "2.000.000 ₫",
    percent: 45,
    status: "Tối ưu",
    remaining: "Còn 1.100.000 ₫",
    color: "bg-emerald-500",
  },
];

const security = [
  {
    icon: LockKeyhole,
    label: "AES-256",
    iconClass: "bg-sky-50 text-sky-600",
    badgeClass: "bg-sky-50 text-sky-700",
    title: "Mã hóa đầu cuối",
    description:
      "Mọi giao dịch được mã hóa AES-256-GCM cả khi lưu trữ lẫn truyền tải qua mạng.",
  },
  {
    icon: Fingerprint,
    label: "Biometric",
    iconClass: "bg-violet-50 text-violet-600",
    badgeClass: "bg-violet-50 text-violet-700",
    title: "Khóa sinh trắc học",
    description:
      "Bảo vệ ứng dụng nhiều lớp bằng Face ID, vân tay và mã PIN độc lập ngay trên thiết bị.",
  },
  {
    icon: EyeOff,
    label: "Privacy",
    iconClass: "bg-amber-50 text-amber-600",
    badgeClass: "bg-amber-50 text-amber-700",
    title: "Chế độ ẩn số dư",
    description:
      "Làm mờ tức thì toàn bộ số tiền trên màn hình khi sử dụng ở nơi công cộng chỉ với 1 chạm.",
  },
  {
    icon: ShieldCheck,
    label: "Zero Ads",
    iconClass: "bg-emerald-50 text-emerald-600",
    badgeClass: "bg-emerald-50 text-emerald-700",
    title: "Toàn quyền dữ liệu",
    description:
      "Không quảng cáo, không theo dõi hành vi. Bạn có thể xuất hoặc xóa dữ liệu bất cứ lúc nào.",
  },
];

const faqs = [
  {
    question: "Phần mềm Meme có miễn phí sử dụng không?",
    answer:
      "Có! Meme cung cấp gói miễn phí trọn đời (Meme Free) với tính năng ghi chép thu chi, phân loại danh mục và biểu đồ phân tích cơ bản. Bạn có thể nâng cấp lên Meme Pro để sử dụng các tính năng chuyên sâu.",
  },
  {
    question: "Tôi có thể sử dụng Meme khi không có kết nối Internet không?",
    answer:
      "Bạn có thể tiếp tục ghi chép ngoại tuyến. Dữ liệu sẽ được đồng bộ khi thiết bị kết nối mạng trở lại.",
  },
  {
    question: "Dữ liệu của tôi có bị mất nếu đổi sang điện thoại mới không?",
    answer:
      "Dữ liệu đã đồng bộ có thể được truy cập lại khi bạn đăng nhập vào tài khoản trên thiết bị mới.",
  },
  {
    question:
      "Meme có truy cập hay chuyển tiền từ tài khoản ngân hàng của tôi không?",
    answer:
      "Meme giúp bạn theo dõi và phân tích chi tiêu; ứng dụng không tự thực hiện chuyển tiền từ tài khoản ngân hàng của bạn.",
  },
  {
    question: "Làm thế nào để bắt đầu sử dụng Meme?",
    answer:
      "Hãy tải ứng dụng, tạo tài khoản và bắt đầu ghi lại khoản thu hoặc chi đầu tiên của bạn.",
  },
];

const sectionTitle =
  "font-['Mulish',sans-serif] text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-[40px]";
const text = "text-[15px] leading-7 text-slate-600";
const container = "mx-auto w-full max-w-[1240px] px-5 sm:px-8";

function ProgressBar({
  value,
  color = "bg-sky-500",
}: {
  value: number;
  color?: string;
}) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
      <AnimatedBar
        percent={value}
        className={`h-full rounded-full ${color}`}
      />
    </div>
  );
}

function FeatureCopy({
  number,
  label,
  title,
  description,
  bullets = [],
}: {
  number: string;
  label: string;
  title: string;
  description: string;
  bullets?: string[];
}) {
  return (
    <div className="flex flex-col items-start gap-5">
      <div className="flex items-center gap-3">
        <span
          className={`flex h-10 w-10 items-center justify-center text-sm font-bold ${number === "01" ? "rounded-none bg-sky-200 text-sky-900" : "rounded-xl bg-sky-500 text-white"}`}
        >
          {number}
        </span>
        <span className="text-xs font-bold tracking-widest text-sky-600">
          {label}
        </span>
      </div>
      <h3 className="font-['Mulish',sans-serif] text-[28px] font-bold leading-tight tracking-tight text-slate-900 sm:text-[32px]">
        {title}
      </h3>
      <p className={text}>{description}</p>
      {bullets.length > 0 && (
        <ul className="space-y-3">
          {bullets.map((bullet) => (
            <li
              key={bullet}
              className="flex items-start gap-2.5 text-sm font-semibold text-slate-800"
            >
              <CheckCircle2 size={18} className="shrink-0 text-sky-500" />
              {bullet}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Panel({ children }: { children: ReactNode }) {
  return (
    <div className="min-w-0 rounded-[28px] border border-slate-200 bg-slate-50 p-3 shadow-lg shadow-slate-200/40 sm:p-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
        {children}
      </div>
    </div>
  );
}

export function AboutPage(): JSX.Element {

  const [openFaq, setOpenFaq] = useState<number | null>(0);

  function toggleFaq(index: number) {
    setOpenFaq(openFaq === index ? null : index);
  }

  return (
    <div
      id="top"
      className="min-h-screen overflow-x-hidden bg-white font-['Instrument_Sans',sans-serif] text-slate-900"
    >
      <main>
        <section
          aria-label="Banner minh họa quản lý tài chính"
          className="overflow-hidden bg-sky-50"
        >
          <img
            src="../../../image/banner-gioi-thieu.png"
            alt="Minh họa việc lập kế hoạch và theo dõi tài chính cá nhân"
            loading="lazy"
            className="h-[800px] w-full object-cover object-center sm:h-[500px] lg:h-[800px]"
          />
        </section>

        <section
          id="tieu-chi"
          className="scroll-mt-20 border-b border-slate-200 py-16"
        >
          <div className={container}>

<div className="grid grid-cols-2 gap-x-6 gap-y-7 border-b border-slate-100 px-4 pb-8 pt-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8 lg:px-7">
  {statistics.map((stat) => (
    <div
      key={stat.label}
      className="flex items-center gap-4 sm:gap-5"
    >
      <span
        className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-sky-100 sm:h-[72px] sm:w-[72px] ${stat.iconClass}`}
      >
        <stat.icon size={27} aria-hidden="true" />
      </span>

      <div className="min-w-0">
        <div className="font-['Mulish',sans-serif] text-xl font-extrabold leading-tight text-slate-900 sm:text-2xl">
          <AnimatedTextNumber text={stat.value} />
        </div>

        <div className="mt-1.5 text-xs font-medium leading-snug text-slate-500 sm:text-sm">
          {stat.label}
        </div>
      </div>
    </div>
  ))}
</div>

            <div className="mt-16 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <h2 className={sectionTitle}>
                5 Tiêu chí định hình
                <br />
                trải nghiệm <span className="text-sky-500">Meme</span>
              </h2>
              <p className={`${text} max-w-lg`}>
                Loại bỏ hoàn toàn sự rườm rà của sổ tay và Excel bằng 5 chuẩn
                mực thiết kế tài chính cá nhân thế hệ mới.
              </p>
            </div>
            

<div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">
  {criteria.map((item, index) => (
    <article
      key={item.title}
      className={`${item.span} group flex min-h-[235px] flex-col rounded-[24px] border border-slate-200/80 bg-[#FCFDFE] p-6 shadow-[0_2px_10px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-sky-200 hover:shadow-lg`}
    >
      <div className="flex items-center justify-between gap-3">
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${item.iconClass}`}
        >
          <item.icon size={20} strokeWidth={2.2} />
        </span>

        <span
          className={`rounded-full border border-current/10 bg-white px-3 py-1.5 text-[11px] font-bold ${item.badgeClass}`}
        >
          {item.badge}
        </span>
      </div>

      <h3 className="mt-5 text-base font-extrabold leading-snug tracking-tight text-slate-800 sm:text-[17px]">
        {item.title}
      </h3>

      <p className={`mt-2.5 flex-1 text-[13px] leading-[1.7] text-slate-500 ${text}`}>
        {item.description}
      </p>

      <div className="mt-5 border-t border-slate-100 pt-4">
        <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs">
          <span className="text-slate-500">{item.footer}</span>
          <strong className="shrink-0 font-bold text-sky-600">
            {item.result}
          </strong>
        </div>

        {index === 0 && (
          <div className="mt-3 h-[6px] w-full overflow-hidden rounded-full bg-slate-100">
            <div className="h-full w-[92%] rounded-full bg-gradient-to-r from-cyan-400 to-sky-500" />
          </div>
        )}

        {index === 1 && (
          <div className="mt-2 flex h-5 items-center justify-end">
            <svg viewBox="0 0 100 20" className="h-5 w-28" fill="none">
              <path
                d="M1 16 L17 12 L30 14 L45 7 L60 10 L76 3 L99 5"
                stroke="#22C55E"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        )}

        {index === 2 && (
          <div className="mt-3 flex h-[6px] w-full overflow-hidden rounded-full bg-slate-100">
            <div className="w-1/2 bg-sky-500" />
            <div className="w-[30%] bg-cyan-400" />
            <div className="flex-1 bg-emerald-400" />
          </div>
        )}
      </div>
    </article>
  ))}
</div>


          </div>
        </section>

        <section
          id="giai-phap"
          className="scroll-mt-20 border-b border-slate-200 bg-slate-50 py-16 sm:py-20"
        >
          <div className={container}>
            <div className="mx-auto max-w-3xl text-center">
              <h2 className={sectionTitle}>
                Chấm dứt tình trạng
                <br />
                &quot;hết tiền không rõ lý do&quot;
              </h2>
              <p className="mt-4 text-base leading-7 text-slate-600 sm:text-lg">
                So sánh trực diện giữa cách ghi chép thủ công truyền thống và
                quy trình tự động hóa trên Meme.
              </p>
            </div>
            
<div className="mt-10 grid items-stretch gap-7 lg:grid-cols-2">
  {comparison.map((item) => (
    <article
      key={item.title}
      className={`flex min-h-[520px] flex-col rounded-[30px] border bg-white p-7 shadow-sm transition-all duration-300 sm:p-9 ${
        item.old
          ? "border-slate-200 shadow-slate-100/80"
          : "border-sky-400 shadow-xl shadow-sky-100/70 ring-1 ring-sky-100"
      }`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${
              item.old
                ? "border border-rose-200 bg-rose-50 text-rose-500"
                : "border border-sky-200 bg-sky-100 text-sky-600"
            }`}
          >
            {item.old ? (
              <X size={22} strokeWidth={2.5} />
            ) : (
              <Check size={22} strokeWidth={2.5} />
            )}
          </span>

          <div>
            <h3 className="text-lg font-extrabold tracking-tight text-slate-800 sm:text-xl">
              {item.title}
            </h3>
            <p
              className={`mt-1 text-xs font-medium sm:text-sm ${
                item.old ? "text-rose-500" : "text-sky-600"
              }`}
            >
              {item.subtitle}
            </p>
          </div>
        </div>

        <span
          className={`rounded-full border px-3.5 py-1.5 text-xs font-bold ${
            item.old
              ? "border-rose-100 bg-rose-50 text-rose-600"
              : "border-sky-100 bg-sky-50 text-sky-700"
          }`}
        >
          {item.badge}
        </span>
      </div>

      {/* Metrics */}
      <div
        className={`my-8 grid grid-cols-3 gap-3 rounded-2xl border p-5 sm:p-6 ${
          item.old
            ? "border-slate-200 bg-slate-50/80"
            : "border-sky-200 bg-sky-50/40"
        }`}
      >
        {item.metrics.map(([value, label]) => (
          <div key={label} className="text-center">
            <strong
              className={`block text-xl font-extrabold sm:text-2xl ${
                item.old ? "text-rose-600" : "text-sky-600"
              }`}
            >
              <AnimatedTextNumber text={value} />
            </strong>
            <span className="mt-1 block text-[11px] font-medium leading-relaxed text-slate-500 sm:text-xs">
              {label}
            </span>
          </div>
        ))}
      </div>

      {/* Details */}
      <ul className="flex-1 space-y-5">
        {item.details.map(([title, description]) => (
          <li
            key={title}
            className="flex gap-3 text-sm leading-7 text-slate-600 sm:text-[15px]"
          >
            <span
              className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                item.old
                  ? "bg-rose-50 text-rose-500"
                  : "bg-sky-50 text-sky-600"
              }`}
            >
              {item.old ? (
                <X size={13} strokeWidth={2.5} />
              ) : (
                <Check size={13} strokeWidth={2.5} />
              )}
            </span>

            <span>
              <strong className="font-bold text-slate-800">
                {title}
              </strong>{" "}
              {description}
            </span>
          </li>
        ))}
      </ul>

      {/* Retention */}
      <div
        className={`mt-8 border-t pt-5 ${
          item.old ? "border-slate-100" : "border-sky-100"
        }`}
      >
        <div className="mb-3 flex items-center justify-between gap-2 text-xs sm:text-sm">
          <span className="text-slate-500">
            Tỷ lệ duy trì sau 6 tháng
          </span>
          <strong
            className={`font-extrabold ${
              item.old ? "text-rose-600" : "text-sky-600"
            }`}
          >
            {item.retention}
          </strong>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <ProgressBar
            value={parseInt(item.retention)}
            color={item.old ? "bg-rose-400" : "bg-sky-500"}
          />
        </div>
      </div>
    </article>
  ))}
</div>

          </div>
        </section>

        

<section
  id="tinh-nang"
  className="scroll-mt-20 overflow-hidden border-b border-slate-100 bg-white py-20 sm:py-24 lg:py-28"
>
  <div className="mx-auto w-full max-w-[1400px] px-5 sm:px-8 lg:px-10">

    {/* TIÊU ĐỀ CHÍNH */}
    <div className="mx-auto max-w-4xl text-center">
      <h2 className={`${sectionTitle} !text-3xl font-semibold leading-tight tracking-tight text-slate-800 sm:!text-4xl lg:!text-5xl`}>
        Tính năng nổi bật với
        <br />
        <span className="text-sky-500">
          biểu đồ & số liệu
        </span>{" "}
        rõ ràng
      </h2>

      <p className="mx-auto mt-5 max-w-3xl text-[15px] font-normal leading-7 text-slate-500 sm:text-base sm:leading-8">
        Mọi con số thu chi đều được chuyển hóa thành biểu đồ trực quan,
        có chú thích, tỷ lệ phần trăm và xu hướng biến động cụ thể.
      </p>
    </div>

    {/* BA KHU VỰC TÍNH NĂNG */}
    <div className="mt-20 space-y-24 lg:mt-24 lg:space-y-28">

      {/* ========================================= */}
      {/* TÍNH NĂNG 01 */}
      {/* ========================================= */}

      <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">

        {/* NỘI DUNG TRÁI */}
        <div className="lg:col-span-5">
          <div className="max-w-xl">

            <div className="mb-5 flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500 text-sm font-semibold text-white shadow-md shadow-sky-100">
                01
              </span>
              <span className="text-xs font-semibold tracking-wider text-sky-600 sm:text-sm">
                PHÂN BỔ DANH MỤC
              </span>
            </div>

            <h3 className="text-2xl font-semibold leading-snug tracking-tight text-slate-800 sm:text-3xl">
              Nhận diện chính xác từng đồng chi tiêu theo tỷ trọng
            </h3>

            <p className="mt-5 text-[15px] leading-7 text-slate-500 sm:text-base sm:leading-8">
              Meme tự động phân loại mọi khoản chi vào các nhóm chuẩn hóa
              và tính toán tỷ lệ phần trăm so với tháng trước, giúp bạn
              phát hiện ngay khoản chi bất thường.
            </p>

            <div className="mt-7 grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4 sm:p-5">
                <strong className="block text-xl font-semibold text-sky-600 sm:text-2xl">
                  15+
                </strong>
                <span className="mt-2 block text-xs leading-5 text-slate-500 sm:text-sm">
                  Danh mục thống kê
                </span>
              </div>

              <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4 sm:p-5">
                <strong className="block text-xl font-semibold text-emerald-500 sm:text-2xl">
                  -12.4%
                </strong>
                <span className="mt-2 block text-xs leading-5 text-slate-500 sm:text-sm">
                  Biến động chi tiêu
                </span>
              </div>
            </div>

          </div>
        </div>

        {/* BIỂU ĐỒ TRÒN BÊN PHẢI */}
        <div className="lg:col-span-7">
          <div className="rounded-[26px] border border-slate-200 bg-white p-5 shadow-[0_6px_25px_rgba(15,23,42,0.045)] sm:p-7 lg:p-8">

            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
              <div>
                <h4 className="text-base font-semibold text-slate-800 sm:text-lg">
                  Cơ cấu chi tiêu tháng 11/2026
                </h4>
                <p className="mt-1.5 text-sm text-slate-500">
                  74 giao dịch • TB ngày: 616.600 ₫
                </p>
              </div>

              <div className="text-left sm:text-right">
                <strong className="block text-xl font-semibold text-slate-800 sm:text-2xl">
                  <AnimatedTextNumber text="18.500.000 ₫" />
                </strong>
                <span className="mt-1 block text-xs font-medium text-sky-600 sm:text-sm">
                  Tổng chi thực tế
                </span>
              </div>
            </div>

            <div className="grid items-center gap-8 py-8 sm:grid-cols-[210px_1fr] lg:grid-cols-[225px_1fr]">

              {/* VÒNG TRÒN */}
              <div
                className="mx-auto flex h-48 w-48 items-center justify-center rounded-full"
                style={{
                  background:
                    "conic-gradient(#0EA5E9 0% 40%, #1D4ED8 40% 65%, #10B981 65% 85%, #F59E0B 85% 100%)",
                }}
              >
                <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full bg-white shadow-inner">
                  <span className="text-xs text-slate-500">
                    74 giao dịch
                  </span>
                  <strong className="mt-1 text-2xl font-semibold text-slate-800">
                    <AnimatedTextNumber text="18.5M" />
                  </strong>
                  <span className="mt-1 text-xs font-medium text-emerald-600">
                    <AnimatedTextNumber text="-12.4%" />
                  </span>
                </div>
              </div>

              {/* CHÚ THÍCH */}
              <div className="space-y-5">
                {categories.map((category) => (
                  <div key={category.name}>
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                      <span className="flex items-center gap-2">
                        <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${category.color}`} />
                        <span className="font-medium text-slate-700">
                          {category.name}
                        </span>
                        <span className="text-slate-400">
                          ({category.detail})
                        </span>
                      </span>

                      <span className="font-medium text-slate-700">
                        <AnimatedTextNumber text={category.amount} />{" "}
                        <span className="text-sky-600">
                          ({category.percent}%)
                        </span>
                      </span>
                    </div>

                    <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                      <ProgressBar
                        value={category.percent}
                        color={category.color}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-slate-100 pt-5 text-xs leading-6 text-slate-500 sm:text-sm">
              Biến động so với tháng 10:{" "}
              <strong className="font-medium text-emerald-600">
                Ăn uống -8.2% • Mua sắm -24.0%
              </strong>
            </div>

          </div>
        </div>
      </div>


      {/* ========================================= */}
      {/* TÍNH NĂNG 02 */}
      {/* ========================================= */}

      <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">

        {/* BIỂU ĐỒ BÊN TRÁI */}
        <div className="order-2 lg:order-1 lg:col-span-7">
          <div className="rounded-[26px] border border-slate-200 bg-white p-5 shadow-[0_6px_25px_rgba(15,23,42,0.045)] sm:p-7 lg:p-8">

            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
              <div>
                <h4 className="text-base font-semibold text-slate-800 sm:text-lg">
                  Dòng tiền Thu – Chi 6 tháng gần nhất
                </h4>
                <p className="mt-1.5 text-sm text-slate-500">
                  Đơn vị: Triệu VNĐ (T6 – T11/2026)
                </p>
              </div>

              <div className="flex flex-wrap gap-4 text-xs font-medium text-slate-600 sm:text-sm">
                <span className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-sm bg-[#23FF01]" />
                  Thu nhập
                </span>
                <span className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-sm bg-[#FF0004]" />
                  Chi tiêu
                </span>
              </div>
            </div>

            {/* BIỂU ĐỒ CỘT */}
            <div className="mt-8 grid h-64 grid-cols-6 gap-3 border-b border-slate-100 sm:gap-5 lg:h-72">
              {cashFlow.map((item, idx) => (
                <div
                  key={item.month}
                  className="flex min-w-0 flex-col items-center justify-end"
                >
                  <div className="flex h-full items-end gap-1.5 sm:gap-2">
                    <AnimatedBar
                      direction="vertical"
                      percent={(item.income / 45) * 100}
                      delay={idx * 0.06}
                      className="w-4 rounded-t-md bg-[#23FF01] sm:w-6"
                    />
                    <AnimatedBar
                      direction="vertical"
                      percent={(item.expense / 45) * 100}
                      delay={idx * 0.06 + 0.08}
                      className="w-4 rounded-t-md bg-[#FF0004] sm:w-6"
                    />
                  </div>

                  <span className="py-3 text-xs font-medium text-slate-500 sm:text-sm">
                    {item.month}
                  </span>
                </div>
              ))}
            </div>

            {/* SỐ LIỆU TỔNG HỢP */}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
              {[
                ["Tổng thu 6 tháng", "218.0M ₫"],
                ["Tổng chi 6 tháng", "121.6M ₫"],
                ["Tích lũy ròng 6T", "+96.4M ₫"],
                ["Thặng dư T11", "+23.5M ₫"],
              ].map(([label, value], index) => (
                <div
                  key={label}
                  className={`rounded-xl border p-4 ${
                    index >= 2
                      ? "border-sky-100 bg-sky-50/60"
                      : "border-slate-100 bg-slate-50"
                  }`}
                >
                  <span className="block text-xs leading-5 text-slate-500">
                    {label}
                  </span>
                  <strong className="mt-2 block text-base font-semibold text-slate-800 sm:text-lg">
                    <AnimatedTextNumber text={value} />
                  </strong>
                </div>
              ))}
            </div>

          </div>
        </div>

        {/* NỘI DUNG BÊN PHẢI */}
        <div className="order-1 lg:order-2 lg:col-span-5">
          <div className="max-w-xl">

            <div className="mb-5 flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500 text-sm font-semibold text-white shadow-md shadow-sky-100">
                02
              </span>
              <span className="text-xs font-semibold tracking-wider text-sky-600 sm:text-sm">
                DÒNG TIỀN & THẶNG DƯ
              </span>
            </div>

            <h3 className="text-2xl font-semibold leading-snug tracking-tight text-slate-800 sm:text-3xl">
              Theo dõi dòng tiền 6 tháng & tỷ lệ tiết kiệm ròng
            </h3>

            <p className="mt-5 text-[15px] leading-7 text-slate-500 sm:text-base sm:leading-8">
              Đối chiếu trực tiếp thu nhập và chi tiêu qua từng tháng.
              Meme tự động tính toán phần thặng dư còn lại để bạn biết
              chính xác tốc độ tăng trưởng tài sản cá nhân.
            </p>

            <div className="mt-7 space-y-4">
              {[
                "Báo cáo tự động theo tuần, tháng, quý & năm",
                "Xuất dữ liệu tức thì ra CSV, Excel hoặc PDF",
              ].map((bullet) => (
                <div key={bullet} className="flex items-start gap-3">
                  <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-50 text-sky-600">
                    <Check size={13} strokeWidth={2} />
                  </span>
                  <span className="text-[15px] leading-7 text-slate-600">
                    {bullet}
                  </span>
                </div>
              ))}
            </div>

          </div>
        </div>
      </div>


      {/* ========================================= */}
      {/* TÍNH NĂNG 03 */}
      {/* ========================================= */}

      <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">

        {/* NỘI DUNG BÊN TRÁI */}
        <div className="lg:col-span-5">
          <div className="max-w-xl">

            <div className="mb-5 flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500 text-sm font-semibold text-white shadow-md shadow-sky-100">
                03
              </span>
              <span className="text-xs font-semibold tracking-wider text-sky-600 sm:text-sm">
                KIỂM SOÁT HẠN MỨC
              </span>
            </div>

            <h3 className="text-2xl font-semibold leading-snug tracking-tight text-slate-800 sm:text-3xl">
              Thiết lập ngân sách & cảnh báo vượt trần kịp thời
            </h3>

            <p className="mt-5 text-[15px] leading-7 text-slate-500 sm:text-base sm:leading-8">
              Đặt trần chi tiêu cho từng danh mục thiết yếu. Thanh tiến độ
              hiển thị chính xác số tiền đã tiêu, mức trần cảnh báo 80%
              và hạn mức bình quân còn được phép tiêu mỗi ngày.
            </p>

            <div className="mt-7 space-y-4">
              {[
                "Hỗ trợ quy tắc 50/30/20 và 6 hũ tài chính",
                "Tự động tính số tiền tối đa nên chi mỗi ngày",
              ].map((bullet) => (
                <div key={bullet} className="flex items-start gap-3">
                  <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-50 text-sky-600">
                    <Check size={13} strokeWidth={2} />
                  </span>
                  <span className="text-[15px] leading-7 text-slate-600">
                    {bullet}
                  </span>
                </div>
              ))}
            </div>

          </div>
        </div>

        {/* BIỂU ĐỒ NGÂN SÁCH BÊN PHẢI */}
        <div className="lg:col-span-7">
          <div className="rounded-[26px] border border-slate-200 bg-white p-5 shadow-[0_6px_25px_rgba(15,23,42,0.045)] sm:p-7 lg:p-8">

            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
              <div>
                <h4 className="text-base font-semibold text-slate-800 sm:text-lg">
                  Hạn mức ngân sách tháng 11
                </h4>
                <p className="mt-1.5 text-sm text-slate-500">
                  Tổng đã dùng: 7.410.000 ₫ / 10.000.000 ₫ (74.1%)
                </p>
              </div>

              <span className="rounded-full border border-sky-100 bg-sky-50 px-3 py-1.5 text-xs font-medium text-sky-700">
                Còn 9 ngày • ~287k/ngày
              </span>
            </div>

            {/* CÁC DANH MỤC NGÂN SÁCH */}
            <div className="space-y-6 py-7">
              {budgets.map((budget) => (
                <div key={budget.name}>
                  <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="font-medium text-slate-700">
                      {budget.name}
                    </span>

                    <span className="text-slate-500">
                      <strong className="font-semibold text-slate-800">
                        <AnimatedTextNumber text={budget.used} />
                      </strong>{" "}
                      / {budget.limit}
                    </span>
                  </div>

                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <ProgressBar
                      value={budget.percent}
                      color={budget.color}
                    />
                  </div>

                  <div className="mt-2.5 flex flex-wrap justify-between gap-2 text-xs">
                    <strong
                      className={
                        budget.percent > 80
                          ? "font-medium text-amber-600"
                          : budget.percent <= 50
                            ? "font-medium text-emerald-600"
                            : "font-medium text-sky-600"
                      }
                    >
                      <AnimatedTextNumber text={`${budget.percent}%`} /> ({budget.status})
                    </strong>

                    <span className="text-slate-500">
                      {budget.remaining}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* TIẾN ĐỘ MỤC TIÊU */}
            <div className="border-t border-slate-100 pt-6">

              <div className="flex flex-wrap items-center justify-between gap-3">
                <strong className="text-sm font-semibold tracking-wide text-sky-700">
                  TIẾN ĐỘ HŨ MỤC TIÊU
                </strong>

                <span className="text-xs text-slate-500 sm:text-sm">
                  Tổng tích lũy:{" "}
                  <strong className="font-semibold text-slate-800">
                    <AnimatedTextNumber text="92.5M ₫" />
                  </strong>
                </span>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {[
                  ["Quỹ dự phòng 6 tháng", "76%", "68.5M / 90.0M ₫"],
                  ["Du lịch Nhật Bản", "69%", "24.0M / 35.0M ₫"],
                ].map(([name, percent, amount]) => (
                  <div
                    key={name}
                    className="rounded-xl border border-slate-100 bg-slate-50 p-4"
                  >
                    <div className="mb-2.5 flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-slate-700">
                        {name}
                      </span>
                      <span className="font-semibold text-sky-600">
                        <AnimatedTextNumber text={percent} />
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                      <ProgressBar value={parseInt(percent)} />
                    </div>

                    <p className="mt-2.5 text-xs text-slate-500">
                      {amount}
                    </p>
                  </div>
                ))}
              </div>

            </div>
          </div>
        </div>
      </div>

    </div>
  </div>
</section>



        <section
          id="bao-mat"
          className="scroll-mt-20 border-b border-slate-200 bg-slate-50 py-16 sm:py-20"
        >
          <div className={container}>
            <div className="mx-auto max-w-3xl text-center">
              <h2 className={sectionTitle}>
                An toàn tuyệt đối &amp; Tôn trọng quyền riêng tư
              </h2>
              <p className="mt-4 text-base leading-7 text-slate-600 sm:text-lg">
                Dữ liệu tài chính thuộc toàn quyền sở hữu của bạn. Meme nói
                KHÔNG với quảng cáo và mua bán thông tin cá nhân.
              </p>
            </div>
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {security.map((item) => (
                <article
                  key={item.label}
                  className="rounded-[28px] border border-slate-200 bg-white p-6"
                >
                  <div className="flex items-center justify-between">
                    <span className={`rounded-2xl p-3 ${item.iconClass}`}>
                      <item.icon size={24} />
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${item.badgeClass}`}
                    >
                      {item.label}
                    </span>
                  </div>
                  <h3 className="mt-6 text-lg font-bold">{item.title}</h3>
                  <p className={`mt-2 ${text}`}>{item.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="hoi-dap" className="scroll-mt-20 py-16 sm:py-20">
          <div className="mx-auto max-w-[920px] px-5 sm:px-8">
            <div className="text-center">
              <h2 className={sectionTitle}>Câu hỏi thường gặp về Meme</h2>
              <p className="mt-4 text-base leading-7 text-slate-600 sm:text-lg">
                Mọi thông tin quan trọng trước khi bạn bắt đầu quản lý tài chính
                cùng Meme.
              </p>
            </div>
            <div className="mt-12 space-y-3">
              {faqs.map((item, index) => (
                <div
                  key={item.question}
                  className={`rounded-2xl border px-5 sm:px-6 ${openFaq === index ? "border-sky-300 bg-sky-50/40" : "border-slate-200 bg-white"}`}
                >
                  <button
                    type="button"
                    onClick={() => toggleFaq(index)}
                    aria-expanded={openFaq === index}
                    aria-controls={`faq-answer-${index}`}
                    className="flex w-full items-center justify-between gap-4 py-5 text-left font-bold"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      size={20}
                      className={`shrink-0 text-slate-500 transition-transform ${openFaq === index ? "rotate-180" : ""}`}
                    />
                  </button>
                  <div
                    id={`faq-answer-${index}`}
                    hidden={openFaq !== index}
                    className="border-t border-sky-100 pb-5 pt-4 text-sm leading-7 text-slate-600"
                  >
                    {item.answer}
                  </div>
                </div>
              ))}
            </div>
            <aside className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-center text-sm text-slate-600">
              Bạn vẫn còn câu hỏi khác?{" "}
              <span className="font-bold text-sky-700">
                Liên hệ đội ngũ hỗ trợ Meme 24/7
              </span>
            </aside>
          </div>
        </section>
      </main>
    </div>
  );
}
export default AboutPage;
