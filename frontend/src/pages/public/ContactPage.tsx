import * as React from "react";
import { useState } from "react";
import toast from "react-hot-toast";
import { submitPublicFeedback } from "../../api/notifications";
import { AnimatedBar, AnimatedTextNumber } from "../../components/common/ScrollMotion";
import {
  ArrowRight,
  BriefcaseBusiness,
  ChevronDownIcon,
  Clock3,
  KeyRound,
  Lightbulb,
  LockKeyhole,
  Mail,
  MessageCircle,
  Send,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
} from "lucide-react";

type ClassValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | ClassValue[]
  | Record<string, unknown>;

const classNames = (value: ClassValue): string => {
  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }
  if (Array.isArray(value)) {
    return value.map(classNames).filter(Boolean).join(" ");
  }
  if (value && typeof value === "object") {
    return Object.entries(value)
      .filter(([, enabled]) => Boolean(enabled))
      .map(([name]) => name)
      .join(" ");
  }
  return "";
};

const cn = (...inputs: ClassValue[]) =>
  inputs.map(classNames).filter(Boolean).join(" ");

type BadgeVariant = "default" | "secondary" | "destructive" | "outline";
type ButtonVariant =
  | "default"
  | "destructive"
  | "outline"
  | "secondary"
  | "ghost"
  | "link";
type ButtonSize = "default" | "sm" | "lg" | "icon";

const badgeVariants = ({ variant = "default" }: { variant?: BadgeVariant }) =>
  cn(
    "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
    {
      default:
        "border-transparent bg-primary text-primary-foreground shadow hover:bg-primary/80",
      secondary:
        "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
      destructive:
        "border-transparent bg-destructive text-destructive-foreground shadow hover:bg-destructive/80",
      outline: "text-foreground",
    }[variant],
  );

const buttonVariants = ({
  variant = "default",
  size = "default",
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: ClassValue;
}) =>
  cn(
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
    {
      default: "bg-primary text-primary-foreground shadow hover:bg-primary/90",
      destructive:
        "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
      outline:
        "border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground",
      secondary:
        "bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80",
      ghost: "hover:bg-accent hover:text-accent-foreground",
      link: "text-primary underline-offset-4 hover:underline",
    }[variant],
    {
      default: "h-9 px-4 py-2",
      sm: "h-8 rounded-md px-3 text-xs",
      lg: "h-10 rounded-md px-8",
      icon: "h-9 w-9",
    }[size],
    className,
  );

interface AccordionContextValue {
  value: string;
  toggleValue: (value: string) => void;
}

const AccordionContext = React.createContext<AccordionContextValue | null>(null);
const AccordionItemContext = React.createContext<string | null>(null);

const Accordion = ({
  children,
  defaultValue = "",
  onValueChange,
  className,
}: {
  children: React.ReactNode;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  className?: string;
}) => {
  const [value, setValue] = useState(defaultValue);

  const toggleValue = (nextValue: string) => {
    const updatedValue = value === nextValue ? "" : nextValue;
    setValue(updatedValue);
    onValueChange?.(updatedValue);
  };

  return (
    <AccordionContext.Provider value={{ value, toggleValue }}>
      <div className={className}>{children}</div>
    </AccordionContext.Provider>
  );
};

const AccordionItem = ({
  children,
  className,
  value,
}: {
  children: React.ReactNode;
  className?: string;
  value: string;
}) => (
  <AccordionItemContext.Provider value={value}>
    <div className={cn("border-b", className)}>{children}</div>
  </AccordionItemContext.Provider>
);

const AccordionTrigger = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  const accordion = React.useContext(AccordionContext);
  const itemValue = React.useContext(AccordionItemContext);
  const isOpen = accordion?.value === itemValue;

  return (
    <div className="flex">
      <button
        type="button"
        className={cn(
          "flex flex-1 items-center justify-between py-4 text-sm font-medium transition-all hover:underline text-left [&[aria-expanded=true]>svg]:rotate-180",
          className,
        )}
        aria-expanded={isOpen}
        onClick={() => {
          if (itemValue) accordion?.toggleValue(itemValue);
        }}
      >
        {children}
        <ChevronDownIcon className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200" />
      </button>
    </div>
  );
};

const AccordionContent = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  const accordion = React.useContext(AccordionContext);
  const itemValue = React.useContext(AccordionItemContext);
  const isOpen = accordion?.value === itemValue;

  return (
    <div className={cn("overflow-hidden text-sm", className)} hidden={!isOpen}>
      {children}
    </div>
  );
};

type BadgeProps = React.HTMLAttributes<HTMLDivElement> & {
  variant?: BadgeVariant;
};

function Badge({ className, variant, ...props }: Readonly<BadgeProps>) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      className={cn(buttonVariants({ variant, size, className }))}
      ref={ref}
      {...props}
    />
  ),
);
Button.displayName = "Button";

const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "rounded-xl border bg-card text-card-foreground shadow",
      className,
    )}
    {...props}
  />
));
Card.displayName = "Card";

const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex flex-col space-y-1.5 p-6", className)}
    {...props}
  />
));
CardHeader.displayName = "CardHeader";

const CardTitle = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("font-semibold leading-none tracking-tight", className)}
    {...props}
  />
));
CardTitle.displayName = "CardTitle";

const CardDescription = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("text-sm text-muted-foreground", className)}
    {...props}
  />
));
CardDescription.displayName = "CardDescription";

const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("p-6 pt-0", className)} {...props} />
));
CardContent.displayName = "CardContent";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => (
    <input
      type={type}
      className={cn(
        "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        className,
      )}
      ref={ref}
      {...props}
    />
  ),
);
Input.displayName = "Input";

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentProps<"textarea">
>(({ className, ...props }, ref) => (
  <textarea
    className={cn(
      "flex min-h-[60px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
      className,
    )}
    ref={ref}
    {...props}
  />
));
Textarea.displayName = "Textarea";

const quickSolutions = [
  {
    title: "Đồng bộ giữa điện thoại và Web bị trễ",
    description:
      "Kéo xuống ở màn hình chính để ép đồng bộ tức thì, hoặc vào Cài đặt → Đồng bộ E2EE → Làm mới phiên. Nếu mất mạng, giao dịch vẫn được lưu offline tới 30 ngày.",
  },
  {
    title: "Đổi điện thoại hoặc quên mã PIN ứng dụng",
    description: "",
  },
  {
    title: "Chuyển tiền giữa 2 ví bị tính vào chi tiêu",
    description: "",
  },
  {
    title: "Xuất sao kê hoặc xóa toàn bộ dữ liệu",
    description: "",
  },
];

const contactChannels = [
  {
    badge: "Trực tuyến",
    badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-700",
    icon: MessageCircle,
    iconClass: "bg-sky-100 text-sky-600",
    title: "Live Chat 24/7",
    description: (
      <>
        Hỗ trợ lỗi đồng bộ ví,
        <br />
        hướng dẫn ghi chép nhanh
        <br />
        và cài đặt ngân sách.
      </>
    ),
    detail: "Phản hồi TB: < 5 phút",
    action: "Mở hộp chat ngay",
    featured: true,
  },
  {
    badge: "Tài khoản & Hóa đơn",
    badgeClass: "border-sky-200 bg-sky-50 text-sky-700",
    icon: Mail,
    iconClass: "bg-blue-100 text-blue-600",
    title: "Email Chuyên viên",
    description: (
      <>
        Giải đáp gói Meme Pro,
        <br />
        xuất hóa đơn VAT và yêu
        <br />
        cầu khôi phục tài khoản.
      </>
    ),
    detail: "hotro@meme.vn",
    action: "Gửi thư hỗ trợ",
  },
  {
    badge: "Ưu tiên cao",
    badgeClass: "border-amber-200 bg-amber-50 text-amber-800",
    icon: ShieldAlert,
    iconClass: "bg-amber-100 text-amber-600",
    title: "Khẩn cấp Bảo mật",
    description: (
      <>
        Khóa phiên đăng nhập
        <br />
        từ xa khi mất điện thoại
        <br />
        hoặc phát hiện truy cập lạ.
      </>
    ),
    detail: "Xử lý trong < 10 phút",
    action: "Xem quy trình khóa",
    detailClass: "text-amber-800",
  },
  {
    badge: "Đối tác B2B",
    badgeClass: "border-sky-200 bg-sky-50 text-sky-700",
    icon: BriefcaseBusiness,
    iconClass: "bg-indigo-100 text-indigo-600",
    title: "Hợp tác B2B",
    description: (
      <>
        Kết nối API ngân hàng,
        <br />
        gói phúc lợi doanh nghiệp
        <br />
        và hợp tác nội dung.
      </>
    ),
    detail: "hotro@meme.vn",
    action: "Liên hệ hợp tác",
  },
];

const securityRules = [
  {
    icon: LockKeyhole,
    iconClass: "bg-sky-100 text-sky-600",
    title: "Không hỏi mật khẩu",
    description: (
      <>
        Nhân viên Meme không bao giờ
        <br />
        yêu cầu mật khẩu đăng nhập
        <br />
        hoặc mã PIN ứng dụng của bạn.
      </>
    ),
  },
  {
    icon: Smartphone,
    iconClass: "bg-amber-100 text-amber-600",
    title: "Không hỏi mã OTP",
    description: (
      <>
        Tuyệt đối không cung cấp mã
        <br />
        OTP ngân hàng, số thẻ CVV hay
        <br />
        mã xác thực 2FA qua chat hoặc
        <br />
        email.
      </>
    ),
  },
  {
    icon: KeyRound,
    iconClass: "bg-emerald-100 text-emerald-600",
    title: "Không xin khóa E2EE",
    description: (
      <>
        Khóa giải mã cá nhân chỉ lưu
        <br />
        trên thiết bị của bạn; chỉ liên hệ
        <br />
        qua tên miền chính thức <strong className="font-bold">meme.vn</strong>.
      </>
    ),
  },
];

const FieldLabel = ({
  children,
  required = false,
}: {
  children: React.ReactNode;
  required?: boolean;
}) => (
  <label className="text-xs font-bold leading-4 text-slate-900">
    {children} {required && <span className="text-rose-700">*</span>}
  </label>
);

const SupportForm = () => {
  const [senderName, setSenderName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [category, setCategory] = useState("Hỗ trợ đồng bộ & sử dụng");
  const [deviceInfo, setDeviceInfo] = useState("Trình duyệt Web / Mobile");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!senderName.trim() || !senderEmail.trim() || !message.trim()) {
      toast.error("Vui lòng nhập đầy đủ họ tên, email và nội dung mô tả.");
      return;
    }
    setSubmitting(true);
    try {
      await submitPublicFeedback({
        senderName: senderName.trim(),
        senderEmail: senderEmail.trim(),
        category,
        subject: category,
        deviceInfo: deviceInfo.trim(),
        message: message.trim(),
      });
      setSubmitted(true);
      toast.success("Đã gửi yêu cầu hỗ trợ! Quản trị viên sẽ phản hồi qua Gmail của bạn.");
      setMessage("");
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Không thể gửi yêu cầu hỗ trợ. Vui lòng thử lại.";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="rounded-[32px] border-[#bae6fdcc] bg-white shadow-none">
      <CardContent className="flex flex-col gap-6 p-6 sm:p-8">
        <div className="flex flex-col gap-3 border-b border-sky-100 pb-5">
          <div>
            <h1 className="font-['Mulish',Helvetica] text-2xl sm:text-[32px] font-bold leading-tight sm:leading-10 text-slate-900">
              Biểu mẫu gửi yêu cầu hỗ trợ
            </h1>
            <p className="font-['Instrument_Sans',Helvetica] text-sm sm:text-[15px] leading-6 text-slate-600 mt-1">
              Điền thông tin bên dưới, quản trị viên sẽ tiếp nhận và gửi phản hồi trực tiếp về Gmail của bạn.
            </p>
          </div>
          <Badge className="w-fit gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-bold text-[#007bff] hover:bg-sky-50">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Mã hóa TLS 1.3
          </Badge>
        </div>
        <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
          <div className="flex flex-col gap-5 md:flex-row">
            <div className="flex flex-1 flex-col gap-1.5">
              <FieldLabel required>Họ và tên</FieldLabel>
              <Input
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="Nhập họ tên của bạn"
                required
                className="h-auto rounded-[15px] border-sky-200 bg-[#f0f9ff66] px-4 py-3 text-[15px] text-slate-900 shadow-none focus-visible:ring-sky-300"
              />
            </div>
            <div className="flex flex-1 flex-col gap-1.5">
              <FieldLabel required>Email nhận phản hồi (Gmail)</FieldLabel>
              <Input
                type="email"
                value={senderEmail}
                onChange={(e) => setSenderEmail(e.target.value)}
                placeholder="example@gmail.com"
                required
                className="h-auto rounded-[15px] border-sky-200 bg-[#f0f9ff66] px-4 py-3 text-[15px] text-slate-900 shadow-none focus-visible:ring-sky-300"
              />
            </div>
          </div>
          <div className="flex flex-col gap-5 md:flex-row">
            <div className="flex flex-1 flex-col gap-1.5">
              <FieldLabel>Phân loại vấn đề</FieldLabel>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-auto rounded-[15px] border border-sky-200 bg-[#f0f9ff66] px-4 py-3 text-[15px] text-slate-900 focus:outline-none focus:ring-1 focus:ring-sky-300"
              >
                <option value="Hỗ trợ đồng bộ & sử dụng">Hỗ trợ đồng bộ &amp; sử dụng</option>
                <option value="Lỗi tài khoản & đăng nhập">Lỗi tài khoản &amp; đăng nhập</option>
                <option value="Góp ý tính năng mới">Góp ý tính năng mới</option>
                <option value="Hợp tác / Gói dịch vụ">Hợp tác / Gói dịch vụ</option>
                <option value="Khác">Khác</option>
              </select>
            </div>
            <div className="flex flex-1 flex-col gap-1.5">
              <FieldLabel>Thiết bị đang sử dụng</FieldLabel>
              <Input
                value={deviceInfo}
                onChange={(e) => setDeviceInfo(e.target.value)}
                placeholder="VD: iPhone, Android, Chrome Windows..."
                className="h-auto rounded-[15px] border-sky-200 bg-[#f0f9ff66] px-4 py-3 text-[15px] text-slate-900 shadow-none focus-visible:ring-sky-300"
              />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <FieldLabel required>Mô tả chi tiết</FieldLabel>
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Mô tả ngắn gọn vấn đề bạn gặp phải hoặc câu hỏi muốn gửi tới quản trị viên (không nhập mật khẩu hay mã OTP)..."
              required
              className="min-h-[120px] resize-none rounded-[12px] border-sky-200 bg-[#f0f9ff66] px-4 py-3 text-[15px] leading-6 text-slate-800 shadow-none focus-visible:ring-sky-300"
            />
          </div>
          <div className="flex flex-col items-start justify-between gap-4 pt-2 sm:flex-row sm:items-center">
            <span className="inline-flex items-center gap-1.5 text-[13px] font-medium leading-4 text-slate-600">
              <Clock3 className="h-4 w-4 text-sky-500" aria-hidden="true" />
              Phản hồi sẽ được gửi về Gmail của bạn
            </span>
            <Button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto h-auto gap-2 rounded-[15px] bg-sky-500 px-7 py-3.5 text-sm font-semibold tracking-[0.2px] text-white shadow-[0px_4px_6px_-4px_#38bdf84c,0px_10px_15px_-3px_#38bdf84c] hover:bg-sky-600"
            >
              {submitting ? "Đang gửi..." : "Gửi yêu cầu hỗ trợ"}
              <Send className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
          {submitted && (
            <div
              className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm font-medium text-emerald-700"
              role="status"
            >
              Yêu cầu hỗ trợ đã được ghi nhận và chuyển tới Quản trị viên. Kết quả phản hồi sẽ được gửi về email <strong>{senderEmail || "của bạn"}</strong>.
            </div>
          )}
        </form>
      </CardContent>
    </Card>
  );
};

const QuickSolutions = () => (
  <Card className="rounded-[32px] border-[#bae6fdcc] bg-white shadow-none">
    <CardHeader className="p-7 pb-0">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
          <Lightbulb className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <CardTitle className="font-['Mulish',Helvetica] text-2xl font-extrabold leading-8 text-slate-900">
            Gợi ý giải pháp nhanh
          </CardTitle>
          <CardDescription className="text-xs font-medium leading-4 text-slate-600">
            <AnimatedTextNumber text="82%" className="font-bold text-sky-600" /> thắc mắc được xử lý trong 30 giây
          </CardDescription>
        </div>
      </div>
      <div className="mt-4 space-y-2 rounded-2xl border border-sky-100 bg-sky-50/60 p-3.5">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
          <span>Tỷ lệ phản hồi đúng hạn qua Email &amp; Chat</span>
          <AnimatedTextNumber text="98.5%" className="text-emerald-600 font-bold" />
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
          <AnimatedBar percent={98.5} className="h-full rounded-full bg-gradient-to-r from-sky-500 to-emerald-500" />
        </div>
      </div>
    </CardHeader>
    <CardContent className="p-7 pt-5">
      <Accordion
        defaultValue="solution-0"
        className="space-y-3.5"
      >
        {quickSolutions.map((solution, index) => (
          <AccordionItem
            key={solution.title}
            value={`solution-${index}`}
            className={`border px-4 ${
              index === 0
                ? "border-sky-200 bg-[#f0f9ff99]"
                : "border-[#bae6fdcc] bg-[#f0f9ff66]"
            }`}
          >
            <AccordionTrigger className="py-4 text-left text-base font-bold leading-6 text-slate-900 hover:no-underline">
              {solution.title}
            </AccordionTrigger>
            {solution.description && (
              <AccordionContent className="pb-4 text-[13px] leading-[21.1px] text-slate-600">
                {solution.description}
              </AccordionContent>
            )}
          </AccordionItem>
        ))}
      </Accordion>
    </CardContent>
  </Card>
);

export const ContactPage = (): JSX.Element => {
  return (
    <div
      className="flex min-h-screen w-full flex-col overflow-x-clip bg-white"
      data-model-id="38:1426"
    >
      <main className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col items-stretch">
        <section className="border-b border-sky-100 bg-[linear-gradient(180deg,rgba(240,249,255,0.8)_0%,rgba(240,249,255,0.4)_50%,rgba(255,255,255,1)_100%)] px-4 pb-[60px] pt-12 sm:pt-24 sm:px-11">
          <div className="mx-auto grid max-w-[1192px] gap-10 xl:grid-cols-12">
            <div className="xl:col-span-7">
              <SupportForm />
            </div>
            <div className="xl:col-span-5">
              <QuickSolutions />
            </div>
          </div>
        </section>

        <section className="border-b border-sky-100 bg-white px-5 py-[15px] pb-[50px]">
          <div className="mx-auto flex max-w-[1240px] flex-col gap-12 px-6">
            <header className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
              <h2 className="font-['Mulish',Helvetica] text-[40px] font-bold leading-[48px] tracking-[-0.2px] text-slate-900">
                Phân loại{" "}
                <span className="text-[#1369ff]">kênh liên hệ nhanh</span>
              </h2>
              <p className="text-xs font-medium leading-4 text-slate-600">
                Chọn đúng kênh để được xử lý nhanh hơn gấp 3 lần
              </p>
            </header>
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
              {contactChannels.map((channel) => (
                <Card
                  key={channel.title}
                  className={`rounded-[32px] shadow-none ${
                    channel.featured
                      ? "border-2 border-sky-500 bg-[linear-gradient(129deg,rgba(240,249,255,0.9)_0%,rgba(255,255,255,1)_50%,rgba(236,254,255,0.6)_100%)] shadow-[0px_8px_10px_-6px_#0ea5e926,0px_20px_25px_-5px_#0ea5e926]"
                      : "border-[#bae6fdcc] bg-white"
                  }`}
                >
                  <CardContent className="flex h-full flex-col gap-5 p-6">
                    <div className="flex flex-1 flex-col gap-1.5">
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <span
                          className={`flex h-12 w-12 items-center justify-center rounded-2xl ${channel.iconClass}`}
                        >
                          <channel.icon
                            className="h-6 w-6"
                            aria-hidden="true"
                          />
                        </span>
                        <Badge
                          className={`w-fit rounded-full border px-2.5 py-1 text-xs font-bold hover:bg-inherit ${channel.badgeClass}`}
                        >
                          {channel.featured && (
                            <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-[#0CEE00]" />
                          )}
                          {channel.badge && <span className="text-[13px]">{channel.badge}</span>}
                        </Badge>
                      </div>
                      <h3 className="pt-2.5 text-xl font-bold leading-7 text-slate-900">
                        {channel.title}
                      </h3>
                      <p className="text-[15px] leading-6 text-slate-600">
                        {channel.description}
                      </p>
                      <p
                        className={`pt-2.5 text-xs font-semibold leading-4 ${channel.detailClass || "text-sky-700"}`}
                      >
                        {channel.detail}
                      </p>
                    </div>
                    <Button
                      type="button"
                      className={`h-auto w-full gap-2 rounded-[15px] px-4 py-2.5 text-sm font-semibold tracking-[0.2px] ${
                        channel.featured
                          ? "bg-sky-500 text-white hover:bg-sky-600"
                          : "border border-sky-200 bg-white text-[#444444] hover:bg-sky-50"
                      }`}
                    >
                      {channel.action}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="border-b border-sky-100 bg-white px-5 pb-[50px] pt-[25px]">
          <div className="mx-auto grid max-w-[1192px] gap-8 rounded-[32px] border-2 border-sky-200 bg-white p-6 sm:p-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <Badge className="gap-1.5 rounded-full border border-sky-200 bg-white px-3.5 py-1 text-xs font-bold text-[#0083ff] shadow-sm hover:bg-white">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Lưu ý an toàn bảo mật
              </Badge>
              <h2 className="mt-4 font-['Mulish',Helvetica] text-[28px] font-bold leading-9 tracking-[-0.07px] text-slate-900">
                Nguyên tắc <span className="text-[#0083ff]">3 KHÔNG</span>
                <br />
                khi liên hệ hỗ trợ Meme
              </h2>
              <p className="mt-4 text-[15px] leading-[24.4px] text-slate-600">
                Với kiến trúc bảo mật Zero-Knowledge và mã hóa
                <br />
                AES-256, dữ liệu tài chính chỉ thuộc quyền kiểm
                <br />
                soát của riêng bạn. Hãy cảnh giác với mọi yêu cầu
                <br />
                mạo danh nhân viên Meme.
              </p>
            </div>
            <div className="grid gap-4 lg:col-span-8 md:grid-cols-3">
              {securityRules.map((rule) => (
                <Card
                  key={rule.title}
                  className="rounded-[15px] border-sky-200 bg-[#fffffff2] shadow-sm"
                >
                  <CardContent className="p-5">
                    <span
                      className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${rule.iconClass}`}
                    >
                      <rule.icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="text-base font-bold leading-6 text-slate-900">
                      {rule.title}
                    </h3>
                    <p className="mt-2 text-[13px] leading-5 text-slate-600">
                      {rule.description}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default ContactPage;