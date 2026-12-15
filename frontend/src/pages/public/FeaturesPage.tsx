import type { ComponentProps } from "react";
import { motion } from "framer-motion";
import { AnimatedBar, AnimatedTextNumber } from "../../components/common/ScrollMotion";

type DivProps = ComponentProps<"div">;

const Card = ({ className, ...props }: DivProps): JSX.Element => (
  <div className={className} {...props} />
);

const CardContent = ({ className, ...props }: DivProps): JSX.Element => (
  <div className={className} {...props} />
);

const CardHeader = ({ className, ...props }: DivProps): JSX.Element => (
  <div className={className} {...props} />
);

const CardTitle = ({ className, ...props }: DivProps): JSX.Element => (
  <div
    className={`font-semibold tracking-tight ${className ?? ""}`}
    {...props}
  />
);

const Badge = ({
  className,
  ...props
}: ComponentProps<"span">): JSX.Element => (
  <span
    className={`inline-flex items-center transition-colors ${className ?? ""}`}
    {...props}
  />
);

const navigationItems = [
  { label: "Ghi chép 3s", active: false },
  { label: "Phân loại", active: true },
  { label: "Đa ví", active: false },
  { label: "Ngân sách", active: false },
  { label: "Bảo mật & Đồng bộ", active: false },
];

const summaryStats = [
  {
    value: "3s",
    label: "Mỗi giao dịch",
    valueClassName: "text-[#06a6ff]",
    cardClassName: "bg-[#f0f9ffb2] border-sky-200",
    labelClassName: "text-slate-600",
  },
  {
    value: "82%",
    label: "Giảm thao tác",
    valueClassName: "text-slate-900",
    cardClassName: "bg-[#f0f9ffb2] border-sky-200",
    labelClassName: "text-slate-600",
  },
  {
    value: "98%",
    label: "Gợi ý chính xác",
    valueClassName: "text-[#3dea34]",
    cardClassName: "bg-emerald-50 border-emerald-200",
    labelClassName: "text-emerald-800",
  },
];

const transactionSteps = [
  {
    step: "Bước 1 • 1.0s",
    value: "45.000 ₫",
    description: (
      <>
        Gõ số tiền bằng bàn phím
        <br />
        lớn
      </>
    ),
    className: "bg-[#f0f9ffcc] border-sky-200",
    valueClassName: "text-xl text-slate-900",
  },
  {
    step: "Bước 2 • 1.2s",
    icon: "https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/container-19.svg",
    value: "Ăn uống",
    description: "Tự động gợi ý (98%)",
    className: "bg-[#f0f9ffcc] border-sky-200",
    valueClassName: "text-base text-slate-900",
    descriptionClassName: "font-semibold text-[#00c08a]",
  },
  {
    step: "Bước 3 • 0.8s",
    icon: "https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/container-23.svg",
    value: "Techcombank",
    description: "Lưu & cập nhật số dư",
    className: "bg-[#f0f9ff66] border-[#bae6fdb2]",
    valueClassName: "text-base text-slate-900",
  },
];

const comparisonRows = [
  {
    label: "Meme (Ghi nhanh 1 chạm)",
    time: "3 giây",
    labelClassName: "font-bold text-sky-700",
    barClassName:
      "w-[10%] rounded-full bg-[linear-gradient(90deg,rgba(14,165,233,1)_0%,rgba(56,189,248,1)_100%)]",
    trackClassName: "bg-[#e0f2feb2]",
  },
  {
    label: "Ứng dụng ghi chép truyền thống",
    time: "25 giây",
    labelClassName: "font-medium text-slate-600",
    barClassName: "w-[45%] rounded-full bg-slate-300",
    trackClassName: "bg-slate-100",
  },
  {
    label: "Bảng tính Excel trên điện thoại",
    time: "55 giây",
    labelClassName: "font-medium text-slate-600",
    barClassName: "w-[95%] rounded-full bg-slate-400",
    trackClassName: "bg-slate-100",
  },
];

const accounts = [
  {
    name: "Techcombank",
    description: "Tài khoản chính",
    amount: (
      <>
        48.200.000
        <br />₫
      </>
    ),
    percentage: "88.0%",
    icon: "https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/background-shadow.svg",
    alt: "Background shadow",
    cardClassName: "border-sky-200 bg-[#f0f9ffcc]",
    amountClassName: "text-sky-700",
    accountClassName: "pl-3.5 pr-[6.65px] py-4",
  },
  {
    name: "Ví tiền mặt",
    description: (
      <>
        Chi tiêu hàng
        <br />
        ngày
      </>
    ),
    amount: (
      <>
        3.450.000
        <br />₫
      </>
    ),
    percentage: "6.4%",
    icon: "https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/background-border.svg",
    alt: "Background border",
    cardClassName: "border-sky-100 bg-[#f0f9ff66]",
    amountClassName: "text-slate-900",
    accountClassName: "p-4",
  },
  {
    name: "Ví MoMo",
    description: "Hóa đơn & Grab",
    amount: "2.180.000 ₫",
    percentage: "4.0%",
    icon: "https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/background-border-1.svg",
    alt: "Background border",
    cardClassName: "border-sky-100 bg-[#f0f9ff66]",
    amountClassName: "text-slate-900",
    accountClassName: "p-4",
  },
  {
    name: (
      <>
        Thẻ tín dụng
        <br />
        VIB
      </>
    ),
    description: "Hạn mức 50M",
    amount: (
      <>
        -4.650.000
        <br />₫
      </>
    ),
    percentage: "Sao kê 25/11",
    icon: "https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/background-2.svg",
    alt: "Background",
    cardClassName: "border-amber-200 bg-[#fffbeb80]",
    amountClassName: "text-[#ff7521]",
    percentageClassName: "text-[#ff7521]",
    descriptionClassName: "text-[#ff7521]",
    accountClassName: "p-4",
  },
];

const walletFeatures = [
  "Tự động tính tổng tài sản ròng (Net Worth) tức thì",
  "Nhắc lịch thanh toán dư nợ thẻ tín dụng trước 3 ngày",
  "Hỗ trợ ví chung cho gia đình hoặc nhóm du lịch",
];

type BudgetItem = {
  icon: string;
  title: string;
  spent: string;
  limit: string;
  percentage: string;
  status: string;
  remaining: string;
  progress: string;
  progressClass: string;
  statusClass: string;
  warning?: boolean;
};

type SavingsGoal = {
  icon: string;
  title: string;
  percentage: string;
  current: string;
  target: string;
  detail: string;
  progress: string;
  progressClass: string;
  detailClass: string;
};

const budgetItems: BudgetItem[] = [
  {
    icon: "https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/container-1.svg",
    title: "Ăn uống & Cà phê",
    spent: "3.750.000 ₫",
    limit: "5.000.000 ₫",
    percentage: "75%",
    status: "75% (An toàn)",
    remaining: "Còn 1.250.000 ₫ (~138k/ngày)",
    progress: "75%",
    progressClass:
      "bg-[linear-gradient(90deg,rgba(14,165,233,1)_0%,rgba(56,189,248,1)_100%)]",
    statusClass: "text-sky-700",
  },
  {
    icon: "https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/container-3.svg",
    title: "Mua sắm & Thời trang",
    spent: "2.760.000 ₫",
    limit: "3.000.000 ₫",
    percentage: "92%",
    status: "92% — Vượt ngưỡng cảnh báo 80%",
    remaining: "Còn 240.000 ₫",
    progress: "92%",
    progressClass: "bg-[#ffa843]",
    statusClass: "text-[#ffa843]",
    warning: true,
  },
  {
    icon: "https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/container-4.svg",
    title: "Giải trí & Thư giãn",
    spent: "900.000 ₫",
    limit: "2.000.000 ₫",
    percentage: "45%",
    status: "45% (Tối ưu)",
    remaining: "Còn 1.100.000 ₫ (~122k/ngày)",
    progress: "45%",
    progressClass: "bg-[#00ea9c]",
    statusClass: "text-[#00ea9c]",
  },
];

const savingsGoals: SavingsGoal[] = [
  {
    icon: "https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/container-2.svg",
    title: "Quỹ dự phòng 6 tháng",
    percentage: "76%",
    current: "68.500.000 ₫",
    target: "90.000.000 ₫",
    detail: "Đạt mục tiêu: T04/2027",
    progress: "76%",
    progressClass:
      "bg-[linear-gradient(90deg,rgba(14,165,233,1)_0%,rgba(56,189,248,1)_100%)]",
    detailClass: "text-sky-700",
  },
  {
    icon: "https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/container-22.svg",
    title: "Du lịch Nhật Bản",
    percentage: "69%",
    current: "24.000.000 ₫",
    target: "35.000.000 ₫",
    detail: "Còn 11.000.000 ₫",
    progress: "69%",
    progressClass: "bg-emerald-500",
    detailClass: "text-emerald-700",
  },
  {
    icon: "https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/container-13.svg",
    title: "Quỹ đầu tư ETF định kỳ",
    percentage: "84%",
    current: "42.000.000 ₫",
    target: "50.000.000 ₫",
    detail: "Còn 8.000.000 ₫",
    progress: "84%",
    progressClass:
      "bg-[linear-gradient(90deg,rgba(14,165,233,1)_0%,rgba(56,189,248,1)_100%)]",
    detailClass: "text-sky-700",
  },
];

const securityFeatures = [
  {
    icon: "https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/container-5.svg",
    title: "Mã hóa AES-256",
    description: "Bảo vệ dữ liệu khi lưu trữ và truyền tải",
  },
  {
    icon: "https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/container-8.svg",
    title: "Face ID & PIN",
    description: "Khóa sinh trắc học 2 lớp trên thiết bị",
  },
  {
    icon: "https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/container-20.svg",
    title: "Ẩn số dư 1 chạm",
    description: (
      <>
        An tâm mở ứng dụng tại nơi công
        <br />
        cộng
      </>
    ),
  },
  {
    icon: "https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/container-16.svg",
    title: "Zero Ads",
    description: "0 vụ rò rỉ dữ liệu • Toàn quyền xuất/xóa",
  },
];

const supportedPlatforms = [
  {
    icon: "https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/container-10.svg",
    title: "iOS 15+",
    description: "iPhone",
  },
  {
    icon: "https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/container-9.svg",
    title: "Android 10+",
    description: "Smartphone",
  },
  {
    icon: "https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/container-11.svg",
    title: "Web App",
    description: "macOS / Windows",
  },
  {
    icon: "https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/container-12.svg",
    title: "iPadOS",
    description: "Máy tính bảng",
  },
];

const footerColumns = [
  {
    title: "Sản phẩm",
    items: [
      "Ghi chép thu chi",
      "Biểu đồ phân tích",
      "Hạn mức ngân sách",
      "Quản lý đa ví",
    ],
  },
  {
    title: "Bảo mật",
    items: [
      "Mã hóa AES-256",
      "Chính sách bảo mật",
      "Điều khoản dịch vụ",
      "Cam kết dữ liệu",
    ],
  },
  {
    title: "Hỗ trợ",
    items: [
      "Trang chủ Meme",
      "Câu hỏi thường gặp",
      "Cộng đồng người dùng",
      "Liên hệ hỗ trợ",
    ],
  },
];

const legalLinks = ["Quyền riêng tư", "Điều khoản", "Tiêu chuẩn ISO"];

const footerLinkClass =
  "h-auto w-fit justify-start p-0 font-['Instrument_Sans',Helvetica] text-[15px] font-normal leading-6 text-slate-600 hover:bg-transparent hover:text-sky-700";

const legalLinkClass =
  "h-auto w-fit justify-start p-0 font-['Instrument_Sans',Helvetica] text-xs font-medium leading-4 text-slate-600 hover:bg-transparent hover:text-sky-700";

const ExpenseTrackingSection = (): JSX.Element => {
  return (
    <section className="w-full border-b border-sky-100 bg-white px-4 py-[60px] sm:px-8 lg:px-11 lg:pb-[70px]">
      <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
        <div className="flex min-w-0 flex-col items-start lg:pl-7">
          <header className="w-full">
            <h2 className="[font-family:'Mulish',Helvetica] text-[32px] font-bold leading-[38px] tracking-[-0.2px] text-slate-900 sm:text-[40px] sm:leading-[48px]">
              Ghi chép thu chi siêu
              <br />
              tốc chỉ trong <span className="text-[#06a6ff]">3 giây</span>
            </h2>
          </header>
          <p className="mt-8 max-w-[560px] [font-family:'Instrument_Sans',Helvetica] text-base leading-7 text-slate-600 sm:text-lg sm:leading-[29.2px]">
            Loại bỏ hoàn toàn các biểu mẫu rườm rà. Bàn phím nhập
            <br className="hidden sm:block" />
            nhanh của Meme tự động ghi nhớ thói quen chi tiêu, gợi
            <br className="hidden sm:block" />ý đúng danh mục và ví thanh toán
            ngay khi bạn gõ số tiền.
          </p>
          <div className="mt-8 grid w-full grid-cols-3 gap-3">
            {summaryStats.map((stat) => (
              <Card
                key={stat.label}
                className={`rounded-[10px] border ${stat.cardClassName}`}
              >
                <CardContent className="flex flex-col items-start gap-0.5 p-3 sm:p-4">
                  <strong
                    className={`[font-family:'Mulish',Helvetica] text-lg font-extrabold leading-7 sm:text-xl ${stat.valueClassName}`}
                  >
                    {stat.value}
                  </strong>
                  <span
                    className={`[font-family:'Instrument_Sans',Helvetica] text-[11px] font-medium leading-4 sm:text-xs ${stat.labelClassName}`}
                  >
                    {stat.label}
                  </span>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-6 rounded-[32px] border border-[#bae6fdcc] bg-[linear-gradient(147deg,rgba(240,249,255,1)_0%,rgba(255,255,255,1)_50%,rgba(236,254,255,0.6)_100%)] p-4 shadow-[0px_8px_10px_-6px_#0ea5e91a,0px_20px_25px_-5px_#0ea5e91a] sm:p-6 lg:p-8">
          <Card className="rounded-3xl border-sky-100 bg-white shadow-[0px_1px_2px_#0000000d]">
            <CardContent className="flex flex-col gap-5 p-4 sm:p-6">
              <div className="flex flex-col gap-4 border-b border-sky-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-2.5">
                  <img
                    className="h-[50.9px] w-[50.9px] shrink-0"
                    alt="Background shadow"
                    src="https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/background-shadow-2.svg"
                  />
                  <div className="min-w-0">
                    <h3 className="[font-family:'Instrument_Sans',Helvetica] text-sm font-bold leading-6 text-slate-900 sm:text-base">
                      Mô phỏng thao tác ghi chi tiêu nhanh
                    </h3>
                    <p className="[font-family:'Instrument_Sans',Helvetica] text-[11px] font-medium leading-4 text-slate-600 sm:text-xs">
                      Ví dụ: Thanh toán ly cà phê sáng 45.000 ₫
                    </p>
                  </div>
                </div>
                <span className="w-fit shrink-0 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 [font-family:'Instrument_Sans',Helvetica] text-xs font-bold leading-4 text-sky-500">
                  1 chạm hoàn tất
                </span>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {transactionSteps.map((step) => (
                  <div
                    key={step.step}
                    className={`flex min-h-[128px] flex-col items-start gap-1 rounded-[5px] border p-4 ${step.className}`}
                  >
                    <span className="[font-family:'Instrument_Sans',Helvetica] text-xs font-bold leading-4 text-sky-500">
                      {step.step}
                    </span>
                    <div className="flex min-h-7 items-center gap-1.5">
                      {step.icon ? (
                        <img
                          className="h-4 w-4 shrink-0"
                          alt="Container"
                          src={step.icon}
                        />
                      ) : null}
                      <strong
                        className={`[font-family:'Mulish',Helvetica] font-extrabold leading-7 ${step.valueClassName}`}
                      >
                        {step.value}
                      </strong>
                    </div>
                    <span
                      className={`[font-family:'Instrument_Sans',Helvetica] text-xs leading-4 text-slate-600 ${
                        step.descriptionClassName ?? "font-medium"
                      }`}
                    >
                      {step.description}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          <Card className="rounded-3xl border-sky-100 bg-white shadow-[0px_1px_2px_#0000000d]">
            <CardContent className="flex flex-col gap-4 p-4 sm:p-6">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <h3 className="[font-family:'Instrument_Sans',Helvetica] text-sm font-bold leading-6 text-slate-900 sm:text-base">
                  Thời gian trung bình ghi 1 giao dịch
                </h3>
                <span className="[font-family:'Instrument_Sans',Helvetica] text-xs font-bold leading-4 text-[#00c38c]">
                  Nhanh hơn 8.3x so với cách cũ
                </span>
              </div>
              <div className="flex flex-col gap-3.5">
                {comparisonRows.map((row) => (
                  <div key={row.label} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-3 [font-family:'Instrument_Sans',Helvetica] text-xs leading-4">
                      <span className={row.labelClassName}>{row.label}</span>
                      <span className={row.labelClassName}>{row.time}</span>
                    </div>
                    <div
                      className={`h-2.5 w-full overflow-hidden rounded-full ${row.trackClassName}`}
                    >
                      <div className={`h-full ${row.barClassName}`} />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

const AutomaticTransactionCategorizationSection = (): JSX.Element => {
  return (
    <div className=" items-center flex flex-col items-start pt-[15px] pb-[70px] px-5 relative self-stretch w-full flex-[0_0_auto] border-b [border-bottom-style:solid] border-sky-100 bg-[linear-gradient(180deg,rgba(240,249,255,0.8)_0%,rgba(240,249,255,0.4)_50%,rgba(255,255,255,1)_100%)]">
      <div className="flex flex-col max-w-[1240px] items-center gap-16 px-6 py-0 relative w-full flex-[0_0_auto]">
        <div className="flex flex-col max-w-screen-md w-[768px] items-center gap-3 pt-px pb-0 px-0 relative flex-[0_0_auto]">
          <div className="items-center relative self-stretch flex-[0_0_auto] flex flex-col w-full">
            <div className="relative w-fit mt-[-1.00px] [font-family:'Mulish',Helvetica] font-normal text-transparent text-[40px] text-center tracking-[-0.50px] leading-[48px]">
              <span className="font-bold text-slate-900 tracking-[-0.20px]">
                Ghi chép thông minh &amp;{" "}
              </span>
              <span className="font-bold text-[#04a6ff] tracking-[-0.20px]">
                Tự
                <br />
                động phân loại
              </span>
              <span className="font-bold text-slate-900 tracking-[-0.20px]">
                {" "}
                giao dịch
              </span>
            </div>
          </div>
          <div className="flex flex-col items-center relative self-stretch w-full flex-[0_0_auto]">
            <div className="relative w-fit mt-[-1.00px] ml-[-0.50px] mr-[-0.50px] [font-family:'Instrument_Sans',Helvetica] font-normal text-slate-600 text-lg text-center tracking-[0] leading-7">
              Gắn thẻ tự động theo từ khóa, tách biệt thu – chi và chuyển đổi
              toàn bộ thành biểu đồ cấu trúc
              <br />
              lẫn dòng tiền 6 tháng rõ nét.
            </div>
          </div>
        </div>
        <div className="grid grid-cols-12 grid-rows-[442.84px] h-fit gap-8">
          <div className="relative row-[1_/_2] col-[1_/_7] w-full h-fit flex flex-col items-start gap-[46.84px] p-8 bg-white rounded-[32px] border border-solid border-[#bae6fdcc]">
            <div className="absolute w-full h-full top-0 left-0 bg-[#ffffff01] rounded-[32px] shadow-[0px_8px_10px_-6px_#0ea5e91a,0px_20px_25px_-5px_#0ea5e91a]" />
            <div className="flex flex-col items-start gap-6 relative self-stretch w-full flex-[0_0_auto]">
              <div className="flex items-center justify-between pt-0 pb-4 px-0 relative self-stretch w-full flex-[0_0_auto] border-b [border-bottom-style:solid] border-sky-100">
                <div className="inline-flex flex-col items-start relative flex-[0_0_auto]">
                  <div className="flex flex-col items-start relative self-stretch w-full flex-[0_0_auto]">
                    <div className="relative flex items-center w-fit mt-[-1.00px] [font-family:'Instrument_Sans',Helvetica] font-bold text-slate-900 text-xl tracking-[0] leading-7 whitespace-nowrap">
                      Phân loại tự động theo danh mục
                    </div>
                  </div>
                  <div className="flex flex-col items-start relative self-stretch w-full flex-[0_0_auto]">
                    <div className="relative flex items-center w-fit mt-[-1.00px] [font-family:'Instrument_Sans',Helvetica] font-medium text-slate-600 text-xs tracking-[0] leading-4 whitespace-nowrap">
                      Tháng 11/2026 • 74 giao dịch • TB 616.600 ₫/ngày
                    </div>
                  </div>
                </div>
                <div className="inline-flex flex-col items-start relative flex-[0_0_auto]">
                  <div className="relative flex items-center w-fit mt-[-1.00px] [font-family:'Mulish',Helvetica] font-extrabold text-sky-700 text-xl tracking-[0] leading-7 whitespace-nowrap">
                    18.5M ₫
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-12 grid-rows-[176px] h-fit gap-6">
                <div className="relative row-[1_/_2] col-[1_/_6] self-center w-full h-44 flex items-start justify-center">
                  <div className="flex flex-col w-44 h-44 items-start justify-center relative">
                    <img
                      className="relative self-stretch w-full h-44"
                      alt="Svg"
                      src="https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/svg.svg"
                    />
                    <div className="flex flex-col w-full h-full items-center justify-center absolute top-0 left-0">
                      <div className="inline-flex flex-col items-center relative flex-[0_0_auto]">
                        <div className="relative flex items-center justify-center w-fit mt-[-1.00px] [font-family:'Instrument_Sans',Helvetica] font-medium text-slate-600 text-xs text-center tracking-[0] leading-4 whitespace-nowrap">
                          74 GD
                        </div>
                      </div>
                      <div className="inline-flex flex-col items-center relative flex-[0_0_auto]">
                        <div className="relative flex items-center justify-center w-fit mt-[-1.00px] [font-family:'Mulish',Helvetica] font-extrabold text-slate-900 text-2xl text-center tracking-[0] leading-8 whitespace-nowrap">
                          18.5M
                        </div>
                      </div>
                      <div className="inline-flex flex-col items-center relative flex-[0_0_auto]">
                        <div className="relative flex items-center justify-center w-fit mt-[-1.00px] [font-family:'Instrument_Sans',Helvetica] font-bold text-emerald-700 text-xs text-center tracking-[0] leading-4 whitespace-nowrap">
                          -12.4%
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="relative row-[1_/_2] col-[6_/_13] self-center w-full h-fit flex flex-col items-start gap-3">
                  <div className="flex flex-col items-start gap-1 relative self-stretch w-full flex-[0_0_auto]">
                    <div className="flex items-start justify-between relative self-stretch w-full flex-[0_0_auto]">
                      <div className="inline-flex items-center gap-1.5 pt-0 pb-px px-0 relative self-stretch flex-[0_0_auto]">
                        <div className="relative w-2.5 h-2.5 bg-sky-500 rounded-full" />
                        <div className="relative flex items-center w-fit mt-[-1.00px] [font-family:'Instrument_Sans',Helvetica] font-semibold text-slate-900 text-xs tracking-[0] leading-4 whitespace-nowrap">
                          Ăn uống (42 GD)
                        </div>
                      </div>
                      <div className="inline-flex flex-col items-start relative self-stretch flex-[0_0_auto]">
                        <div className="relative flex items-center w-fit mt-[-1.00px] [font-family:'Instrument_Sans',Helvetica] font-bold text-slate-900 text-xs tracking-[0] leading-4 whitespace-nowrap">
                          7.400.000 ₫ (40%)
                        </div>
                      </div>
                    </div>
                    <div className="relative self-stretch w-full h-2 bg-[#e0f2feb2] rounded-full overflow-hidden">
                      <div className="w-[40.00%] h-full bg-sky-500 rounded-full" />
                    </div>
                  </div>
                  <div className="flex flex-col items-start gap-1 relative self-stretch w-full flex-[0_0_auto]">
                    <div className="flex items-start justify-between relative self-stretch w-full flex-[0_0_auto]">
                      <div className="inline-flex items-center gap-1.5 pt-0 pb-px px-0 relative self-stretch flex-[0_0_auto]">
                        <div className="relative w-2.5 h-2.5 bg-sky-400 rounded-full" />
                        <div className="relative flex items-center w-fit mt-[-1.00px] [font-family:'Instrument_Sans',Helvetica] font-semibold text-slate-900 text-xs tracking-[0] leading-4 whitespace-nowrap">
                          Nhà cửa (3 HĐ)
                        </div>
                      </div>
                      <div className="inline-flex flex-col items-start relative self-stretch flex-[0_0_auto]">
                        <div className="relative flex items-center w-fit mt-[-1.00px] [font-family:'Instrument_Sans',Helvetica] font-bold text-slate-900 text-xs tracking-[0] leading-4 whitespace-nowrap">
                          4.625.000 ₫ (25%)
                        </div>
                      </div>
                    </div>
                    <div className="relative self-stretch w-full h-2 bg-[#e0f2feb2] rounded-full overflow-hidden">
                      <div className="w-[25.00%] h-full bg-sky-400 rounded-full" />
                    </div>
                  </div>
                  <div className="flex flex-col items-start gap-1 relative self-stretch w-full flex-[0_0_auto]">
                    <div className="flex items-start justify-between relative self-stretch w-full flex-[0_0_auto]">
                      <div className="inline-flex items-center gap-1.5 pt-0 pb-px px-0 relative self-stretch flex-[0_0_auto]">
                        <div className="relative w-2.5 h-2.5 bg-emerald-500 rounded-full" />
                        <div className="relative flex items-center w-fit mt-[-1.00px] [font-family:'Instrument_Sans',Helvetica] font-semibold text-slate-900 text-xs tracking-[0] leading-4 whitespace-nowrap">
                          Mua sắm (11 GD)
                        </div>
                      </div>
                      <div className="inline-flex flex-col items-start relative self-stretch flex-[0_0_auto]">
                        <div className="relative flex items-center w-fit mt-[-1.00px] [font-family:'Instrument_Sans',Helvetica] font-bold text-slate-900 text-xs tracking-[0] leading-4 whitespace-nowrap">
                          3.700.000 ₫ (20%)
                        </div>
                      </div>
                    </div>
                    <div className="relative self-stretch w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="w-[20.00%] h-full bg-emerald-500 rounded-full" />
                    </div>
                  </div>
                  <div className="flex flex-col items-start gap-1 relative self-stretch w-full flex-[0_0_auto]">
                    <div className="flex items-start justify-between relative self-stretch w-full flex-[0_0_auto]">
                      <div className="inline-flex items-center gap-1.5 pt-0 pb-px px-0 relative self-stretch flex-[0_0_auto]">
                        <div className="relative w-2.5 h-2.5 bg-amber-600 rounded-full" />
                        <div className="relative flex items-center w-fit mt-[-1.00px] [font-family:'Instrument_Sans',Helvetica] font-semibold text-slate-900 text-xs tracking-[0] leading-4 whitespace-nowrap">
                          Di chuyển (18 GD)
                        </div>
                      </div>
                      <div className="inline-flex flex-col items-start relative self-stretch flex-[0_0_auto]">
                        <div className="relative flex items-center w-fit mt-[-1.00px] [font-family:'Instrument_Sans',Helvetica] font-bold text-slate-900 text-xs tracking-[0] leading-4 whitespace-nowrap">
                          2.775.000 ₫ (15%)
                        </div>
                      </div>
                    </div>
                    <div className="relative self-stretch w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="w-[15.00%] h-full bg-amber-600 rounded-full" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex flex-col items-start gap-2.5 pt-4 pb-0 px-0 relative self-stretch w-full flex-[0_0_auto] border-t [border-top-style:solid] border-sky-100">
              <div className="flex flex-col items-start relative self-stretch w-full flex-[0_0_auto]">
                <div className="relative flex items-center self-stretch mt-[-1.00px] [font-family:'Instrument_Sans',Helvetica] font-semibold text-slate-600 text-xs tracking-[0] leading-4">
                  Quy tắc tự động gắn nhãn thông minh:
                </div>
              </div>
              <div className="flex flex-wrap items-start gap-[8px_8px] relative self-stretch w-full flex-[0_0_auto]">
                <div className="inline-flex flex-col items-start px-3 py-1 self-stretch flex-[0_0_auto] bg-sky-50 border-sky-200 relative border border-solid">
                  <div className="relative flex items-center w-fit [font-family:'Instrument_Sans',Helvetica] font-semibold text-sky-700 text-xs tracking-[0] leading-4 whitespace-nowrap">
                    &#34;GrabFood&#34; → Ăn uống
                  </div>
                </div>
                <div className="inline-flex flex-col items-start px-3 py-1 self-stretch flex-[0_0_auto] bg-sky-50 border-sky-200 relative border border-solid">
                  <div className="relative flex items-center w-fit [font-family:'Instrument_Sans',Helvetica] font-semibold text-sky-700 text-xs tracking-[0] leading-4 whitespace-nowrap">
                    &#34;Xanh SM&#34; → Di chuyển
                  </div>
                </div>
                <div className="inline-flex flex-col items-start px-3 py-1 self-stretch flex-[0_0_auto] bg-sky-50 border-sky-200 relative border border-solid">
                  <div className="relative flex items-center w-fit [font-family:'Instrument_Sans',Helvetica] font-semibold text-sky-700 text-xs tracking-[0] leading-4 whitespace-nowrap">
                    &#34;EVN / Internet&#34; → Hóa đơn
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="relative row-[1_/_2] col-[7_/_13] h-fit flex flex-col items-start gap-6 p-8 bg-white border border-solid border-[#bae6fdcc] w-full rounded-[32px]">
            <div className="absolute h-full top-0 left-0 bg-[#ffffff01] shadow-[0px_8px_10px_-6px_#0ea5e91a,0px_20px_25px_-5px_#0ea5e91a] w-full rounded-[32px]" />
            <div className="flex flex-col items-start gap-6 relative self-stretch w-full flex-[0_0_auto]">
              <div className="flex flex-wrap items-center justify-between gap-[12px_105.36px] pt-0 pb-4 px-0 relative self-stretch w-full flex-[0_0_auto] border-b [border-bottom-style:solid] border-sky-100">
                <div className="inline-flex flex-col items-start relative flex-[0_0_auto]">
                  <div className="flex flex-col items-start relative self-stretch w-full flex-[0_0_auto]">
                    <div className="relative flex items-center w-fit mt-[-1.00px] [font-family:'Instrument_Sans',Helvetica] font-bold text-slate-900 text-xl tracking-[0] leading-7 whitespace-nowrap">
                      Đối chiếu Thu – Chi 6 tháng
                    </div>
                  </div>
                  <div className="flex flex-col items-start relative self-stretch w-full flex-[0_0_auto]">
                    <div className="relative flex items-center w-fit mt-[-1.00px] [font-family:'Instrument_Sans',Helvetica] font-medium text-slate-600 text-xs tracking-[0] leading-4 whitespace-nowrap">
                      Đơn vị: Triệu VNĐ (T6 – T11/2026)
                    </div>
                  </div>
                </div>
                <div className="inline-flex items-center gap-4 relative flex-[0_0_auto]">
                  <div className="inline-flex items-center gap-1.5 relative flex-[0_0_auto]">
                    <div className="relative w-3 h-3 bg-[#00ff50] rounded-md" />
                    <div className="relative flex items-center w-fit mt-[-1.00px] [font-family:'Instrument_Sans',Helvetica] font-semibold text-slate-900 text-xs tracking-[0] leading-4 whitespace-nowrap">
                      Thu nhập
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1.5 relative flex-[0_0_auto]">
                    <div className="relative w-3 h-3 bg-[#ff0a0a] rounded-md" />
                    <div className="relative flex items-center w-fit mt-[-1.00px] [font-family:'Instrument_Sans',Helvetica] font-medium text-slate-600 text-xs tracking-[0] leading-4 whitespace-nowrap">
                      Chi tiêu
                    </div>
                  </div>
                </div>
              </div>
              <div className="relative self-stretch w-full h-[180.84px]">
                <div className="absolute top-[13px] left-8 w-[22px] h-[13px] flex">
                  <div className="flex items-center w-[21.78px] h-[13px] [font-family:'Instrument_Sans',Helvetica] font-normal text-slate-500 text-[10.5px] tracking-[0] leading-[normal]">
                    45M
                  </div>
                </div>
                <img
                  className="absolute w-[88.88%] h-0 top-[10.53%] left-[8.15%]"
                  alt="Vector"
                  src="https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/vector-9.svg"
                />
                <div className="absolute top-[51px] left-8 w-[23px] h-[13px] flex">
                  <div className="flex items-center w-[22.66px] h-[13px] [font-family:'Instrument_Sans',Helvetica] font-normal text-slate-500 text-[10.5px] tracking-[0] leading-[normal]">
                    30M
                  </div>
                </div>
                <img
                  className="absolute w-[88.88%] h-0 top-[31.58%] left-[8.15%]"
                  alt="Vector"
                  src="https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/vector-9.svg"
                />
                <div className="absolute top-[89px] left-8 w-[19px] h-[13px] flex">
                  <div className="flex items-center w-[19.47px] h-[13px] [font-family:'Instrument_Sans',Helvetica] font-normal text-slate-500 text-[10.5px] tracking-[0] leading-[normal]">
                    15M
                  </div>
                </div>
                <img
                  className="absolute w-[88.88%] h-0 top-[52.63%] left-[8.15%]"
                  alt="Vector"
                  src="https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/vector-9.svg"
                />
                <div className="absolute top-[127px] left-8 w-4 h-[13px] flex">
                  <div className="flex items-center w-[16.46px] h-[13px] [font-family:'Instrument_Sans',Helvetica] font-normal text-slate-500 text-[10.5px] tracking-[0] leading-[normal]">
                    0M
                  </div>
                </div>
                <img
                  className="absolute w-[88.88%] h-0 top-[73.68%] left-[8.15%]"
                  alt="Vector"
                  src="https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/vector-1.svg"
                />
                <div className="absolute top-[39px] left-[76px] w-[11px] h-3 flex">
                  <div className="flex items-center w-[10.86px] h-3 [font-family:'Instrument_Sans',Helvetica] font-semibold text-sky-700 text-[9.5px] tracking-[0] leading-[normal]">
                    <AnimatedTextNumber text="32" />
                  </div>
                </div>
                <motion.img
                  initial={{ scaleY: 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.65, delay: 0.02, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformOrigin: "bottom" }}
                  className="absolute w-[3.70%] h-[44.74%] top-[28.95%] left-[12.97%]"
                  alt="Vector"
                  src="https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/vector.svg"
                />
                <div className="absolute top-[66px] left-[99px] w-[9px] h-3 flex">
                  <div className="flex items-center w-[8.95px] h-3 [font-family:'Instrument_Sans',Helvetica] font-normal text-slate-500 text-[9.5px] tracking-[0] leading-[normal]">
                    <AnimatedTextNumber text="21" />
                  </div>
                </div>
                <motion.img
                  initial={{ scaleY: 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.65, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformOrigin: "bottom" }}
                  className="absolute w-[3.70%] h-[29.47%] top-[44.21%] left-[17.41%]"
                  alt="Vector"
                  src="https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/vector-2.svg"
                />
                <div className="absolute top-[141px] left-[88px] w-3.5 h-3.5 flex">
                  <div className="flex items-center w-[13.76px] h-3.5 [font-family:'Instrument_Sans',Helvetica] font-normal text-slate-500 text-[11.4px] tracking-[0] leading-[normal]">
                    T6
                  </div>
                </div>
                <div className="absolute top-[33px] left-[150px] w-[11px] h-3 flex">
                  <div className="flex items-center w-[11.37px] h-3 [font-family:'Instrument_Sans',Helvetica] font-semibold text-sky-700 text-[9.5px] tracking-[0] leading-[normal]">
                    <AnimatedTextNumber text="34" />
                  </div>
                </div>
                <motion.img
                  initial={{ scaleY: 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformOrigin: "bottom" }}
                  className="absolute w-[3.70%] h-[47.89%] top-[25.79%] left-[27.41%]"
                  alt="Vector"
                  src="https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/vector.svg"
                />
                <div className="absolute top-[71px] left-[173px] w-2.5 h-3 flex">
                  <div className="flex items-center w-[9.58px] h-3 [font-family:'Instrument_Sans',Helvetica] font-normal text-slate-500 text-[9.5px] tracking-[0] leading-[normal]">
                    <AnimatedTextNumber text="19" />
                  </div>
                </div>
                <motion.img
                  initial={{ scaleY: 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.65, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformOrigin: "bottom" }}
                  className="absolute w-[3.70%] h-[26.84%] top-[46.84%] left-[31.85%]"
                  alt="Vector"
                  src="https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/vector-2.svg"
                />
                <div className="absolute top-[141px] left-[162px] w-[13px] h-3.5 flex">
                  <div className="flex items-center w-[13.48px] h-3.5 [font-family:'Instrument_Sans',Helvetica] font-normal text-slate-500 text-[11.4px] tracking-[0] leading-[normal]">
                    T7
                  </div>
                </div>
                <div className="absolute top-7 left-[225px] w-[11px] h-3 flex">
                  <div className="flex items-center w-[11.42px] h-3 [font-family:'Instrument_Sans',Helvetica] font-semibold text-sky-700 text-[9.5px] tracking-[0] leading-[normal]">
                    <AnimatedTextNumber text="36" />
                  </div>
                </div>
                <motion.img
                  initial={{ scaleY: 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.65, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformOrigin: "bottom" }}
                  className="absolute w-[3.70%] h-[50.53%] top-[23.16%] left-[41.85%]"
                  alt="Vector"
                  src="https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/vector.svg"
                />
                <div className="absolute top-[63px] left-[247px] w-2.5 h-3 flex">
                  <div className="flex items-center w-[10.49px] h-3 [font-family:'Instrument_Sans',Helvetica] font-normal text-slate-500 text-[9.5px] tracking-[0] leading-[normal]">
                    <AnimatedTextNumber text="22" />
                  </div>
                </div>
                <motion.img
                  initial={{ scaleY: 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.65, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformOrigin: "bottom" }}
                  className="absolute w-[3.70%] h-[31.05%] top-[42.63%] left-[46.30%]"
                  alt="Vector"
                  src="https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/vector-2.svg"
                />
                <div className="absolute top-[141px] left-[236px] w-3.5 h-3.5 flex">
                  <div className="flex items-center w-[13.77px] h-3.5 [font-family:'Instrument_Sans',Helvetica] font-normal text-slate-500 text-[11.4px] tracking-[0] leading-[normal]">
                    T8
                  </div>
                </div>
                <div className="absolute top-[31px] left-[299px] w-[11px] h-3 flex">
                  <div className="flex items-center w-[11.04px] h-3 [font-family:'Instrument_Sans',Helvetica] font-semibold text-sky-700 text-[9.5px] tracking-[0] leading-[normal]">
                    <AnimatedTextNumber text="35" />
                  </div>
                </div>
                <motion.img
                  initial={{ scaleY: 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.65, delay: 0.26, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformOrigin: "bottom" }}
                  className="absolute w-[3.70%] h-[48.95%] top-[24.74%] left-[56.30%]"
                  alt="Vector"
                  src="https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/vector.svg"
                />
                <div className="absolute top-[69px] left-[322px] w-3 h-3 flex">
                  <div className="flex items-center w-[11.66px] h-3 [font-family:'Instrument_Sans',Helvetica] font-normal text-slate-500 text-[9.5px] tracking-[0] leading-[normal]">
                    <AnimatedTextNumber text="20" />
                  </div>
                </div>
                <motion.img
                  initial={{ scaleY: 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.65, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformOrigin: "bottom" }}
                  className="absolute w-[3.70%] h-[27.89%] top-[45.79%] left-[60.74%]"
                  alt="Vector"
                  src="https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/vector-2.svg"
                />
                <div className="absolute top-[141px] left-[310px] w-3.5 h-3.5 flex">
                  <div className="flex items-center w-[14.37px] h-3.5 [font-family:'Instrument_Sans',Helvetica] font-normal text-slate-500 text-[11.4px] tracking-[0] leading-[normal]">
                    T9
                  </div>
                </div>
                <div className="absolute top-[21px] left-[373px] w-3 h-3 flex">
                  <div className="flex items-center w-[11.52px] h-3 [font-family:'Instrument_Sans',Helvetica] font-semibold text-sky-700 text-[9.5px] tracking-[0] leading-[normal]">
                    <AnimatedTextNumber text="39" />
                  </div>
                </div>
                <motion.img
                  initial={{ scaleY: 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.65, delay: 0.34, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformOrigin: "bottom" }}
                  className="absolute w-[3.70%] h-[54.74%] top-[18.95%] left-[70.74%]"
                  alt="Vector"
                  src="https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/vector.svg"
                />
                <div className="absolute top-[66px] left-[396px] w-3.5 h-3 flex">
                  <div className="flex items-center w-[13.61px] h-3 [font-family:'Instrument_Sans',Helvetica] font-normal text-slate-500 text-[9.5px] tracking-[0] leading-[normal]">
                    <AnimatedTextNumber text="21.1" />
                  </div>
                </div>
                <motion.img
                  initial={{ scaleY: 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.65, delay: 0.38, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformOrigin: "bottom" }}
                  className="absolute w-[3.70%] h-[29.47%] top-[44.21%] left-[75.18%]"
                  alt="Vector"
                  src="https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/vector-2.svg"
                />
                <div className="absolute top-[141px] left-[385px] w-[19px] h-3.5 flex">
                  <div className="flex items-center w-[18.97px] h-3.5 [font-family:'Instrument_Sans',Helvetica] font-normal text-slate-500 text-[11.4px] tracking-[0] leading-[normal]">
                    T10
                  </div>
                </div>
                <div className="absolute top-3 left-[447px] w-3 h-[13px] flex">
                  <div className="flex items-center w-[12.41px] h-[13px] [font-family:'Instrument_Sans',Helvetica] font-bold text-sky-700 text-[10.5px] tracking-[0] leading-[normal]">
                    <AnimatedTextNumber text="42" />
                  </div>
                </div>
                <motion.img
                  initial={{ scaleY: 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.65, delay: 0.42, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformOrigin: "bottom" }}
                  className="absolute w-[3.70%] h-[58.95%] top-[14.74%] left-[85.18%]"
                  alt="Vector"
                  src="https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/vector.svg"
                />
                <div className="absolute top-[73px] left-[470px] w-[17px] h-3 flex">
                  <div className="flex items-center w-[16.8px] h-3 [font-family:'Instrument_Sans',Helvetica] font-semibold text-sky-700 text-[9.5px] tracking-[0] leading-[normal]">
                    <AnimatedTextNumber text="18.5" />
                  </div>
                </div>
                <motion.img
                  initial={{ scaleY: 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.65, delay: 0.46, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformOrigin: "bottom" }}
                  className="absolute w-[3.70%] h-[25.79%] top-[47.89%] left-[89.63%]"
                  alt="Vector"
                  src="https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/vector-2.svg"
                />
                <div className="absolute top-[141px] left-[459px] w-4 h-3.5 flex">
                  <div className="flex items-center w-[16.49px] h-3.5 [font-family:'Instrument_Sans',Helvetica] font-bold text-sky-700 text-[11.4px] tracking-[0] leading-[normal]">
                    T11
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-start justify-center gap-3 pt-4 pb-0 px-0 relative self-stretch w-full flex-[0_0_auto] border-t [border-top-style:solid] border-sky-100">
              <div className="flex-col items-start p-3 flex-1 grow bg-[#f0f9ffb2] rounded-[15px] border-sky-100 flex relative border border-solid">
                <div className="flex flex-col items-start relative self-stretch w-full flex-[0_0_auto]">
                  <div className="relative flex items-center self-stretch mt-[-1.00px] [font-family:'Instrument_Sans',Helvetica] font-medium text-slate-600 text-xs tracking-[0] leading-4">
                    Tổng thu 6T
                  </div>
                </div>
                <div className="flex flex-col items-start relative self-stretch w-full flex-[0_0_auto]">
                  <div className="relative flex items-center self-stretch mt-[-1.00px] [font-family:'Mulish',Helvetica] font-extrabold text-slate-900 text-xl tracking-[0] leading-7">
                    <AnimatedTextNumber text="218.0M ₫" />
                  </div>
                </div>
              </div>
              <div className="flex-col items-start p-3 flex-1 grow bg-[#f0f9ffb2] rounded-[15px] border-sky-100 flex relative border border-solid">
                <div className="flex flex-col items-start relative self-stretch w-full flex-[0_0_auto]">
                  <div className="relative flex items-center self-stretch mt-[-1.00px] [font-family:'Instrument_Sans',Helvetica] font-medium text-slate-600 text-xs tracking-[0] leading-4">
                    Tổng chi 6T
                  </div>
                </div>
                <div className="flex flex-col items-start relative self-stretch w-full flex-[0_0_auto]">
                  <div className="relative flex items-center self-stretch mt-[-1.00px] [font-family:'Mulish',Helvetica] font-extrabold text-slate-900 text-xl tracking-[0] leading-7">
                    <AnimatedTextNumber text="121.6M ₫" />
                  </div>
                </div>
              </div>
              <div className="flex flex-col items-start p-3 flex-1 grow bg-emerald-50 rounded-[15px] border-emerald-200 relative border border-solid">
                <div className="flex flex-col items-start relative self-stretch w-full flex-[0_0_auto]">
                  <div className="relative flex items-center self-stretch mt-[-1.00px] [font-family:'Instrument_Sans',Helvetica] font-semibold text-[#00ca4d] text-xs tracking-[0] leading-4">
                    Tích lũy ròng
                  </div>
                </div>
                <div className="flex flex-col items-start relative self-stretch w-full flex-[0_0_auto]">
                  <div className="relative flex items-center self-stretch mt-[-1.00px] [font-family:'Mulish',Helvetica] font-extrabold text-[#00ca4d] text-xl tracking-[0] leading-7">
                    <AnimatedTextNumber text="+96.4M ₫" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const WalletAndAccountManagementSection = (): JSX.Element => {
  return (
    <section className="w-full border-b border-sky-100 bg-white px-4 py-[15px] pb-[70px] sm:px-6 lg:px-11">
      <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-12">
        <Card className="rounded-[32px] border border-[#bae6fdcc] bg-[linear-gradient(151deg,rgba(240,249,255,1)_0%,rgba(255,255,255,1)_50%,rgba(236,254,255,0.6)_100%)] p-4 shadow-[0px_8px_10px_-6px_#0ea5e91a,0px_20px_25px_-5px_#0ea5e91a] sm:p-8">
          <CardContent className="flex w-full flex-col gap-6 rounded-3xl border border-sky-100 bg-white p-4 shadow-[0px_1px_2px_#0000000d] sm:p-6">
            <header className="flex flex-wrap items-center justify-between gap-4 border-b border-sky-100 pb-5">
              <div className="flex flex-col gap-0.5">
                <p className="[font-family:'Instrument_Sans',Helvetica] text-xs font-medium leading-4 text-slate-600">
                  Tổng tài sản ròng (4 nguồn tiền)
                </p>
                <p className="[font-family:'Mulish',Helvetica] text-[28px] font-extrabold leading-9 tracking-[-0.25px] text-slate-900">
                  <AnimatedTextNumber text="49.180.000 ₫" />
                </p>
              </div>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 [font-family:'Instrument_Sans',Helvetica] text-xs font-bold leading-4 text-[#0cc121]">
                <AnimatedTextNumber text="+14.2%" /> so với T10
              </span>
            </header>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {accounts.map((account) => (
                <article
                  key={
                    typeof account.name === "string"
                      ? account.name
                      : account.alt
                  }
                  className={`flex min-h-[98px] items-center justify-between gap-3 border ${account.cardClassName} ${account.accountClassName}`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <img
                      className="h-10 w-10 shrink-0"
                      alt={account.alt}
                      src={account.icon}
                    />
                    <div className="min-w-0">
                      <h3 className="[font-family:'Instrument_Sans',Helvetica] text-base font-bold leading-6 text-slate-900">
                        {account.name}
                      </h3>
                      <p
                        className={`[font-family:'Instrument_Sans',Helvetica] text-xs font-medium leading-4 text-slate-600 ${
                          account.descriptionClassName ?? ""
                        }`}
                      >
                        {account.description}
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <p
                      className={`[font-family:'Instrument_Sans',Helvetica] text-base font-bold leading-6 ${account.amountClassName}`}
                    >
                      {account.amount}
                    </p>
                    <p
                      className={`[font-family:'Instrument_Sans',Helvetica] text-xs font-medium leading-4 text-slate-600 ${
                        account.percentageClassName ?? ""
                      }`}
                    >
                      {account.percentage}
                    </p>
                  </div>
                </article>
              ))}
            </div>
            <footer className="flex flex-col gap-2 border-t border-sky-100 pt-4">
              <div className="flex flex-col gap-2 text-xs font-semibold leading-4 sm:flex-row sm:items-center sm:justify-between">
                <span className="[font-family:'Instrument_Sans',Helvetica] text-slate-900">
                  Tỷ trọng phân bổ tài sản khả dụng
                </span>
                <span className="[font-family:'Instrument_Sans',Helvetica] text-sky-700">
                  Chuyển tiền nội bộ không tính vào chi tiêu
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <AnimatedBar percent={100} className="flex h-full gap-0.5 overflow-hidden rounded-full">
                  <span className="flex-[488.72] bg-sky-500" />
                  <span className="flex-[38.86] bg-emerald-500" />
                  <span className="flex-[27.75] bg-sky-400" />
                </AnimatedBar>
              </div>
            </footer>
          </CardContent>
        </Card>
        <article className="flex flex-col gap-7 lg:py-8">
          <header>
            <h2 className="[font-family:'Mulish',Helvetica] text-[32px] font-bold leading-[1.2] tracking-[-0.5px] text-slate-900 sm:text-[40px]">
              Quản lý không giới hạn
              <br />
              <span className="text-[#04a6ff]">nhiều ví &amp; tài khoản</span>
            </h2>
          </header>
          <p className="[font-family:'Instrument_Sans',Helvetica] text-lg leading-[29.2px] text-slate-600">
            Theo dõi tập trung tiền mặt, tài khoản ngân hàng, ví điện
            <br className="hidden sm:block" />
            tử và dư nợ thẻ tín dụng trên một màn hình duy nhất.
            <br className="hidden sm:block" />
            Giao dịch chuyển tiền qua lại giữa các ví được tách riêng
            <br className="hidden sm:block" />
            để không làm sai lệch báo cáo chi tiêu.
          </p>
          <ul className="flex flex-col gap-3">
            {walletFeatures.map((feature) => (
              <li
                key={feature}
                className="flex items-center gap-2.5 [font-family:'Instrument_Sans',Helvetica] text-sm font-semibold leading-5 tracking-[0.2px] text-slate-900"
              >
                <img
                  className="h-4 w-4 shrink-0"
                  alt="Container"
                  src="https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/container.svg"
                />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </article>
      </div>
    </section>
  );
};

const BudgetProgress = ({ item }: { item: BudgetItem }) => (
  <div className="flex flex-col gap-1.5">
    <div className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2">
        <img className="h-4 w-4 shrink-0" alt="" src={item.icon} />
        <span className="truncate font-[Instrument_Sans] text-base font-semibold leading-6 text-slate-900">
          {item.title}
        </span>
      </div>
      <span className="shrink-0 text-right font-[Instrument_Sans] text-xs leading-4">
        <strong
          className={
            item.warning
              ? "font-bold text-amber-700"
              : "font-bold text-slate-900"
          }
        >
          {item.spent} /{" "}
        </strong>
        <span className="text-slate-600">{item.limit}</span>
      </span>
    </div>
    <div
      className="relative h-3 overflow-hidden rounded-full bg-slate-100"
      aria-label={`${item.title}: ${item.percentage}`}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <AnimatedBar
        percent={parseFloat(item.progress)}
        className={`h-full rounded-full ${item.progressClass}`}
      />
    </div>
    <div className="flex items-start justify-between gap-3 text-xs leading-4">
      <span
        className={`font-[Instrument_Sans] font-semibold ${item.statusClass}`}
      >
        {item.warning && (
          <img
            className="mr-1 inline-block h-3 w-3 align-[-1px]"
            alt=""
            src="https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/container-17.svg"
          />
        )}
        {item.status}
      </span>
      <span className="text-right font-[Instrument_Sans] font-medium text-slate-600">
        {item.remaining}
      </span>
    </div>
  </div>
);

const SavingsGoalCard = ({ goal }: { goal: SavingsGoal }) => (
  <div className="flex flex-col gap-2 border border-[#bae6fdcc] bg-[#f0f9ff80] p-4">
    <div className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2">
        <img className="h-4 w-4 shrink-0" alt="" src={goal.icon} />
        <span className="truncate font-[Instrument_Sans] text-base font-bold leading-6 text-slate-900">
          {goal.title}
        </span>
      </div>
      <span
        className={`shrink-0 font-[Instrument_Sans] text-xs font-bold leading-4 ${goal.detailClass}`}
      >
        {goal.percentage}
      </span>
    </div>
    <div
      className="h-2.5 overflow-hidden rounded-full bg-sky-100"
      role="progressbar"
      aria-label={`${goal.title}: ${goal.percentage}`}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <AnimatedBar
        percent={parseFloat(goal.progress)}
        className={`h-full rounded-full ${goal.progressClass}`}
      />
    </div>
    <div className="flex items-start justify-between gap-3 text-xs leading-4">
      <span className="font-[Instrument_Sans] text-slate-600">
        Đã có:{" "}
        <strong className="font-bold text-slate-900">{goal.current}</strong> /{" "}
        {goal.target}
      </span>
      <span
        className={`text-right font-[Instrument_Sans] font-semibold ${goal.detailClass}`}
      >
        {goal.detail}
      </span>
    </div>
  </div>
);

const BudgetAndSavingsGoalsSection = (): JSX.Element => {
  return (
    <section className="w-full border-b border-sky-100 bg-[linear-gradient(180deg,rgba(240,249,255,0.8)_0%,rgba(240,249,255,0.4)_50%,rgba(255,255,255,1)_100%)] px-4 pt-[15px] pb-[70px] sm:px-5">
      <div className="mx-auto flex w-full max-w-[1240px] flex-col items-center gap-10 px-0 sm:gap-16 sm:px-6">
        <header className="flex w-full max-w-screen-md flex-col items-center gap-3 text-center">
          <h2 className="font-[Mulish] text-[30px] font-bold leading-9 tracking-[-0.2px] text-slate-900 sm:text-[40px] sm:leading-[48px]">
            Ngân sách chủ động &amp;
            <br />
            <span className="text-[#04a6ff]">Mục tiêu tiết kiệm</span> riêng
          </h2>
          <p className="font-[Instrument_Sans] text-base leading-6 text-slate-600 sm:text-lg sm:leading-7">
            Vừa kiểm soát trần chi tiêu từng hạng mục, vừa nuôi dưỡng các hũ mục
            tiêu tài chính riêng
            <br className="hidden sm:block" />
            biệt với tiến độ rõ ràng.
          </p>
        </header>
        <div className="grid w-full grid-cols-1 items-stretch gap-6 lg:grid-cols-2 lg:gap-8">
          <Card className="relative rounded-[32px] border border-[#bae6fdcc] bg-white shadow-[0px_8px_10px_-6px_#0ea5e91a,0px_20px_25px_-5px_#0ea5e91a]">
            <CardHeader className="relative flex flex-row flex-wrap items-center justify-between gap-3 border-b border-sky-100 p-5 pb-4 sm:p-8 sm:pb-4">
              <div>
                <CardTitle className="font-[Instrument_Sans] text-lg leading-7 sm:text-xl">
                  Hạn mức ngân sách tháng 11
                </CardTitle>
                <p className="font-[Instrument_Sans] text-xs leading-4 text-slate-600">
                  <span className="font-medium">Đã dùng: </span>
                  <strong className="font-bold">
                    <AnimatedTextNumber text="7.410.000 ₫" />
                  </strong>
                  <span className="font-medium">
                    {" "}/ 10.000.000 ₫ (<AnimatedTextNumber text="74.1%" />)
                  </span>
                </p>
              </div>
              <Badge className="h-auto rounded-full border border-sky-200 bg-sky-50 px-3 py-1 font-[Instrument_Sans] text-xs font-semibold text-[#18abfb] hover:bg-sky-50">
                Còn 9 ngày • ~287k/ngày
              </Badge>
            </CardHeader>
            <CardContent className="relative flex flex-col gap-6 p-5 sm:p-8">
              <div className="flex flex-col gap-5">
                {budgetItems.map((item) => (
                  <BudgetProgress key={item.title} item={item} />
                ))}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-[5px] border border-sky-200 bg-[#f0f9ffcc] p-4">
                <div className="flex items-center gap-2 font-[Instrument_Sans] text-xs font-medium leading-4 text-[#18abfb]">
                  <img
                    className="h-4 w-4"
                    alt=""
                    src="https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/container-14.svg"
                  />
                  Cảnh báo tự động tại mốc 80% &amp; 95%
                </div>
                <span className="font-[Instrument_Sans] text-xs font-bold leading-4 text-[#18abfb]">
                  Đang bật
                </span>
              </div>
            </CardContent>
          </Card>
          <Card className="relative rounded-[32px] border-2 border-sky-500 bg-white shadow-[0px_8px_10px_-6px_#0ea5e926,0px_20px_25px_-5px_#0ea5e926]">
            <CardHeader className="relative flex flex-row flex-wrap items-center justify-between gap-3 border-b border-sky-100 p-5 pb-4 sm:p-8 sm:pb-4">
              <div>
                <CardTitle className="font-[Instrument_Sans] text-lg leading-7 sm:text-xl">
                  Hũ mục tiêu tiết kiệm riêng
                </CardTitle>
                <p className="font-[Instrument_Sans] text-xs leading-4 text-slate-600">
                  <span className="font-medium">
                    3 mục tiêu đang chạy • Tổng tích lũy:{" "}
                  </span>
                  <strong className="font-bold">
                    <AnimatedTextNumber text="134.500.000 ₫" />
                  </strong>
                </p>
              </div>
              <Badge className="h-auto rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-[Instrument_Sans] text-xs font-bold text-[#02a400] hover:bg-emerald-50">
                <AnimatedTextNumber text="+8.4M" /> ₫/tháng
              </Badge>
            </CardHeader>
            <CardContent className="relative flex flex-col gap-6 p-5 sm:p-8">
              <div className="flex flex-col gap-5">
                {savingsGoals.map((goal) => (
                  <SavingsGoalCard key={goal.title} goal={goal} />
                ))}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-[5px] border border-emerald-200 bg-emerald-50 p-4">
                <div className="flex items-center gap-2 font-[Instrument_Sans] text-xs font-medium leading-4 text-emerald-900">
                  <img
                    className="h-4 w-4"
                    alt=""
                    src="https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/container-7.svg"
                  />
                  Trích tự động 280.000 ₫/ngày vào các hũ
                </div>
                <span className="font-[Instrument_Sans] text-xs font-bold leading-4 text-emerald-700">
                  Đúng tiến độ
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

const PrivacyAndSyncSection = (): JSX.Element => {
  return (
    <section className="w-full border-b border-sky-100 bg-white px-5 pb-24 pt-[15px]">
      <div className="mx-auto flex w-full max-w-[1240px] flex-col items-center gap-16 px-0 sm:px-6">
        <header className="flex w-full max-w-screen-md flex-col items-center gap-3 pt-px text-center">
          <h2 className="font-['Mulish',Helvetica] text-[32px] font-bold leading-[40px] tracking-[-0.5px] text-slate-900 sm:text-[40px] sm:leading-[48px]">
            Bảo mật riêng tư &amp;{" "}
            <span className="text-[#04a6ff]">Đồng bộ mọi nơi</span>
          </h2>
          <p className="font-['Instrument_Sans',Helvetica] text-base leading-7 text-slate-600 sm:text-lg">
            Dữ liệu tài chính được bảo vệ bằng mã hóa đầu cuối cấp ngân hàng và
            luôn sẵn sàng trên mọi
            <br className="hidden sm:block" />
            thiết bị của bạn.
          </p>
        </header>
        <div className="grid w-full grid-cols-1 gap-8 lg:grid-cols-2">
          <Card className="h-full overflow-hidden rounded-[32px] border-2 border-[#c4eaff] bg-[#effcff] shadow-[0px_8px_10px_-6px_#0ea5e91a,0px_20px_25px_-5px_#0ea5e91a]">
            <CardContent className="flex h-full flex-col gap-6 p-6 sm:p-8">
              <div className="flex flex-1 flex-col gap-[11.2px]">
                <div className="flex items-center justify-between gap-4">
                  <img
                    className="h-[67.88px] w-[67.88px] shrink-0"
                    alt="Background"
                    src="https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/background-1.svg"
                  />
                  <Badge className="h-auto whitespace-nowrap rounded-full border border-sky-200 bg-white px-3 py-1 font-['Instrument_Sans',Helvetica] text-xs font-bold leading-4 text-[#00a1ff] shadow-[0px_1px_2px_#0000000d] hover:bg-white">
                    ISO/IEC 27001 • AES-256
                  </Badge>
                </div>
                <h3 className="pt-[12.8px] font-['Mulish',Helvetica] text-2xl font-extrabold leading-8 text-slate-900">
                  Bảo mật riêng tư tuyệt đối (Zero-
                  <br />
                  Knowledge)
                </h3>
                <p className="font-['Instrument_Sans',Helvetica] text-[15px] leading-[24.4px] text-slate-600">
                  Chỉ bạn mới có quyền giải mã và xem dữ liệu chi tiêu của mình.
                  Meme cam
                  <br />
                  kết không quảng cáo, không chia sẻ thông tin với bên thứ ba.
                </p>
                <div className="grid grid-cols-1 gap-4 pt-[12.8px] sm:grid-cols-2">
                  {securityFeatures.map((feature) => (
                    <article
                      key={feature.title}
                      className="flex min-h-[94px] flex-col items-start gap-1 border border-sky-200 bg-white/95 p-4 shadow-[0px_1px_2px_#0000000d]"
                    >
                      <div className="flex w-full items-center gap-2">
                        <img
                          className="h-4 w-4 shrink-0"
                          alt="Container"
                          src={feature.icon}
                        />
                        <h4 className="font-['Instrument_Sans',Helvetica] text-base font-bold leading-6 text-slate-900">
                          {feature.title}
                        </h4>
                      </div>
                      <p className="font-['Instrument_Sans',Helvetica] text-xs font-medium leading-4 text-slate-600">
                        {feature.description}
                      </p>
                    </article>
                  ))}
                </div>
              </div>
              <footer className="flex flex-col items-start justify-between gap-2 border-t border-sky-200 pt-4 font-['Instrument_Sans',Helvetica] text-xs leading-4 text-[#00a1ff] sm:flex-row sm:items-center">
                <span className="font-medium">
                  Trung tâm dữ liệu Tier 3 sao lưu 3 vùng độc lập
                </span>
                <span className="font-bold">100% An toàn</span>
              </footer>
            </CardContent>
          </Card>
          <Card className="h-full rounded-[32px] border border-sky-200 bg-[linear-gradient(140deg,rgba(240,249,255,1)_0%,rgba(255,255,255,1)_50%,rgba(236,254,255,0.7)_100%)] shadow-[0px_8px_10px_-6px_#0ea5e91a,0px_20px_25px_-5px_#0ea5e91a]">
            <CardContent className="flex h-full flex-col gap-6 p-6 sm:p-8">
              <div className="flex flex-1 flex-col gap-[11.2px]">
                <div className="flex items-center justify-between gap-4">
                  <img
                    className="h-[67.88px] w-[67.88px] shrink-0"
                    alt="Background"
                    src="https://c.animaapp.com/p_YwkeCgUInjpd8pf0ytHw/img/background.svg"
                  />
                  <div className="flex flex-wrap justify-end gap-2">
                    <Badge className="h-auto whitespace-nowrap rounded-full border border-sky-200 bg-white px-3 py-1 font-['Instrument_Sans',Helvetica] text-xs font-semibold leading-4 text-[#007cf1] shadow-[0px_1px_2px_#0000000d] hover:bg-white">
                      Độ trễ &lt; 0.5s
                    </Badge>
                    <Badge className="h-auto whitespace-nowrap rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-['Instrument_Sans',Helvetica] text-xs font-semibold leading-4 text-[#00c58e] hover:bg-emerald-50">
                      Uptime 99.98%
                    </Badge>
                  </div>
                </div>
                <h3 className="pt-[12.8px] font-['Mulish',Helvetica] text-2xl font-extrabold leading-8 text-slate-900">
                  Đồng bộ tức thì trên mọi thiết bị
                </h3>
                <p className="font-['Instrument_Sans',Helvetica] text-[15px] leading-[24.4px] text-slate-600">
                  Ghi chép bằng điện thoại khi đi cà phê, xem báo cáo chi tiết
                  trên laptop buổi
                  <br />
                  tối. Hỗ trợ hoạt động ngoại tuyến lên đến 30 ngày khi mất
                  mạng.
                </p>
                <div className="grid grid-cols-1 gap-4 pt-[12.8px] sm:grid-cols-2">
                  {supportedPlatforms.map((platform) => (
                    <article
                      key={platform.title}
                      className="flex min-h-[74px] items-center justify-between gap-3 border border-[#bae6fdcc] bg-white p-4 shadow-[0px_1px_2px_#0000000d]"
                    >
                      <div className="flex items-center gap-2.5">
                        <img
                          className="h-5 w-5 shrink-0"
                          alt="Container"
                          src={platform.icon}
                        />
                        <div>
                          <h4 className="font-['Instrument_Sans',Helvetica] text-base font-bold leading-6 text-slate-900">
                            {platform.title}
                          </h4>
                          <p className="font-['Instrument_Sans',Helvetica] text-xs font-medium leading-4 text-slate-600">
                            {platform.description}
                          </p>
                        </div>
                      </div>
                      <span className="whitespace-nowrap font-['Instrument_Sans',Helvetica] text-xs font-bold leading-4 text-[#00b683]">
                        Đã đồng bộ
                      </span>
                    </article>
                  ))}
                </div>
              </div>
              <footer className="flex flex-col items-start justify-between gap-2 border-t border-[#bae6fdb2] pt-4 font-['Instrument_Sans',Helvetica] text-xs leading-4 text-sky-700 sm:flex-row sm:items-center">
                <span className="font-medium">
                  Chế độ Offline-first lưu trữ tới 30 ngày không cần mạng
                </span>
                <span className="font-bold">Tự động khôi phục 100%</span>
              </footer>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};
export const FeaturesPage = (): JSX.Element => {
  return (
    <div
      className="flex min-h-screen w-full flex-col overflow-x-clip bg-white [--radius:0.75rem]"
      data-model-id="3312:3261"
    >
      <main className="flex w-full flex-col">
        <section
          aria-label="MeMe expense management introduction"
          className="w-full border-b border-sky-100 bg-sky-50"
        >
          <img
            className="h-[800px] w-full object-cover object-center sm:h-[500px] lg:h-[800px]"
            alt="MeMe expense management application promotion"
            src="../../../image/banner4.png"
            loading="eager"
          />
        </section>
        <ExpenseTrackingSection />
        <AutomaticTransactionCategorizationSection />
        <WalletAndAccountManagementSection />
        <BudgetAndSavingsGoalsSection />
        <PrivacyAndSyncSection />
      </main>
    </div>
  );
};
export default FeaturesPage;