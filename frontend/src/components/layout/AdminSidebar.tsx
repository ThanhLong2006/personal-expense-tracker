import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "../../store/authStore";
import {
  FaThLarge,
  FaExchangeAlt,
  FaFolderOpen,
  FaCog,
  FaSignOutAlt,
  FaCamera,
  FaUsers,
  FaChevronRight,
  FaChevronDown,
  FaBars,
  FaTimes,
  FaBell,
  FaInfoCircle,
  FaCodeBranch,
  FaGlobe,
  FaTag,
  FaSlidersH,
  FaHeartbeat,
  FaNewspaper,
  FaHistory,
} from "react-icons/fa";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { resolveMediaUrl } from "../../utils/media";
import { getAdminPendingFeedbackCount } from "../../api/notifications";
import { usePublicSystemInfo } from "../../hooks/usePublicSystemInfo";

interface AdminSidebarProps {
  isExpanded: boolean;
  onToggleExpand: () => void;
}

const AdminSidebar = ({ isExpanded, onToggleExpand }: AdminSidebarProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, logout } = useAuthStore();
  const { t } = useTranslation();
  const { info: systemInfo, logoSrc } = usePublicSystemInfo();
  const avatarSrc = resolveMediaUrl(user?.avatarUrl || user?.avatar);

  const isOnSystemInfo = location.pathname.startsWith("/admin/system-info");
  const activeSubTab = searchParams.get("tab") || "version";
  const [systemInfoOpen, setSystemInfoOpen] = useState<boolean>(isOnSystemInfo);

  useEffect(() => {
    if (isOnSystemInfo) {
      setSystemInfoOpen(true);
    }
  }, [isOnSystemInfo]);

  const { data: pendingFeedbackCount = 0 } = useQuery({
    queryKey: ["admin", "pending-feedback-count"],
    queryFn: getAdminPendingFeedbackCount,
    refetchInterval: 15000,
    staleTime: 5000,
  });

  const menuItems = [
    { path: "/admin", label: t("admin.dashboard"), icon: <FaThLarge /> },
    { path: "/admin/users", label: t("admin.manageUsers"), icon: <FaUsers /> },
    { path: "/admin/transactions", label: t("admin.transactions"), icon: <FaExchangeAlt /> },
    { path: "/admin/categories", label: t("admin.categories"), icon: <FaFolderOpen /> },
    { path: "/admin/notifications", label: t("admin.notifications"), icon: <FaBell />, badge: pendingFeedbackCount },
    { path: "/admin/system", label: t("admin.systemBackup"), icon: <FaCog /> },
  ];

  const systemInfoSubItems = [
    { key: "version", label: t("admin.versionInfo"), icon: <FaCodeBranch /> },
    { key: "website", label: t("admin.websiteInfo"), icon: <FaGlobe /> },
    { key: "branding", label: t("admin.branding"), icon: <FaTag /> },
    { key: "config", label: t("admin.systemConfig"), icon: <FaSlidersH /> },
    { key: "status", label: t("admin.systemStatus"), icon: <FaHeartbeat /> },
    { key: "news", label: t("admin.news"), icon: <FaNewspaper /> },
    { key: "login-history", label: t("admin.loginHistory"), icon: <FaHistory /> },
  ];

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block fixed left-0 top-0 h-full bg-gradient-to-b from-slate-50 to-white dark:from-slate-900 dark:to-slate-950 shadow-xl z-40 border-r border-slate-200 dark:border-slate-800 transition-all duration-300 ${
          isExpanded ? "w-72" : "w-20"
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-5 border-b border-slate-200 dark:border-slate-800 relative">
            {isExpanded ? (
              <Link to="/admin" className="flex items-center gap-3 min-w-0">
                <img
                  src={logoSrc}
                  alt={systemInfo.systemName}
                  className="w-10 h-10 rounded-xl object-cover shadow-md border border-slate-200 dark:border-slate-700 shrink-0"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = "/image/logomeme.png";
                  }}
                />
                <div className="min-w-0">
                  <p className="font-black text-base text-slate-800 dark:text-white truncate leading-tight">
                    {systemInfo.systemName} Admin
                  </p>
                  <p className="text-[11px] font-semibold text-sky-500 truncate">
                    v{systemInfo.appVersion}
                  </p>
                </div>
              </Link>
            ) : (
              <div className="flex justify-center">
                <img
                  src={logoSrc}
                  alt={systemInfo.systemName}
                  className="w-10 h-10 rounded-xl object-cover shadow-md border border-slate-200 dark:border-slate-700"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = "/image/logomeme.png";
                  }}
                />
              </div>
            )}

            <button
              type="button"
              onClick={onToggleExpand}
              className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#0EA5E9] text-white flex items-center justify-center shadow-lg hover:scale-110 transition-transform duration-300 z-50"
              title={isExpanded ? t("admin.collapse") : t("admin.expand")}
            >
              {isExpanded ? <FaTimes className="text-xs" /> : <FaBars className="text-xs" />}
            </button>
          </div>

          {/* Avatar Section */}
          {isExpanded ? (
            <div className="p-6 border-b border-slate-200 dark:border-slate-800">
              <Link to="/settings?tab=Hồ sơ cá nhân" className="flex flex-col items-center group/avatar">
                <div className="relative mb-4">
                  <div className="w-24 h-24 rounded-2xl overflow-hidden bg-gradient-to-br from-sky-100 to-sky-50 dark:from-slate-800 dark:to-slate-700 border-4 border-white dark:border-slate-700 shadow-xl group-hover/avatar:scale-105 transition-transform duration-300">
                    {avatarSrc ? (
                      <img src={avatarSrc} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center font-black text-4xl text-sky-500">
                        {user?.fullName?.charAt(0)?.toUpperCase() || "A"}
                      </div>
                    )}
                  </div>
                  <div className="absolute bottom-0 right-0 bg-gradient-to-br from-sky-500 to-sky-600 p-2 rounded-xl shadow-lg opacity-0 group-hover/avatar:opacity-100 transition-opacity">
                    <FaCamera className="text-white text-sm" />
                  </div>
                  <div className="absolute top-0 right-0">
                    <span className="relative flex h-4 w-4">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-4 w-4 bg-green-500 border-2 border-white dark:border-slate-800"></span>
                    </span>
                  </div>
                </div>
                <div className="text-center">
                  <p className="font-bold text-slate-800 dark:text-white text-lg mb-1 group-hover/avatar:text-sky-600 transition-colors">
                    {user?.fullName || "Admin"}
                  </p>
                  <p className="text-xs text-green-600 dark:text-green-400 font-semibold uppercase tracking-wider">
                    {t("admin.adminLabel")}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{user?.email}</p>
                </div>
              </Link>
            </div>
          ) : (
            <div className="p-4 border-b border-slate-200 dark:border-slate-800">
              <Link to="/settings?tab=Hồ sơ cá nhân" className="flex flex-col items-center group/avatar">
                <div className="w-12 h-12 rounded-xl overflow-hidden bg-gradient-to-br from-sky-100 to-sky-50 dark:from-slate-800 dark:to-slate-700 border-2 border-white dark:border-slate-700 shadow-lg">
                  {avatarSrc ? (
                    <img src={avatarSrc} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center font-bold text-xl text-sky-500">
                      {user?.fullName?.charAt(0)?.toUpperCase() || "A"}
                    </div>
                  )}
                </div>
              </Link>
            </div>
          )}

          {/* Menu */}
          <nav className="flex-1 p-4 overflow-y-auto">
            <div className="space-y-2">
              {menuItems.map((item, index) => {
                const isActive = location.pathname === item.path;
                return (
                  <motion.div
                    key={item.path}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Link
                      to={item.path}
                      className={`group flex items-center ${
                        isExpanded ? "justify-between" : "justify-center"
                      } p-3.5 rounded-xl transition-all duration-300 relative overflow-hidden ${
                        isActive
                          ? "bg-[#0EA5E9] text-white shadow-lg"
                          : "text-slate-700 dark:text-slate-300 hover:bg-sky-500/10 hover:text-sky-600"
                      }`}
                      title={!isExpanded ? item.label : ""}
                    >
                      <div
                        className={`flex items-center ${
                          isExpanded ? "gap-3" : "justify-center"
                        } relative z-10`}
                      >
                        <span className="relative text-xl">
                          {item.icon}
                          {!isExpanded && item.badge && item.badge > 0 ? (
                            <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                              {item.badge > 99 ? "99+" : item.badge}
                            </span>
                          ) : null}
                        </span>
                        {isExpanded && (
                          <span className="font-medium flex items-center gap-2">
                            {item.label}
                            {item.badge && item.badge > 0 ? (
                              <span
                                className={`min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold flex items-center justify-center ${
                                  isActive ? "bg-white text-red-600" : "bg-red-500 text-white"
                                }`}
                              >
                                {item.badge > 99 ? "99+" : item.badge}
                              </span>
                            ) : null}
                          </span>
                        )}
                      </div>
                      {isExpanded && (
                        <FaChevronRight
                          className={`text-sm ${isActive ? "opacity-100" : "opacity-0 group-hover:opacity-50"}`}
                        />
                      )}
                    </Link>
                  </motion.div>
                );
              })}

              {/* Expandable menu: Quản lý thông tin hệ thống */}
              <div>
                <button
                  type="button"
                  onClick={() => {
                    if (!isExpanded) {
                      navigate("/admin/system-info");
                      return;
                    }
                    setSystemInfoOpen((prev) => !prev);
                    if (!isOnSystemInfo) {
                      navigate("/admin/system-info");
                    }
                  }}
                  className={`w-full group flex items-center ${
                    isExpanded ? "justify-between" : "justify-center"
                  } p-3.5 rounded-xl transition-all duration-300 ${
                    isOnSystemInfo
                      ? "bg-[#0EA5E9] text-white shadow-lg"
                      : "text-slate-700 dark:text-slate-300 hover:bg-sky-500/10 hover:text-sky-600"
                  }`}
                  title={!isExpanded ? t("admin.systemInformation") : ""}
                >
                  <div className={`flex items-center ${isExpanded ? "gap-3" : "justify-center"} min-w-0`}>
                    <span className="text-xl shrink-0">
                      <FaInfoCircle />
                    </span>
                    {isExpanded && (
                      <span className="font-medium text-left leading-snug">
                        {t("admin.systemInformation")}
                      </span>
                    )}
                  </div>
                  {isExpanded && (
                    <span className="text-xs shrink-0 ml-1">
                      {systemInfoOpen ? <FaChevronDown /> : <FaChevronRight />}
                    </span>
                  )}
                </button>

                {isExpanded && systemInfoOpen && (
                  <div className="mt-1.5 ml-4 pl-3 border-l-2 border-slate-200 dark:border-slate-700 space-y-1">
                    {systemInfoSubItems.map((sub, idx) => {
                      const subActive = isOnSystemInfo && activeSubTab === sub.key;
                      return (
                        <Link
                          key={sub.key}
                          to={`/admin/system-info?tab=${sub.key}`}
                          className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                            subActive
                              ? "bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-300 shadow-sm"
                              : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-sky-600"
                          }`}
                        >
                          <span className="text-sm shrink-0">{sub.icon}</span>
                          <span className="truncate">
                            {idx + 1}. {sub.label}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </nav>

          {/* Logout */}
          <div className="p-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={logout}
              className="w-full flex items-center justify-center gap-2 p-3 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 hover:bg-red-100 transition-all font-medium"
              title={!isExpanded ? t("admin.logout") : ""}
            >
              <FaSignOutAlt className="text-lg" />
              {isExpanded && <span>{t("admin.logout")}</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 shadow-2xl z-40">
        <div className="flex items-center overflow-x-auto no-scrollbar">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex-1 min-w-[58px] flex flex-col items-center justify-center py-2.5 transition-all ${
                  isActive ? "text-sky-500" : "text-slate-500 dark:text-slate-400"
                }`}
              >
                <span className="relative text-lg mb-0.5">
                  {item.icon}
                  {item.badge && item.badge > 0 ? (
                    <span className="absolute -top-1.5 -right-2 min-w-[15px] h-[15px] px-1 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center">
                      {item.badge > 9 ? "9+" : item.badge}
                    </span>
                  ) : null}
                </span>
                <span className="text-[9px] font-medium truncate max-w-full px-1">
                  {item.label}
                </span>
              </Link>
            );
          })}
          <Link
            to="/admin/system-info"
            className={`flex-1 min-w-[58px] flex flex-col items-center justify-center py-2.5 transition-all ${
              isOnSystemInfo ? "text-sky-500" : "text-slate-500 dark:text-slate-400"
            }`}
          >
            <span className="relative text-lg mb-0.5">
              <FaInfoCircle />
            </span>
            <span className="text-[9px] font-medium truncate max-w-full px-1">
              {t("admin.systemInfo")}
            </span>
          </Link>
        </div>
      </nav>
    </>
  );
};

export default AdminSidebar;
