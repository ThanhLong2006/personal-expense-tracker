import { ArrowRightIcon, CheckIcon, SearchIcon, StarIcon } from "lucide-react";
import {
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  useMemo,
  useState,
} from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import { AnimatedBar, AnimatedTextNumber } from "../../components/common/ScrollMotion";
import { getPublicNews, type NewsArticle } from "../../api/systemInfo";
import { resolveSystemAssetUrl } from "../../hooks/usePublicSystemInfo";

const assetBase = "https://c.animaapp.com/q314I1-Hkyg1LKZILHLECw/img/";

const categories = [
  "Tất cả (6)",
  "Mẹo tiết kiệm",
  "Quản lý ngân sách",
  "Cập nhật Meme",
  "Bảo mật & Đa ví",
];

const statistics = [
  {
    value: "+28.4%",
    label: "Tỷ lệ tiết kiệm TB",
    className: "text-[#0c91db]",
  },
  {
    value: "3.2M ₫",
    label: "Tích lũy thêm/tháng",
    className: "text-slate-900",
  },
  {
    value: "89%",
    label: "Duy trì sau 6 tháng",
    className: "bg-emerald-50 text-[#08dd5a] border-emerald-200",
  },
];

const tools = [
  {
    icon: "background-shadow-1.svg",
    badge: "Phổ biến nhất",
    title: "Máy tính 50/30/20",
    description:
      "Nhập thu nhập hàng tháng để nhận ngay hạn mức cho Nhu cầu, Mong muốn và Tiết kiệm.",
    action: "Tính ngân sách ngay",
    to: "/features",
    featured: true,
  },
  {
    icon: "background-border.svg",
    badge: "Miễn phí 100%",
    title: "Quỹ dự phòng 6 tháng",
    description:
      "Xác định số tiền cần tích lũy để an toàn tài chính và lộ trình đạt mục tiêu theo từng tháng.",
    action: "Lập kế hoạch quỹ",
    to: "/register",
    rows: [
      ["Chi phí thiết yếu/tháng:", "12.000.000 ₫"],
      ["Quỹ an toàn đề xuất (6T):", "72.000.000 ₫"],
      ["Thời gian đạt (4M/tháng):", "18 tháng"],
    ],
  },
  {
    icon: "background-border-1.svg",
    badge: "12.4K+ lượt dùng",
    title: "Bộ mẫu Sổ thu chi 2026",
    description:
      "Trọn bộ biểu mẫu theo dõi chi tiêu gia đình, du lịch và checklist rà soát hóa đơn định kỳ.",
    action: "Khám phá tài nguyên",
    to: "/register",
    checklist: [
      "Mẫu ngân sách gia đình 12 tháng",
      "Bảng theo dõi trả nợ thẻ tín dụng",
      "Đồng bộ trực tiếp vào app Meme",
    ],
  },
];

const FEATURED_ARTICLE_ID = "bao-cao-2026-tiet-kiem-28-4-tu-dong-hoa-50-30-20";

const articles = [
  {
    id: "quy-tac-50-30-20-chia-luong-tu-dong",
    image: "quy-t-c-50-30-20-tr-n--ng-d-ng-meme.png",
    category: "Quản lý ngân sách",
    hot: "HOT • Đọc nhiều",
    views: "24.8K lượt xem",
    date: "19/11/2026",
    reading: "6 phút đọc",
    title:
      'Quy tắc 50/30/20: Cách chia lương tự động để không còn "cháy túi" cuối tháng',
    description:
      "Hướng dẫn từng bước thiết lập 3 rổ ngân sách thông minh trên Meme giúp 84% người mới cắt giảm chi tiêu cảm tính ngay trong tháng đầu tiên.",
    metric: "+4.200.000 ₫/tháng",
  },
  {
    id: "lo-trinh-tich-luy-100-trieu-dau-tien",
    image: "k--ho-ch-t-ch-l-y-100-tri-u---u-ti-n.png",
    category: "Mẹo tiết kiệm",
    hot: "HOT • Xu hướng",
    views: "19.2K lượt xem",
    date: "17/11/2026",
    reading: "7 phút đọc",
    title:
      "Lộ trình tích lũy 100 triệu đầu tiên trong 18 tháng với thu nhập 18 triệu/tháng",
    description:
      "Cách kết hợp hũ tiết kiệm tự động theo ngày và cắt giảm các khoản đăng ký định kỳ bị lãng quên giúp tăng tốc mục tiêu lên 35%.",
    progress: 68.5,
  },
  {
    id: "meme-4-2-ban-phim-3-giay-va-dong-tien-6-thang",
    image: "c-p-nh-t-meme-4-2.png",
    category: "Cập nhật Meme",
    views: "7.4K xem",
    date: "15/11/2026",
    reading: "4 phút đọc",
    title:
      "Meme 4.2: Ra mắt bàn phím ghi chép 3 giây & đối chiếu dòng tiền 6 tháng",
    description:
      "Giảm 82% thao tác nhập liệu và tự động gợi ý đúng danh mục với độ chính xác 98%.",
  },
  {
    id: "ma-hoa-zero-knowledge-aes-256-tai-chinh",
    image: "b-o-m-t-zero-knowledge-tr-n-meme.png",
    category: "Bảo mật & Đa ví",
    views: "6.1K xem",
    date: "12/11/2026",
    reading: "5 phút đọc",
    title:
      "Hiểu đúng về mã hóa Zero-Knowledge & AES-256 khi dùng app tài chính",
    description:
      "Tại sao chỉ mình bạn mới có khóa giải mã lịch sử giao dịch và số dư tài khoản của…",
  },
  {
    id: "7-khoan-chi-tieu-vo-hinh-3-1-trieu",
    category: "Mẹo tiết kiệm",
    views: "9.8K xem",
    date: "10/11/2026",
    title:
      '7 khoản "chi tiêu vô hình" âm thầm ngốn 3.1 triệu/tháng và cách cắt giảm nhẹ nhàng',
    description:
      "Phí giao hàng, gói app ít dùng và cà phê ngẫu hứng chiếm tới 18% tổng chi tiêu hàng tháng của nhân viên văn phòng.",
  },
  {
    id: "quan-ly-4-vi-ngan-hang-khong-lech-bao-cao",
    category: "Bảo mật & Đa ví",
    views: "5.9K xem",
    date: "06/11/2026",
    title:
      "Quản lý 4 ví ngân hàng & thẻ tín dụng trên 1 màn hình mà không lệch báo cáo",
    description:
      "Hướng dẫn tách giao dịch chuyển tiền nội bộ và đặt lịch nhắc thanh toán sao kê thẻ tín dụng trước 3 ngày.",
  },
];

const chartBars = [
  { label: "18–24 tuổi", before: 9, after: 20 },
  { label: "25–30 tuổi", before: 12, after: 28 },
  { label: "31–38 tuổi", before: 14, after: 30 },
  { label: "Gia đình trẻ", before: 11, after: 25 },
];

const cn = (...classes: Array<string | false | null | undefined>) =>
  classes.filter(Boolean).join(" ");

function Badge({
  className,
  variant,
  children,
  ...props
}: HTMLAttributes<HTMLSpanElement> & {
  variant?: "default" | "outline";
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border border-transparent px-2 py-0.5 text-xs font-semibold",
        variant === "outline" ? "border-slate-200 bg-white" : "",
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}

function Button({
  className,
  variant = "default",
  type = "button",
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "outline" | "ghost";
  children: ReactNode;
}) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
        variant === "default" && "bg-sky-500 text-white hover:bg-sky-600",
        variant === "outline" &&
          "border border-slate-200 bg-white text-slate-900 hover:bg-sky-500 string hover:text-white focus-visible:ring-sky-500",
        variant === "ghost" &&
          "bg-transparent text-slate-700 hover:bg-sky-500 focus-visible:ring-sky-50 ",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

function Card({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement> & { children: ReactNode }) {
  return (
    <div
      className={cn("rounded-xl border border-slate-200", className)}
      {...props}
    >
      {children}
    </div>
  );
}

function CardHeader({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement> & { children: ReactNode }) {
  return (
    <div className={cn("flex flex-col", className)} {...props}>
      {children}
    </div>
  );
}

function CardContent({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement> & { children: ReactNode }) {
  return (
    <div className={className} {...props}>
      {children}
    </div>
  );
}

function CardFooter({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement> & { children: ReactNode }) {
  return (
    <div className={className} {...props}>
      {children}
    </div>
  );
}

function CardTitle({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLHeadingElement> & { children: ReactNode }) {
  return (
    <h3 className={className} {...props}>
      {children}
    </h3>
  );
}

function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition-colors placeholder:text-slate-400 focus-visible:border-sky-400 focus-visible:ring-2 focus-visible:ring-sky-200",
        className
      )}
      {...props}
    />
  );
}

function Progress({ value, className }: { value: number; className?: string }) {
  const safeValue = Math.max(0, Math.min(100, value));

  return (
    <div
      className={cn(
        "h-2 w-full overflow-hidden rounded-full bg-slate-200",
        className
      )}
    >
      <AnimatedBar
        percent={safeValue}
        className="h-full rounded-full bg-sky-500"
      />
    </div>
  );
}

function SectionHeading({
  children,
  accent,
}: {
  children: string;
  accent: string;
}) {
  return (
    <h2 className="font-['Mulish'] text-3xl font-bold tracking-[-0.5px] text-slate-900 sm:text-[40px] sm:leading-[48px]">
      {children} <span className="text-sky-600">{accent}</span>
    </h2>
  );
}

function ArticleMeta({ date, reading }: { date: string; reading?: string }) {
  return (
    <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
      <span>{date}</span>
      {reading && (
        <>
          <span>•</span>
          <span>{reading}</span>
        </>
      )}
    </div>
  );
}

function ToolCard({ tool }: { tool: (typeof tools)[number] }) {
  return (
    <Card
      className={`flex h-full flex-col rounded-[32px] border bg-white p-1 shadow-[0_8px_25px_-15px_rgba(14,165,233,.45)] ${
        tool.featured ? "border-2 border-sky-500" : "border-sky-200"
      }`}
    >
      <CardHeader className="gap-4 p-6 pb-3">
        <div className="flex items-center justify-between">
          <img className="h-11 w-11" src={`${assetBase}${tool.icon}`} alt="" />
          <Badge
            variant="outline"
            className="rounded-full border-sky-200 bg-sky-50 px-3 py-1 text-xs font-bold text-sky-600"
          >
            {tool.badge}
          </Badge>
        </div>
        <CardTitle className="font-['Instrument_Sans'] text-xl text-slate-900">
          {tool.title}
        </CardTitle>
        <p className="text-[15px] leading-6 text-slate-600">
          {tool.description}
        </p>
      </CardHeader>
      <CardContent className="flex-1 px-6">
        {tool.featured && (
          <div className="space-y-3 border border-sky-200 bg-sky-50/70 p-4">
            <div className="flex justify-between text-xs">
              <span className="text-slate-600">Ví dụ thu nhập:</span>
              <strong>
                <AnimatedTextNumber text="20.000.000 ₫" />
              </strong>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <AnimatedBar percent={100} className="flex h-full overflow-hidden rounded-full">
                <div className="w-1/2 bg-[#00a6f2]" />
                <div className="w-[30%] bg-[#00d8ff]" />
                <div className="flex-1 bg-[#00e79a]" />
              </AnimatedBar>
            </div>
            <div className="grid grid-cols-3 text-center text-xs">
              <div>
                <strong className="text-[#00a6f2]">
                  <AnimatedTextNumber text="10.0M" />
                </strong>
                <p className="text-slate-600">Thiết yếu</p>
              </div>
              <div>
                <strong className="text-[#00d8ff]">
                  <AnimatedTextNumber text="6.0M" />
                </strong>
                <p className="text-slate-600">Cá nhân</p>
              </div>
              <div>
                <strong className="text-[#00e79a]">
                  <AnimatedTextNumber text="4.0M" />
                </strong>
                <p className="text-slate-600">Tiết kiệm</p>
              </div>
            </div>
          </div>
        )}

        {tool.rows && (
          <div className="space-y-3 border border-sky-100 bg-sky-50/50 p-4 text-xs">
            {tool.rows.map(([label, value]) => (
              <div className="flex justify-between gap-3" key={label}>
                <span className="text-slate-600">{label}</span>
                <strong className="whitespace-nowrap">
                  <AnimatedTextNumber text={value} />
                </strong>
              </div>
            ))}
          </div>
        )}

        {tool.checklist && (
          <div className="space-y-3 border border-sky-100 bg-sky-50/50 p-4 text-xs font-semibold text-slate-900">
            {tool.checklist.map((item) => (
              <div className="flex items-start gap-2" key={item}>
                <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-sky-500" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
      <CardFooter className="p-6 pt-4">
        <Link
          to={tool.to}
          className={`inline-flex items-center justify-center gap-2 text-sm font-medium transition-colors h-auto w-full rounded-[15px] py-3 ${
            tool.featured
              ? "bg-sky-500 text-white hover:bg-sky-600"
              : "border border-sky-200 bg-white text-sky-500 hover:bg-sky-50"
          }`}
        >
          {tool.action}
          <ArrowRightIcon className="h-4 w-4" />
        </Link>
      </CardFooter>
    </Card>
  );
}

function LargeArticleCard({ article }: { article: (typeof articles)[number] }) {
  return (
    <Link to={`/blog/${article.id}`} className="group block">
      <Card className="h-full overflow-hidden rounded-[32px] border-2 border-sky-500 bg-[linear-gradient(138deg,rgba(240,249,255,.9),white_50%,rgba(236,254,255,.6))] shadow-[0_15px_25px_-20px_rgba(14,165,233,.8)] transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-xl">
        <CardContent className="p-6">
          <div
            className="relative h-56 rounded-3xl border border-sky-200 bg-cover bg-center transition-transform duration-300 group-hover:scale-[1.01]"
            style={{ backgroundImage: `url("${assetBase}${article.image}")` }}
          >
            <div className="absolute left-3 top-3 flex flex-wrap gap-2">
              {article.hot && (
                <Badge className="rounded-full bg-sky-500 text-white">
                  <StarIcon className="mr-1 h-3 w-3" />
                  {article.hot}
                </Badge>
              )}
              <Badge className="rounded-full bg-white text-sky-600">
                {article.category}
              </Badge>
            </div>
            <Badge className="absolute bottom-3 right-3 rounded-full bg-white text-slate-900">
              {article.views}
            </Badge>
          </div>
          <div className="space-y-3 pt-4">
            <ArticleMeta date={article.date} reading={article.reading} />
            <h3 className="font-['Mulish'] text-2xl font-extrabold leading-8 text-slate-900 transition-colors group-hover:text-sky-600">
              {article.title}
            </h3>
            <p className="text-[15px] leading-6 text-slate-600">
              {article.description}
            </p>
            {article.metric && (
              <div className="flex items-center justify-between border border-sky-200 bg-white p-4">
                <div>
                  <p className="text-xs text-slate-600">
                    Hiệu quả tiết kiệm trung bình
                  </p>
                  <strong className="font-['Mulish'] text-xl text-sky-700">
                    <AnimatedTextNumber text={article.metric} />
                  </strong>
                </div>
                <img className="h-10 w-28" src={`${assetBase}svg.svg`} alt="" />
              </div>
            )}

            {article.progress && (
              <div className="space-y-2 border border-sky-200 bg-white p-4 text-xs">
                <div className="flex justify-between gap-3">
                  <span>Tiến độ mẫu sau 12 tháng</span>
                  <strong className="text-sky-700">
                    68.5M / 100M (<AnimatedTextNumber text="68.5%" />)
                  </strong>
                </div>
                <Progress value={article.progress} className="h-2.5 bg-sky-100" />
              </div>
            )}

            <div className="flex items-center justify-end pt-1 text-xs font-bold text-sky-600">
              <span className="inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                Đọc chi tiết bài viết
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

function SmallArticleCard({ article }: { article: (typeof articles)[number] }) {
  return (
    <Link to={`/blog/${article.id}`} className="group block">
      <Card className="h-full rounded-[32px] border-sky-200 bg-white shadow-[0_8px_20px_-20px_rgba(14,165,233,.9)] transition-all duration-300 group-hover:-translate-y-1 group-hover:border-sky-400 group-hover:shadow-lg">
        <CardContent className="space-y-3 p-6">
          <div className="flex items-center justify-between gap-3">
            <Badge
              variant="outline"
              className="rounded-full border-sky-200 bg-sky-50 text-sky-700"
            >
              {article.category}
            </Badge>
            <span className="text-xs text-slate-600">
              {article.views} • {article.date}
            </span>
          </div>
          <h3 className="font-['Instrument_Sans'] text-xl font-bold leading-7 text-slate-900 transition-colors group-hover:text-sky-600">
            {article.title}
          </h3>
          <p className="text-[15px] leading-6 text-slate-600">
            {article.description}
          </p>
          <div className="flex items-center justify-end pt-1 text-xs font-bold text-sky-600">
            <span className="inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
              Đọc bài viết
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

export const BlogPage = (): JSX.Element => {
  const [activeCategory, setActiveCategory] = useState(categories[0]);
  const [search, setSearch] = useState("");

  const { data: liveNewsRes } = useQuery({
    queryKey: ["public", "news"],
    queryFn: () => getPublicNews({ page: 0, size: 50 }),
    staleTime: 30_000,
  });

  const liveNews: NewsArticle[] = useMemo(
    () => liveNewsRes?.data?.content || [],
    [liveNewsRes]
  );

  const dynamicCategories = useMemo(() => {
    const extra = liveNews
      .map((n) => n.category)
      .filter((c) => c && !categories.includes(c));
    return [...categories, ...Array.from(new Set(extra))];
  }, [liveNews]);

  const filteredLiveNews = useMemo(() => {
    const query = search.trim().toLowerCase();
    return liveNews.filter((item) => {
      const matchesCategory =
        activeCategory === categories[0] || item.category === activeCategory;
      const matchesSearch =
        !query ||
        item.title.toLowerCase().includes(query) ||
        (item.summary || "").toLowerCase().includes(query) ||
        item.content.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [liveNews, activeCategory, search]);

  const visibleArticles = useMemo(() => {
    const query = search.trim().toLowerCase();

    return articles.filter((article) => {
      const matchesCategory =
        activeCategory === categories[0] || article.category === activeCategory;
      const matchesSearch =
        !query ||
        article.title.toLowerCase().includes(query) ||
        article.description.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, search]);

  const largeArticles = visibleArticles.filter((article) => article.image);
  const compactArticles = visibleArticles.filter((article) => !article.image);

  return (
    <div
      className="flex min-h-screen w-full flex-col overflow-x-clip bg-white"
      data-model-id="32:855"
    >
      <main className="w-full flex-1 bg-white text-slate-900">
        <section
          aria-label="Banner minh họa quản lý tài chính"
          className="overflow-hidden bg-sky-50"
        >
          <img
            src="/image/banner-tin-tuc.png"
            alt="Minh họa việc lập kế hoạch và theo dõi tài chính cá nhân"
            loading="lazy"
            className="h-[750px] w-full object-cover object-center sm:h-[500px] lg:h-[750px]"
          />
        </section>
        <section className="border-b border-sky-100 bg-white px-4 py-8 sm:px-5">
          <div className="mx-auto flex max-w-[1240px] flex-col gap-4 rounded-[32px] border border-sky-200 bg-[linear-gradient(90deg,rgba(240,249,255,.9),white_50%,rgba(240,249,255,.7))] p-5 shadow-[0_10px_20px_-15px_rgba(14,165,233,.8)] lg:flex-row lg:items-center lg:justify-between">
            <nav
              aria-label="Danh mục bài viết"
              className="flex flex-wrap gap-2"
            >
              {dynamicCategories.map((category, index) => (
                <Button
                  key={category}
                  type="button"
                  variant={
                    index === 0 && activeCategory === categories[0]
                      ? "default"
                      : "outline"
                  }
                  className={`h-auto rounded-full px-4 py-2 text-xs ${
                    activeCategory === category
                      ? "bg-sky-500 text-white hover:bg-sky-600"
                      : "border-sky-200 bg-white text-slate-600"
                  }`}
                  onClick={() => setActiveCategory(category)}
                >
                  {category}
                </Button>
              ))}
            </nav>
            <div className="relative w-full lg:max-w-xs">
              <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                aria-label="Tìm bài viết"
                className="h-[46px] border-sky-200 pl-10 text-[15px]"
                placeholder="Tìm bài viết, 50/30/20, tiết kiệm..."
                defaultValue={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
          </div>
        </section>
        <section className="border-b border-sky-100 bg-white px-4 py-10 sm:px-5 sm:pb-20">
          <div className="mx-auto flex max-w-[1240px] flex-col gap-10">
            <div className="flex flex-wrap items-end justify-between gap-4 px-0 sm:px-6">
              <SectionHeading accent="nổi bật">Bài viết</SectionHeading>
              <p className="text-xs font-medium text-slate-600">
                Cập nhật: 22/11/2026 • Biên tập Meme Research
              </p>
            </div>
            <article className="grid overflow-hidden rounded-[32px] border-2 border-sky-200 bg-[linear-gradient(161deg,rgba(240,249,255,.8),white_50%,rgba(236,254,255,.5))] shadow-[0_20px_30px_-25px_rgba(14,165,233,.9)] lg:grid-cols-12">
              <Link
                to={`/blog/${FEATURED_ARTICLE_ID}`}
                className="block min-h-[420px] bg-cover bg-center lg:col-span-5 lg:min-h-[690px]"
                style={{
                  backgroundImage: `url("${assetBase}b-o-c-o-h-nh-vi-chi-ti-u-v--t--l--ti-t-ki-m-2026.png")`,
                }}
              >
                <div className="m-4 flex flex-wrap gap-2">
                  <Badge className="rounded-full bg-sky-500 text-white">
                    <StarIcon className="mr-1 h-3 w-3" />
                    Nổi bật
                  </Badge>
                  <Badge className="rounded-full bg-white text-sky-700">
                    18.4K lượt xem
                  </Badge>
                </div>
              </Link>
              <div className="space-y-6 p-6 lg:col-span-7 lg:p-8">
                <div className="flex flex-wrap items-center gap-3">
                  <Badge className="bg-sky-100 text-sky-700">
                    Báo cáo tài chính
                  </Badge>
                  <span className="text-xs font-semibold text-slate-600">
                    • 8 phút đọc • 20/11/2026
                  </span>
                </div>
                <div className="space-y-3">
                  <Link to={`/blog/${FEATURED_ARTICLE_ID}`} className="group block">
                    <h3 className="font-['Mulish'] text-3xl font-bold leading-10 text-slate-900 transition-colors group-hover:text-sky-600">
                      Báo cáo 2026: Người trẻ Việt tiết kiệm thêm 28.4% thu nhập
                      nhờ tự động hóa quy tắc 50/30/20
                    </h3>
                  </Link>
                  <p className="text-[15px] leading-6 text-slate-600">
                    Phân tích trên 180.000 người dùng Meme cho thấy nhóm thiết
                    lập cảnh báo ngân sách 80% và chia hũ tiết kiệm tự động ngay
                    ngày nhận lương duy trì kỷ luật tài chính cao gấp 3.2 lần.
                  </p>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {statistics.map((stat) => (
                    <div
                      className={`rounded-[10px] border border-sky-200 bg-white p-3.5 shadow-sm ${stat.className}`}
                      key={stat.label}
                    >
                      <strong className="font-['Mulish'] text-xl">
                        <AnimatedTextNumber text={stat.value} />
                      </strong>
                      <p className="text-xs font-medium text-slate-600">
                        {stat.label}
                      </p>
                    </div>
                  ))}
                </div>
                <div className="rounded-3xl border border-sky-100 bg-white p-4 shadow-sm">
                  <h4 className="font-['Instrument_Sans'] text-base font-bold">
                    Tỷ lệ thu nhập tiết kiệm được theo nhóm tuổi (%)
                  </h4>
                  <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-600">
                    <span>
                      <i className="mr-1 inline-block h-2.5 w-2.5 rounded bg-sky-200" />
                      Trước khi dùng Meme
                    </span>
                    <span className="font-semibold text-sky-700">
                      <i className="mr-1 inline-block h-2.5 w-2.5 rounded bg-sky-500" />
                      Sau 3 tháng dùng Meme
                    </span>
                  </div>
                  <div className="mt-6 grid grid-cols-4 items-end gap-3">
                    {chartBars.map((bar, idx) => (
                      <div
                        className="flex flex-col items-center gap-2"
                        key={bar.label}
                      >
                        <div className="flex h-32 items-end gap-1">
                          <AnimatedBar
                            direction="vertical"
                            percent={(bar.before / 34) * 100}
                            delay={idx * 0.06}
                            className="w-5 rounded-t bg-sky-200"
                          />
                          <AnimatedBar
                            direction="vertical"
                            percent={(bar.after / 34) * 100}
                            delay={idx * 0.06 + 0.08}
                            className="w-5 rounded-t bg-sky-500"
                          />
                        </div>
                        <span className="text-center text-[11px] text-slate-600">
                          {bar.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-sky-100 pt-3">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-500 text-xs font-bold text-white">
                      M
                    </div>
                    <span className="text-xs font-semibold">
                      Minh Anh • Chuyên gia Tài chính Cá nhân
                    </span>
                  </div>
                  <Link
                    to={`/blog/${FEATURED_ARTICLE_ID}`}
                    className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-sky-500 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-sky-600"
                  >
                    Đọc toàn bộ báo cáo
                    <ArrowRightIcon className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </article>
          </div>
        </section>
        <section className="border-b border-sky-100 bg-[linear-gradient(180deg,rgba(240,249,255,.8),rgba(240,249,255,.4)_50%,white)] px-4 py-10 sm:px-5 sm:pb-[70px]">
          <div className="mx-auto flex max-w-[1240px] flex-col items-center gap-14">
            <header className="max-w-3xl space-y-3 text-center">
              <h2 className="font-['Mulish'] text-3xl font-bold leading-10 sm:text-[40px] sm:leading-[48px]">
                Bộ công cụ tính toán
                <br />&amp;{" "}
                <span className="text-[#00a4ff]">Tài nguyên tài chính</span>
              </h2>
              <p className="text-lg leading-7 text-slate-600">
                Sử dụng trực tiếp trên trình duyệt hoặc tải về miễn phí để lập
                kế hoạch thu chi, chia hũ ngân sách và dự phóng quỹ dự phòng.
              </p>
            </header>
            <div className="grid w-full gap-7 md:grid-cols-2 lg:grid-cols-3">
              {tools.map((tool) => (
                <ToolCard key={tool.title} tool={tool} />
              ))}
            </div>
          </div>
        </section>
        <section className="border-b border-sky-100 bg-white px-4 py-10 sm:px-5 sm:pb-24">
          <div className="mx-auto flex max-w-[1240px] flex-col gap-12">
            <header className="flex flex-wrap items-end justify-between gap-4">
              <SectionHeading accent="mới nhất">
                Danh sách bài viết
              </SectionHeading>
              <Badge
                variant="outline"
                className="rounded-full border-sky-200 bg-sky-50 px-3.5 py-1.5 text-xs text-sky-600"
              >
                Đang hiển thị {filteredLiveNews.length + visibleArticles.length} bài viết
              </Badge>
            </header>

            {filteredLiveNews.length > 0 && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 px-3.5 py-1 text-xs font-bold text-emerald-700">
                    Tin tức mới đăng từ Quản trị viên ({filteredLiveNews.length})
                  </span>
                </div>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {filteredLiveNews.map((news) => (
                    <Link key={news.id} to={`/blog/${news.slug}`} className="group block">
                      <Card className="flex h-full flex-col overflow-hidden rounded-[28px] border-2 border-sky-200 bg-white shadow-sm transition-all duration-300 group-hover:-translate-y-1 group-hover:border-sky-400 group-hover:shadow-lg">
                        {news.thumbnailUrl && (
                          <div className="h-44 w-full overflow-hidden bg-sky-50">
                            <img
                              src={resolveSystemAssetUrl(news.thumbnailUrl)}
                              alt={news.thumbnailAlt || news.title}
                              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                          </div>
                        )}
                        <CardContent className="flex flex-1 flex-col justify-between space-y-3 p-6">
                          <div className="space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <Badge
                                variant="outline"
                                className="rounded-full border-sky-200 bg-sky-50 text-sky-700"
                              >
                                {news.category}
                              </Badge>
                              {news.featured && (
                                <Badge className="rounded-full bg-amber-500 text-white">
                                  <StarIcon className="mr-1 h-3 w-3" />
                                  Nổi bật
                                </Badge>
                              )}
                            </div>
                            <h3 className="font-['Mulish'] text-xl font-bold leading-7 text-slate-900 transition-colors group-hover:text-sky-600 line-clamp-2">
                              {news.title}
                            </h3>
                            <p className="text-sm leading-6 text-slate-600 line-clamp-3">
                              {news.summary}
                            </p>
                          </div>
                          <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                            <span>
                              {news.publishedAt
                                ? format(new Date(news.publishedAt), "dd/MM/yyyy", { locale: vi })
                                : format(new Date(news.createdAt), "dd/MM/yyyy", { locale: vi })}
                              {news.readTime ? ` • ${news.readTime}` : ""}
                            </span>
                            <span className="inline-flex items-center gap-1 font-bold text-sky-600">
                              Đọc bài <ArrowRightIcon className="h-3.5 w-3.5" />
                            </span>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div className="grid gap-8 lg:grid-cols-2">
              {largeArticles.map((article) => (
                <LargeArticleCard key={article.title} article={article} />
              ))}
              {compactArticles.map((article) => (
                <SmallArticleCard key={article.title} article={article} />
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
export default BlogPage;
