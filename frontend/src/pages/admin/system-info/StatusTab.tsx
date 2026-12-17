import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { enUS, vi } from "date-fns/locale";
import {
  FaHeartbeat,
  FaDatabase,
  FaMemory,
  FaHdd,
  FaMicrochip,
  FaSyncAlt,
  FaCheckCircle,
  FaExclamationTriangle,
  FaTimesCircle,
  FaBolt,
} from "react-icons/fa";
import { getAdminSystemStatus } from "../../../api/systemInfo";

const StatusTab = () => {
  const { t, i18n } = useTranslation();
  const [autoRefresh, setAutoRefresh] = useState(true);

  const { data: status, isLoading, isFetching, refetch } = useQuery({
    queryKey: ["admin", "system-info", "status"],
    queryFn: getAdminSystemStatus,
    refetchInterval: autoRefresh ? 5000 : false,
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <span className="loading loading-spinner loading-lg text-sky-500" />
      </div>
    );
  }

  const overallBadge = () => {
    switch (status?.overallStatus) {
      case "HEALTHY":
        return (
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            <FaCheckCircle /> {t("admin.systemHealthy")}
          </span>
        );
      case "DEGRADED":
        return (
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
            <FaExclamationTriangle /> {t("admin.systemDegraded")}
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
            <FaTimesCircle /> {t("admin.systemFailure")}
          </span>
        );
    }
  };

  const healthPill = (val?: string) => {
    if (val === "UP") {
      return (
        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">
          ONLINE
        </span>
      );
    }
    if (val === "NOT_CONFIGURED") {
      return (
        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-600">
          {t("admin.notConfigured")}
        </span>
      );
    }
    return (
      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-700">
        OFFLINE
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Control bar */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200/70 dark:border-slate-700 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center">
            <FaHeartbeat />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">
                {t("admin.realtimeStatus")}
              </h3>
              {overallBadge()}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {t("admin.uptime")}: <strong>{status?.uptimeFormatted}</strong> • {t("admin.updatedAt")}:{" "}
              {status?.checkedAt
                ? format(new Date(status.checkedAt), "HH:mm:ss dd/MM/yyyy", { locale: i18n.language.startsWith("en") ? enUS : vi })
                : "-"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              className="toggle toggle-sm toggle-info"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
            />
            {t("admin.autoRefresh")}
          </label>
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold shadow transition-all disabled:opacity-50"
          >
            <FaSyncAlt className={isFetching ? "animate-spin" : ""} />
            {t("admin.checkNow")}
          </button>
        </div>
      </div>

      {/* Infrastructure Health Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Database */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200/70 dark:border-slate-700 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-200">
              <FaDatabase className="text-sky-500" /> Database
            </div>
            {healthPill(status?.database?.status)}
          </div>
          <p className="text-xl font-black text-slate-800 dark:text-white">
            {status?.database?.latencyMs !== undefined && status.database.latencyMs >= 0
              ? `${status.database.latencyMs} ms`
              : "N/A"}
          </p>
          <p className="text-xs text-slate-500 truncate">
            {status?.database?.product} • {status?.database?.version}
          </p>
        </div>

        {/* Redis */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200/70 dark:border-slate-700 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-200">
              <FaBolt className="text-rose-500" /> Redis Cache
            </div>
            {healthPill(status?.redis?.status)}
          </div>
          <p className="text-xl font-black text-slate-800 dark:text-white">
            {status?.redis?.latencyMs !== undefined && status.redis.latencyMs >= 0
              ? `${status.redis.latencyMs} ms`
              : "N/A"}
          </p>
          <p className="text-xs text-slate-500 truncate">Host: {status?.redis?.host}</p>
        </div>

        {/* JVM Heap */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200/70 dark:border-slate-700 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-200">
              <FaMemory className="text-indigo-500" /> {t("admin.jvmHeap")}
            </div>
            <span className="text-xs font-bold text-indigo-600">
              {status?.jvm?.heapUsagePercent ?? 0}%
            </span>
          </div>
          <p className="text-xl font-black text-slate-800 dark:text-white">
            {status?.jvm?.heapUsedMb ?? 0} / {status?.jvm?.heapMaxMb ?? 0} MB
          </p>
          <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
            <div
              className="h-full bg-indigo-500 rounded-full transition-all"
              style={{ width: `${Math.min(100, status?.jvm?.heapUsagePercent ?? 0)}%` }}
            />
          </div>
        </div>

        {/* Disk */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200/70 dark:border-slate-700 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-200">
              <FaHdd className="text-teal-500" /> {t("admin.serverDisk")}
            </div>
            <span className="text-xs font-bold text-teal-600">
              {status?.disk?.usagePercent ?? 0}%
            </span>
          </div>
          <p className="text-xl font-black text-slate-800 dark:text-white">
            {t("admin.free")} {status?.disk?.freeGb ?? 0} GB
          </p>
          <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
            <div
              className="h-full bg-teal-500 rounded-full transition-all"
              style={{ width: `${Math.min(100, status?.disk?.usagePercent ?? 0)}%` }}
            />
          </div>
        </div>
      </div>

      {/* CPU, Threads & Operational Counters */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200/70 dark:border-slate-700 shadow-sm space-y-4">
          <h4 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <FaMicrochip className="text-sky-500" />
            {t("admin.processingResources")}
          </h4>
          <div className="grid grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700">
              <p className="text-xs text-slate-500">CPU Load</p>
              <p className="text-xl font-black text-slate-800 dark:text-white mt-1">
                {status?.jvm?.cpuLoadPercent !== undefined && status.jvm.cpuLoadPercent >= 0
                  ? `${status.jvm.cpuLoadPercent}%`
                  : "N/A"}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700">
              <p className="text-xs text-slate-500">{t("admin.cpuCores")}</p>
              <p className="text-xl font-black text-slate-800 dark:text-white mt-1">
                {status?.jvm?.availableProcessors ?? 0}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700">
              <p className="text-xs text-slate-500">{t("admin.activeThreads")}</p>
              <p className="text-xl font-black text-slate-800 dark:text-white mt-1">
                {status?.jvm?.activeThreads ?? 0}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200/70 dark:border-slate-700 shadow-sm space-y-4">
          <h4 className="text-sm font-bold uppercase tracking-wider text-slate-400">
            {t("admin.systemMetrics")}
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
            <div className="p-3 rounded-xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-100 dark:border-sky-900">
              <p className="text-xs text-slate-500">{t("admin.activeUsers")}</p>
              <p className="text-lg font-black text-sky-600">
                {status?.metrics?.activeUsers ?? 0} / {status?.metrics?.totalUsers ?? 0}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900">
              <p className="text-xs text-slate-500">{t("admin.totalTransactions")}</p>
              <p className="text-lg font-black text-emerald-600">
                {status?.metrics?.totalTransactions ?? 0}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900">
              <p className="text-xs text-slate-500">{t("admin.loginsToday")}</p>
              <p className="text-lg font-black text-indigo-600">
                {status?.metrics?.loginsToday ?? 0}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900">
              <p className="text-xs text-slate-500">{t("admin.failedLoginsToday")}</p>
              <p className="text-lg font-black text-rose-600">
                {status?.metrics?.failedLoginsToday ?? 0}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900">
              <p className="text-xs text-slate-500">{t("admin.publishedNews")}</p>
              <p className="text-lg font-black text-purple-600">
                {status?.metrics?.publishedNews ?? 0}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-teal-50/70 dark:bg-teal-950/30 border border-teal-100 dark:border-teal-900">
              <p className="text-xs text-slate-500">{t("admin.backupFiles")}</p>
              <p className="text-lg font-black text-teal-600">
                {status?.metrics?.totalBackups ?? 0}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatusTab;
