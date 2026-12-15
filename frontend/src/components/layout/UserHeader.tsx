import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "../../store/authStore";
import { useThemeStore } from "../../store/themeStore";
import { FaBell, FaCamera, FaMoon, FaSun } from "react-icons/fa";
import { resolveMediaUrl } from "../../utils/media";
import { getUnreadNotificationsCount } from "../../api/notifications";
import { usePublicSystemInfo } from "../../hooks/usePublicSystemInfo";

const UserHeader = () => {
  const { user } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const { info: systemInfo, logoSrc } = usePublicSystemInfo();
  const avatarSrc = resolveMediaUrl(user?.avatarUrl || user?.avatar);

  const { data: unreadCount = 0 } = useQuery({
    queryKey: ["notifications", "unread-count"],
    queryFn: getUnreadNotificationsCount,
    refetchInterval: 15000,
    staleTime: 5000,
  });

  return (
    <header className="sticky top-0 z-30 w-full h-16 sm:h-20 bg-gradient-to-r from-slate-50 via-sky-50/80 to-slate-100 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 backdrop-blur-md border-b border-slate-200/70 dark:border-slate-700/70 shadow-sm transition-all duration-300 overflow-hidden">
      {/* Subtle Galaxy Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-r from-sky-100/30 via-transparent to-slate-100/30 dark:from-sky-900/20 dark:to-purple-900/20"></div>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-sky-200/15 via-transparent to-transparent"></div>

      <div className="max-w-full mx-auto h-full flex items-center justify-between relative z-10 px-4 sm:px-6 gap-2">
        {/* KHU VỰC LOGO */}
        <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
          <Link to="/dashboard" className="group relative shrink-0">
            <div className="absolute -inset-1 bg-sky-300/35 rounded-full blur opacity-10 group-hover:opacity-25 transition duration-500"></div>
            <img
              className="relative h-9 w-9 sm:h-11 sm:w-11 rounded-2xl object-cover border border-white/70 dark:border-slate-700 shadow-md transform group-hover:scale-105 transition-transform duration-300"
              src={logoSrc}
              alt={systemInfo.systemName}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = "/image/logomeme.png";
              }}
            />
          </Link>

          <div className="flex flex-col min-w-0">
            <h1 className="text-lg sm:text-xl font-black text-slate-700 dark:text-white tracking-tighter uppercase leading-none">
              {systemInfo.systemName}
            </h1>
            <span className="hidden sm:inline text-[10px] font-medium text-slate-400 tracking-[0.2em] uppercase truncate">
              {systemInfo.slogan}
            </span>
          </div>
        </div>

        {/* ACTIONS + NOTIFICATIONS + AVATAR */}
        <div className="flex items-center gap-2 sm:gap-3.5 shrink-0">
          {/* Notifications Bell */}
          <Link
            to="/notifications"
            title="Thông báo & Phản hồi"
            className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white/80 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-200 hover:border-[#0EA5E9] hover:text-[#0EA5E9] transition-all shadow-sm"
          >
            <FaBell size={15} />
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center shadow ring-2 ring-white dark:ring-slate-900">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </Link>

          {/* Quick Theme Switcher */}
          <button
            type="button"
            onClick={toggleTheme}
            title={theme === "dark" ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối"}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white/80 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-amber-400 hover:border-[#0EA5E9] hover:text-[#0EA5E9] transition-all shadow-sm"
          >
            {theme === "dark" ? <FaSun size={15} /> : <FaMoon size={15} />}
          </button>

          <Link
            to="/settings?tab=Hồ sơ cá nhân"
            className="flex items-center gap-2.5 sm:gap-3 cursor-pointer group/user transition-transform active:scale-95"
          >
            <div className="hidden sm:flex flex-col items-end">
              <p className="font-bold text-slate-700 dark:text-slate-100 text-sm tracking-tight leading-tight transition-colors">
                {user?.fullName || "Người dùng"}
              </p>
              <div className="flex items-center gap-1.5 mt-0.5 opacity-90">
                <p className="text-[10px] text-emerald-500 font-bold uppercase tracking-wider">
                  Trực tuyến
                </p>
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
              </div>
            </div>

            <div className="relative shrink-0">
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-2xl overflow-hidden bg-white/50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-all duration-300 shadow-sm">
                {avatarSrc ? (
                  <img
                    src={avatarSrc}
                    alt="Avatar"
                    className="w-full h-full object-cover transform group-hover/user:scale-110 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center font-bold text-base sm:text-lg text-[#0EA5E9]">
                    {user?.fullName?.charAt(0)?.toUpperCase() || "U"}
                  </div>
                )}
              </div>
              <div className="absolute -bottom-1 -left-1 bg-white dark:bg-slate-800 p-1 rounded-lg shadow-sm opacity-0 group-hover/user:opacity-100 transition-opacity z-10">
                <FaCamera className="text-[8px] text-[#0EA5E9]" />
              </div>
            </div>
          </Link>
        </div>
      </div>
    </header>
  );
};

export default UserHeader;
