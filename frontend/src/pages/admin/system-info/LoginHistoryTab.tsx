import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import {
  FaHistory,
  FaSearch,
  FaCheckCircle,
  FaTimesCircle,
  FaLock,
  FaBan,
  FaLaptop,
  FaNetworkWired,
  FaSyncAlt,
} from "react-icons/fa";
import {
  getAdminLoginHistory,
  getAdminLoginHistorySummary,
  type LoginHistoryItem,
  type LoginStatus,
} from "../../../api/systemInfo";

const LoginHistoryTab = () => {
  const { t } = useTranslation();
  const [keyword, setKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | LoginStatus>("ALL");
  const [roleFilter, setRoleFilter] = useState<"ALL" | "USER" | "ADMIN">("ALL");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(0);
  const [size] = useState(20);

  const { data: summary } = useQuery({
    queryKey: ["admin", "system-info", "login-history-summary"],
    queryFn: getAdminLoginHistorySummary,
  });

  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: [
      "admin",
      "system-info",
      "login-history",
      statusFilter,
      roleFilter,
      keyword,
      startDate,
      endDate,
      page,
      size,
    ],
    queryFn: () =>
      getAdminLoginHistory({
        status: statusFilter === "ALL" ? undefined : statusFilter,
        role: roleFilter === "ALL" ? undefined : roleFilter,
        keyword: keyword || undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        page,
        size,
      }),
  });

  const items: LoginHistoryItem[] = data?.data?.content || [];
  const totalPages: number = data?.data?.totalPages || 1;
  const totalElements: number = data?.data?.totalElements ?? items.length;

  const renderStatusBadge = (status: LoginStatus) => {
    switch (status) {
      case "SUCCESS":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <FaCheckCircle size={11} /> {t("admin.success")}
          </span>
        );
      case "FAILED":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
            <FaTimesCircle size={11} /> {t("admin.failed")}
          </span>
        );
      case "LOCKED":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
            <FaLock size={11} /> {t("admin.locked")}
          </span>
        );
      case "BLOCKED":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-300">
            <FaBan size={11} /> {t("admin.blocked")}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 sm:p-5 border border-slate-200/70 dark:border-slate-700 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            {t("admin.totalLogins")}
          </p>
          <p className="text-2xl font-black text-slate-800 dark:text-white mt-2">
            {summary?.total ?? 0}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {t("admin.today")}: {summary?.todayTotal ?? 0}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 sm:p-5 border border-slate-200/70 dark:border-slate-700 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            {t("admin.successfulLogins")}
          </p>
          <p className="text-2xl font-black text-emerald-600 mt-2">{summary?.success ?? 0}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {t("admin.today")}: {summary?.todaySuccess ?? 0}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 sm:p-5 border border-slate-200/70 dark:border-slate-700 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            {t("admin.failedLogins")}
          </p>
          <p className="text-2xl font-black text-rose-600 mt-2">{summary?.failed ?? 0}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {t("admin.today")}: {summary?.todayFailed ?? 0}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 sm:p-5 border border-slate-200/70 dark:border-slate-700 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            {t("admin.lockedBlocked")}
          </p>
          <p className="text-2xl font-black text-amber-600 mt-2">
            {summary?.lockedOrBlocked ?? 0}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">{t("admin.securityAlerts")}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200/70 dark:border-slate-700 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
          <div className="lg:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              {t("common.search")}
            </label>
            <div className="relative">
              <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => {
                  setKeyword(e.target.value);
                  setPage(0);
                }}
                placeholder={t("admin.loginSearchPlaceholder")}
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              {t("admin.status")}
            </label>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as "ALL" | LoginStatus);
                setPage(0);
              }}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            >
              <option value="ALL">{t("admin.all")}</option>
              <option value="SUCCESS">{t("admin.success")}</option>
              <option value="FAILED">{t("admin.failed")}</option>
              <option value="LOCKED">{t("admin.locked")}</option>
              <option value="BLOCKED">{t("admin.blocked")}</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              {t("admin.role")}
            </label>
            <select
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value as "ALL" | "USER" | "ADMIN");
                setPage(0);
              }}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            >
              <option value="ALL">{t("admin.all")}</option>
              <option value="USER">USER</option>
              <option value="ADMIN">ADMIN</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              {t("admin.fromDate")}
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setPage(0);
              }}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
          </div>

          <div className="flex gap-2">
            <div className="flex-1">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                {t("admin.toDate")}
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setPage(0);
                }}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
              />
            </div>
            <button
              type="button"
              onClick={() => refetch()}
              title={t("admin.refresh")}
              className="h-[38px] px-3 rounded-xl bg-sky-500 hover:bg-sky-600 text-white flex items-center justify-center shrink-0"
            >
              <FaSyncAlt className={isFetching ? "animate-spin" : ""} />
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/70 dark:border-slate-700 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center py-16">
            <span className="loading loading-spinner loading-lg text-sky-500" />
          </div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <FaHistory className="mx-auto text-4xl text-slate-300 mb-2" />
            <p className="font-semibold text-slate-700 dark:text-slate-300">
              {t("admin.noLoginHistory")}
            </p>
            <p className="text-xs mt-1">
              {t("admin.loginHistoryHint")}
            </p>
          </div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900/70 border-b border-slate-200 dark:border-slate-700">
                    <th className="px-5 py-3.5 text-left text-[11px] font-bold text-slate-500 uppercase">
                      {t("admin.time")}
                    </th>
                    <th className="px-5 py-3.5 text-left text-[11px] font-bold text-slate-500 uppercase">
                      {t("admin.account")}
                    </th>
                    <th className="px-5 py-3.5 text-left text-[11px] font-bold text-slate-500 uppercase">
                      {t("admin.status")}
                    </th>
                    <th className="px-5 py-3.5 text-left text-[11px] font-bold text-slate-500 uppercase">
                      {t("admin.ipDevice")}
                    </th>
                    <th className="px-5 py-3.5 text-left text-[11px] font-bold text-slate-500 uppercase">
                      {t("admin.detailsReason")}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700/70">
                  {items.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-700/20">
                      <td className="px-5 py-3.5 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {format(new Date(item.createdAt), "dd/MM/yyyy HH:mm:ss", { locale: vi })}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <div>
                            <p className="text-sm font-bold text-slate-800 dark:text-white">
                              {item.fullName || item.email}
                            </p>
                            <p className="text-xs text-slate-500">{item.email}</p>
                          </div>
                          {item.role && (
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                item.role === "ADMIN"
                                  ? "bg-purple-100 text-purple-700"
                                  : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {item.role}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-3.5">{renderStatusBadge(item.status)}</td>
                      <td className="px-5 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                        <div className="inline-flex items-center gap-1.5 font-mono">
                          <FaNetworkWired className="text-slate-400" />
                          {item.ipAddress || "-"}
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-0.5">
                          <FaLaptop className="text-slate-400" />
                          {item.deviceInfo || t("admin.unknown")}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                        {item.failureReason || (
                          <span className="text-emerald-600 font-medium">{t("admin.validLogin")}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile list */}
            <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-700">
              {items.map((item) => (
                <div key={item.id} className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-slate-800 dark:text-white truncate">
                        {item.fullName || item.email}
                      </p>
                      <p className="text-xs text-slate-500 truncate">{item.email}</p>
                    </div>
                    {renderStatusBadge(item.status)}
                  </div>
                  <div className="text-xs text-slate-500 flex flex-wrap justify-between gap-2">
                    <span>{item.deviceInfo || t("admin.unknown")}</span>
                    <span className="font-mono">{item.ipAddress || "-"}</span>
                  </div>
                  <div className="text-[11px] text-slate-400 flex justify-between gap-2">
                    <span>{item.failureReason || t("admin.validLogin")}</span>
                    <span>{format(new Date(item.createdAt), "dd/MM HH:mm", { locale: vi })}</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between p-4 border-t border-slate-100 dark:border-slate-700">
            <span className="text-xs text-slate-500">
              {t("admin.total")} <strong>{totalElements}</strong> {t("admin.records")}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="btn btn-xs btn-outline border-[#0EA5E9] text-[#0EA5E9] hover:bg-[#0EA5E9] hover:text-white hover:border-[#0EA5E9]"
              >
                {t("admin.previous")}
              </button>
              <span className="text-xs font-semibold">
                {t("admin.page")} {page + 1} / {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages - 1}
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                className="btn btn-xs btn-outline border-[#0EA5E9] text-[#0EA5E9] hover:bg-[#0EA5E9] hover:text-white hover:border-[#0EA5E9]"
              >
                {t("admin.next")}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LoginHistoryTab;
