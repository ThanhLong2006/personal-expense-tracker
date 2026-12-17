import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "../../store/authStore";
import { useThemeStore } from "../../store/themeStore";
import { FaUser, FaArrowRight, FaGlobe, FaMoon, FaSun, FaBell, FaLanguage } from "react-icons/fa";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { resolveMediaUrl } from "../../utils/media";
import { getAdminPendingFeedbackCount } from "../../api/notifications";

const AdminHeader = () => {
  const { user } = useAuthStore();
  const { t, i18n } = useTranslation();
  const { theme, toggleTheme } = useThemeStore();
  const avatarSrc = resolveMediaUrl(user?.avatarUrl || user?.avatar);

  const { data: pendingCount = 0 } = useQuery({
    queryKey: ["admin", "pending-feedback-count"],
    queryFn: getAdminPendingFeedbackCount,
    refetchInterval: 15000,
    staleTime: 5000,
  });

  return (
    <header className="bg-gradient-to-r from-white via-sky-50/40 to-slate-50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 backdrop-blur-sm border-b border-slate-200 dark:border-slate-700 sticky top-0 z-30 shadow-sm">
      <div className="px-4 sm:px-6 py-3 sm:py-4">
        <div className="flex items-center justify-between gap-2 sm:gap-4">
          {/* Greeting */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2.5 sm:gap-3 min-w-0"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-sky-500 to-teal-500 flex items-center justify-center shadow-md overflow-hidden shrink-0">
              {avatarSrc ? (
                <img src={avatarSrc} alt="Admin" className="w-full h-full object-cover" />
              ) : (
                <span className="text-white text-base sm:text-lg font-bold">
                  {user?.fullName?.charAt(0)?.toUpperCase() || "A"}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-medium">
                {t("admin.greeting")}
              </p>
              <p className="text-sm sm:text-base font-bold text-slate-800 dark:text-white truncate">
                {user?.fullName || "Admin"}
              </p>
            </div>
          </motion.div>

          {/* Actions */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2 sm:gap-2.5 shrink-0"
          >
            <button
              type="button"
              onClick={() => {
                const language = i18n.language.startsWith("en") ? "vi" : "en";
                localStorage.setItem("admin-language", language);
                void i18n.changeLanguage(language);
              }}
              title={t("admin.switchLanguage")}
              aria-label={t("admin.switchLanguage")}
              className="h-9 sm:h-10 px-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center gap-1.5 text-slate-600 dark:text-slate-200 hover:border-sky-500 transition-all"
            >
              <FaLanguage size={15} />
              <span className="text-xs font-bold">{i18n.language.startsWith("en") ? "VI" : "EN"}</span>
            </button>

            <Link
              to="/admin/notifications"
              title={t("admin.notifications")}
              className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-200 hover:border-sky-500 transition-all"
            >
              <FaBell size={15} />
              {pendingCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white dark:ring-slate-900">
                  {pendingCount > 99 ? "99+" : pendingCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              title={theme === "dark" ? t("admin.switchToLight") : t("admin.switchToDark")}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-amber-400 hover:border-sky-500 transition-all"
            >
              {theme === "dark" ? <FaSun size={15} /> : <FaMoon size={15} />}
            </button>

            <Link
              to="/"
              className="flex items-center gap-2 px-3 sm:px-3.5 py-2 sm:py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-sm font-medium hover:border-sky-500 transition-all"
            >
              <FaGlobe className="text-sky-500" />
              <span className="hidden sm:inline">{t("admin.website")}</span>
            </Link>

            <Link
              to="/dashboard"
              className="group flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 bg-sky-500 text-white rounded-xl text-xs sm:text-sm font-medium hover:bg-sky-600 hover:shadow-lg transition-all duration-300"
            >
              <FaUser className="text-xs" />
              <span className="hidden xs:inline sm:inline">{t("admin.users")}</span>
              <FaArrowRight className="text-xs group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;
