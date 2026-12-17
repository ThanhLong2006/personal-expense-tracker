import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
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
  labelKey: string;
  shortLabelKey: string;
  descriptionKey: string;
  icon: JSX.Element;
}> = [
  {
    key: "version",
    labelKey: "admin.versionTab",
    shortLabelKey: "admin.versionShort",
    descriptionKey: "admin.versionDescription",
    icon: <FaCodeBranch />,
  },
  {
    key: "website",
    labelKey: "admin.websiteTab",
    shortLabelKey: "admin.websiteShort",
    descriptionKey: "admin.websiteDescription",
    icon: <FaGlobe />,
  },
  {
    key: "branding",
    labelKey: "admin.brandingTab",
    shortLabelKey: "admin.brandingShort",
    descriptionKey: "admin.brandingDescription",
    icon: <FaTag />,
  },
  {
    key: "config",
    labelKey: "admin.configTab",
    shortLabelKey: "admin.configShort",
    descriptionKey: "admin.configTabDescription",
    icon: <FaSlidersH />,
  },
  {
    key: "status",
    labelKey: "admin.statusTab",
    shortLabelKey: "admin.statusShort",
    descriptionKey: "admin.statusDescription",
    icon: <FaHeartbeat />,
  },
  {
    key: "news",
    labelKey: "admin.newsTab",
    shortLabelKey: "admin.newsShort",
    descriptionKey: "admin.newsDescription",
    icon: <FaNewspaper />,
  },
  {
    key: "login-history",
    labelKey: "admin.loginHistoryTab",
    shortLabelKey: "admin.loginHistoryShort",
    descriptionKey: "admin.loginHistoryDescription",
    icon: <FaHistory />,
  },
];

const AdminSystemInfoPage = () => {
  const { t } = useTranslation();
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
              {t("admin.systemInfoTitle")}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {t(activeMeta.descriptionKey)}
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
                title={t(tab.labelKey)}
              >
                <span className="shrink-0 text-sm">{tab.icon}</span>
                <span className="truncate">
                  {idx + 1}. {t(tab.shortLabelKey)}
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
