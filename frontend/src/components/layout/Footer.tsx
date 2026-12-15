
import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowUp,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { usePublicSystemInfo } from "../../hooks/usePublicSystemInfo";

const PRODUCT_LINKS = [
  { label: "Tính năng nổi bật", to: "/features" },
  { label: "Phân tích AI dự báo", to: "/features" },
  { label: "Đăng ký miễn phí", to: "/register" },
];

const RESOURCE_LINKS = [
  { label: "Về MeMe", to: "/about" },
  { label: "Blog tài chính", to: "/blog" },
  { label: "Câu hỏi thường gặp", to: "/faq" },
];

const LEGAL_LINKS = [
  { label: "Chính sách bảo mật", to: "/privacy" },
  { label: "Điều khoản sử dụng", to: "/terms" },
  { label: "Liên hệ & Phản hồi", to: "/contact" },
  { label: "Đăng nhập tài khoản", to: "/login" },
];

const Footer: React.FC = () => {
  const { info: systemInfo, logoSrc } = usePublicSystemInfo();
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const linkClass =
    "text-sm text-gray-600 transition-all duration-300 hover:text-sky-500 hover:translate-x-1 inline-block";

  return (
    <footer className="relative overflow-hidden bg-white text-black border-t border-gray-200">

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-12 pb-8">

        {/* Main Footer */}
        <div className="grid grid-cols-1 gap-10 pb-10 border-b border-gray-200 sm:grid-cols-2 lg:grid-cols-12">

          {/* Brand */}
          <div className="lg:col-span-4 space-y-5">

            <Link to="/" className="inline-flex items-center gap-3 group">

              {/* Logo Image */}
              <img
                src={logoSrc}
                alt={`${systemInfo.systemName} Logo`}
                className="h-11 w-11 rounded-xl object-contain transition-transform duration-300 group-hover:scale-110"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = "/image/logomeme.png";
                }}
              />

              <div>
                <span className="block text-xl font-extrabold tracking-tight text-gray-900 transition-colors duration-300 group-hover:text-sky-500">
                  {systemInfo.systemName}
                </span>

                <span className="block text-xs text-gray-500">
                  {systemInfo.slogan}
                </span>
              </div>

            </Link>

            <p className="text-sm leading-relaxed text-gray-600 max-w-sm">
              {systemInfo.description}
            </p>

            {/* Security Badges */}
            <div className="flex flex-wrap gap-2">

              <span className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-700">
                <ShieldCheck className="h-3.5 w-3.5 text-sky-500" />
                Mã hóa AES-256
              </span>

              <span className="inline-flex items-center rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-700">
                ISO/IEC 27001
              </span>

              <span className="inline-flex items-center rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-700">
                Quy tắc 50/30/20
              </span>

            </div>
          </div>

          {/* Products */}
          <div className="lg:col-span-2">

            <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-gray-900">
              Sản phẩm
            </h3>

            <ul className="space-y-3">
              {PRODUCT_LINKS.map((item) => (
                <li key={item.label}>
                  <Link to={item.to} className={linkClass}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>

          </div>

          {/* Resources */}
          <div className="lg:col-span-3">

            <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-gray-900">
              Khám phá & Tài nguyên
            </h3>

            <ul className="space-y-3">
              {RESOURCE_LINKS.map((item) => (
                <li key={item.label}>
                  <Link to={item.to} className={linkClass}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>

          </div>

          {/* Contact */}
          <div className="lg:col-span-3 space-y-4">

            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-900">
              Pháp lý & Liên hệ
            </h3>

            <ul className="space-y-3">
              {LEGAL_LINKS.map((item) => (
                <li key={item.label}>
                  <Link to={item.to} className={linkClass}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="pt-3 space-y-3 border-t border-gray-200 text-xs text-gray-600">

              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-sky-500 shrink-0" />
                <span>{systemInfo.contactEmail}</span>
              </div>

              <div className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-sky-500 shrink-0" />
                <span>{systemInfo.contactPhone}</span>
              </div>

              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-sky-500 shrink-0" />
                <span>{systemInfo.contactAddress}</span>
              </div>

            </div>
          </div>

        </div>

        {/* Copyright */}
        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between text-xs text-gray-500">

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">

            <span>{systemInfo.copyrightText}</span>

            <span className="hidden sm:inline text-gray-300">•</span>

            <span className="inline-flex items-center gap-1.5 text-emerald-600 font-medium">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              Hệ thống ổn định 99.98%
            </span>

          </div>

          {/* Back To Top */}
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-700 transition-all duration-300 hover:border-sky-400 hover:bg-sky-50 hover:text-sky-600"
          >
            Lên đầu trang
            <ArrowUp className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-1" />
          </button>

        </div>

      </div>
    </footer>
  );
};

export default Footer;
