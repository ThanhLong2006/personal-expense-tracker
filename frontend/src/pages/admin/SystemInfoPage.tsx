import { useSearchParams } from "react-router-dom";
import {
  FaCodeBranch,
  FaGlobe,
  FaTag,
  FaSlidersH,
  FaHeartbeat,
  FaNewspaper,
  FaHistory,
  FaInfoCircle,
} from "react-icons/fa";
import VersionTab from "./system-info/VersionTab";
import WebsiteTab from "./system-info/WebsiteTab";
import BrandingTab from "./system-info/BrandingTab";
import ConfigTab from "./system-info/ConfigTab";
import StatusTab from "./system-info/StatusTab";
import NewsTab from "./system-info/NewsTab";
import LoginHistoryTab from "./system-info/LoginHistoryTab";

export type SystemInfoTabKey =
  | "version"
  | "website"
  | "branding"
  | "config"
  | "status"
  | "news"
  | "login-history";

export const SYSTEM_INFO_TABS: Array<{
  key: SystemInfoTabKey;
  label: string;
  shortLabel: string;
  description: string;
  icon: JSX.Element;
}> = [
  {
    key: "version",
    label: "Thông tin phiên bản phần mềm",
    shortLabel: "Phiên bản",
    description: "Xem chi tiết phiên bản phần mềm, môi trường và cập nhật changelog",
    icon: <FaCodeBranch />,
  },
  {
    key: "website",
    label: "Quản lý thông tin website",
    shortLabel: "Thông tin web",
    description: "Cập nhật tiêu đề, khẩu hiệu, mô tả, thông tin liên hệ và SEO",
    icon: <FaGlobe />,
  },
  {
    key: "branding",
    label: "Cập nhật tên và logo hệ thống",
    shortLabel: "Tên & Logo",
    description: "Thay đổi tên hiển thị và tải lên logo nhận diện toàn hệ thống",
    icon: <FaTag />,
  },
  {
    key: "config",
    label: "Quản lý cấu hình hệ thống",
    shortLabel: "Cấu hình",
    description: "Chế độ bảo trì, chính sách đăng ký, khóa đăng nhập và sao lưu",
    icon: <FaSlidersH />,
  },
  {
    key: "status",
    label: "Trạng thái hoạt động hệ thống",
    shortLabel: "Trạng thái",
    description: "Giám sát Database, Redis, JVM Memory, CPU, ổ đĩa và lưu lượng",
    icon: <FaHeartbeat />,
  },
  {
    key: "news",
    label: "Đăng bài tin tức hệ thống",
    shortLabel: "Tin tức",
    description: "Soạn thảo, xuất bản bài viết tin tức đồng bộ ngay lên website",
    icon: <FaNewspaper />,
  },
  {
    key: "login-history",
    label: "Theo dõi lịch sử đăng nhập",
    shortLabel: "Lịch sử đăng nhập",
    description: "Tra cứu lịch sử đăng nhập thành công, thất bại, IP và thiết bị",
    icon: <FaHistory />,
  },
];

const AdminSystemInfoPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get("tab") as SystemInfoTabKey | null;
  const activeTab: SystemInfoTabKey = SYSTEM_INFO_TABS.some((t) => t.key === rawTab)
    ? (rawTab as SystemInfoTabKey)
    : "version";

  const activeMeta = SYSTEM_INFO_TABS.find((t) => t.key === activeTab) || SYSTEM_INFO_TABS[0];

  const handleSelectTab = (key: SystemInfoTabKey) => {
    setSearchParams({ tab: key });
  };

  return (
    <div className="space-y-6 w-full min-w-0">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-sky-500 to-teal-500 text-white flex items-center justify-center shadow-md shrink-0">
            <FaInfoCircle size={20} />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">
              Quản lý thông tin
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {activeMeta.description}
            </p>
          </div>
        </div>
      </div>

      {/* Sub-navigation bar for all 7 modules */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 rounded-2xl p-2 shadow-sm">
        <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-1.5">
          {SYSTEM_INFO_TABS.map((tab, idx) => {
            const isActive = tab.key === activeTab;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => handleSelectTab(tab.key)}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold transition-all text-left ${
                  isActive
                    ? "bg-[#0EA5E9] text-white shadow-md"
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/60"
                }`}
                title={tab.label}
              >
                <span className="shrink-0 text-sm">{tab.icon}</span>
                <span className="truncate">
                  {idx + 1}. {tab.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active tab content */}
      <div>
        {activeTab === "version" && <VersionTab />}
        {activeTab === "website" && <WebsiteTab />}
        {activeTab === "branding" && <BrandingTab />}
        {activeTab === "config" && <ConfigTab />}
        {activeTab === "status" && <StatusTab />}
        {activeTab === "news" && <NewsTab />}
        {activeTab === "login-history" && <LoginHistoryTab />}
      </div>
    </div>
  );
};

export default AdminSystemInfoPage;
