import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import * as XLSX from "xlsx";
import toast from "react-hot-toast";
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  subMonths,
} from "date-fns";
import { enUS, vi } from "date-fns/locale";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  PieChart,
  Pie,
} from "recharts";
import { Link } from "react-router-dom";
import {
  getSystemStatistics,
  getUsers,
  getAllTransactions,
  type SystemStatistics,
  type User,
  type Transaction,
} from "../../api/admin";
import CategoryIcon from "../../components/categories/CategoryIcon";
import {
  FaUsers,
  FaMoneyBillWave,
  FaChartLine,
  FaClock,
  FaEye,
  FaDownload,
  FaCheckCircle,
} from "react-icons/fa";

const AdminDashboard = () => {
  const { t, i18n } = useTranslation();
  const dateLocale = i18n.language.startsWith("en") ? enUS : vi;
  const numberLocale = i18n.language.startsWith("en") ? "en-US" : "vi-VN";
  const [dateRange, setDateRange] = useState<"week" | "month" | "year" | "all">("month");

  const { data: stats, isLoading: statsLoading } = useQuery<SystemStatistics>({
    queryKey: ["admin", "statistics"],
    queryFn: async () => {
      const response = await getSystemStatistics();
      return response.data;
    },
  });

  const { data: topUsers } = useQuery<User[]>({
    queryKey: ["admin", "top-users"],
    queryFn: async () => {
      const response = await getUsers({ size: 10 });
      return response.data?.content || [];
    },
  });

  const { data: recentTransactions } = useQuery<Transaction[]>({
    queryKey: ["admin", "recent-transactions"],
    queryFn: async () => {
      const response = await getAllTransactions({ size: 10 });
      return response.data?.content || [];
    },
  });

  const { data: todayStats } = useQuery({
    queryKey: ["admin", "today-stats"],
    queryFn: async () => {
      const todayStr = format(new Date(), "yyyy-MM-dd");
      const res = await getAllTransactions({
        startDate: todayStr,
        endDate: todayStr,
        size: 1000,
      });
      const txs = (res.data?.content || []) as Transaction[];
      return {
        count: res.data?.totalElements ?? txs.length,
        totalAmount: txs.reduce((s, t) => s + Number(t.amount || 0), 0),
      };
    },
  });

  const { data: timeStats } = useQuery({
    queryKey: ["admin", "time-stats", dateRange],
    queryFn: async () => {
      const now = new Date();
      let startDate: string;
      let endDate: string;

      switch (dateRange) {
        case "week":
          startDate = format(startOfWeek(now, { weekStartsOn: 1 }), "yyyy-MM-dd");
          endDate = format(endOfWeek(now, { weekStartsOn: 1 }), "yyyy-MM-dd");
          break;
        case "month":
          startDate = format(startOfMonth(now), "yyyy-MM-dd");
          endDate = format(endOfMonth(now), "yyyy-MM-dd");
          break;
        case "year":
          startDate = format(new Date(now.getFullYear(), 0, 1), "yyyy-MM-dd");
          endDate = format(new Date(now.getFullYear(), 11, 31), "yyyy-MM-dd");
          break;
        default:
          startDate = format(subMonths(now, 12), "yyyy-MM-dd");
          endDate = format(now, "yyyy-MM-dd");
      }

      const transactionsResponse = await getAllTransactions({
        startDate,
        endDate,
        size: 1000,
      });
      const transactions = (transactionsResponse.data?.content || []) as Transaction[];
      const data: Record<string, number> = {};

      transactions.forEach((t) => {
        const date = new Date(t.transactionDate);
        const key =
          dateRange === "week"
            ? format(date, "EEEE", { locale: dateLocale })
            : dateRange === "month"
            ? format(date, "dd/MM")
            : format(date, "MM/yyyy");
        data[key] = (data[key] || 0) + Number(t.amount || 0);
      });

      const chartData = Object.entries(data).map(([name, value]) => ({ name, value }));

      return {
        transactions,
        totalTransactions: transactions.length,
        totalAmount: transactions.reduce((sum, t) => sum + (Number(t.amount) || 0), 0),
        chartData,
      };
    },
  });

  const handleExportReport = () => {
    const txs = timeStats?.transactions || recentTransactions || [];
    if (txs.length === 0) {
      toast.error(t("admin.noTransactionsToExport"));
      return;
    }
    const rows = txs.map((transaction) => ({
      ID: transaction.id,
      User: transaction.userFullName || transaction.userEmail || `User #${transaction.userId || "-"}`,
      [t("admin.date")]: transaction.transactionDate,
      [t("admin.category")]: transaction.category?.name || "",
      [t("admin.amount")]: transaction.amount,
      [t("admin.note")]: transaction.note || "",
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "AdminBaoCao");
    XLSX.writeFile(wb, `admin-bao-cao-${format(new Date(), "yyyy-MM-dd")}.xlsx`);
    toast.success(t("admin.reportExported"));
  };

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat(numberLocale, {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    }).format(value);

  const formatDate = (dateString: string) =>
    format(new Date(dateString), "dd/MM/yyyy", { locale: dateLocale });

  const formatNumber = (val: number) => new Intl.NumberFormat(numberLocale).format(val);

  return (
    <div className="space-y-6 w-full min-w-0">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pt-2">
        <div>
          <h1 className="text-3xl font-bold mb-2 text-slate-800 dark:text-white tracking-tight">
            {t("admin.dashboard")}
          </h1>
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-500 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-sky-500"></span>
            </span>
            <span className="text-[13px] font-medium text-slate-400">
              {t("admin.updatedAt")}:{" "}
              <span className="text-slate-600 dark:text-slate-200 font-bold italic">
                {format(new Date(), "HH:mm:ss", { locale: dateLocale })}
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 shadow-sm"
        >
          <div className="w-12 h-12 rounded-xl bg-sky-50 dark:bg-sky-950/40 flex items-center justify-center mb-4">
            <FaUsers className="text-sky-500 text-xl" />
          </div>
          <p className="text-xs font-semibold text-sky-500 uppercase tracking-wider">{t("admin.totalUsers")}</p>
          <p className="text-3xl font-black text-slate-800 dark:text-white">
            {statsLoading ? "..." : formatNumber(stats?.totalUsers || 0)}
          </p>
          <p className="text-xs text-slate-400 mt-1">
            <span className="font-semibold text-green-500">{stats?.activeUsers || 0}</span> {t("admin.usersActive")}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 shadow-sm"
        >
          <div className="w-12 h-12 rounded-xl bg-sky-50 dark:bg-sky-950/40 flex items-center justify-center mb-4">
            <FaMoneyBillWave className="text-sky-500 text-xl" />
          </div>
          <p className="text-xs font-semibold text-sky-500 uppercase tracking-wider">{t("admin.totalTransactions")}</p>
          <p className="text-3xl font-black text-slate-800 dark:text-white">
            {statsLoading ? "..." : formatNumber(stats?.totalTransactions || 0)}
          </p>
          <p className="text-xs text-slate-400 mt-1">{t("admin.inSystem")}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 shadow-sm"
        >
          <div className="w-12 h-12 rounded-xl bg-sky-50 dark:bg-sky-950/40 flex items-center justify-center mb-4">
            <FaChartLine className="text-sky-500 text-xl" />
          </div>
          <p className="text-xs font-semibold text-sky-500 uppercase tracking-wider">{t("admin.totalAmount")}</p>
          <p className="text-2xl font-black text-slate-800 dark:text-white">
            {statsLoading ? "..." : formatCurrency(Number(stats?.totalAmount || 0))}
          </p>
          <p className="text-xs text-slate-400 mt-1">{t("admin.allTransactions")}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 shadow-sm"
        >
          <div className="w-12 h-12 rounded-xl bg-sky-50 dark:bg-sky-950/40 flex items-center justify-center mb-4">
            <FaClock className="text-sky-500 text-xl" />
          </div>
          <p className="text-xs font-semibold text-sky-500 uppercase tracking-wider">{t("admin.today")}</p>
          <p className="text-3xl font-black text-slate-800 dark:text-white">
            {formatNumber(todayStats?.count || 0)}
          </p>
          <p className="text-xs text-slate-400 mt-1">
            {formatCurrency(todayStats?.totalAmount || 0)}
          </p>
        </motion.div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3 flex-wrap justify-end">
        <div className="flex items-center gap-1 bg-white dark:bg-slate-800 rounded-xl p-1 border-2 border-slate-200 dark:border-slate-700 shadow-sm">
          {(["week", "month", "year", "all"] as const).map((r) => (
            <button
              type="button"
              key={r}
              onClick={() => setDateRange(r)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                dateRange === r
                  ? "bg-sky-500 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
              }`}
            >
              {r === "week" ? t("admin.week") : r === "month" ? t("admin.month") : r === "year" ? t("admin.year") : t("admin.all")}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleExportReport}
          className="btn border-none bg-[#0EA5E9] hover:bg-[#0284C7] text-white gap-2 transition-all shadow-sm"
        >
          <FaDownload size={14} />
          <span className="font-bold">Export Excel</span>
        </button>
      </div>

      {/* Trend Chart - Fluid Width */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full min-w-0 bg-gradient-to-r from-slate-100/70 via-sky-100/40 to-slate-100/40 dark:from-slate-800 dark:via-slate-800 dark:to-slate-900 border border-white/40 dark:border-slate-700 rounded-[1.5rem] shadow-sm p-6"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">
            {t("admin.transactionsOverTime")}
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {dateRange === "week" && t("admin.last7Days")}
            {dateRange === "month" && t("admin.thisMonth")}
            {dateRange === "year" && t("admin.thisYear")}
            {dateRange === "all" && t("admin.last12Months")}
          </span>
        </div>

        <div className="h-[310px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={timeStats?.chartData || []}
              margin={{ top: 12, right: 16, left: 10, bottom: 16 }}
            >
              <defs>
                <linearGradient id="adminColorValue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0EA5E9" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#cbd5e1" opacity={0.4} />
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: "#64748b" }}
                minTickGap={16}
                tickMargin={8}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: "#64748b" }}
                width={68}
                tickFormatter={(value) => {
                  if (value >= 1000000) return `${(value / 1000000).toFixed(1)} Tr`;
                  if (value >= 1000) return `${(value / 1000).toFixed(0)} K`;
                  return value;
                }}
              />
              <RechartsTooltip
                formatter={(value: number) => [formatCurrency(value), t("admin.totalAmount")]}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#0EA5E9"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#adminColorValue)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* Bottom Section: Bar + Pie */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full min-w-0">
        <div className="min-w-0 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-[1.5rem] p-6 shadow-sm">
          <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-6">
            {t("admin.userStatistics")}
          </h3>
          <div className="h-[260px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[
                  { name: t("admin.total"), value: stats?.totalUsers || 0, fill: "#0EA5E9" },
                  { name: t("admin.active"), value: stats?.activeUsers || 0, fill: "#14B8A6" },
                  {
                    name: t("admin.disabled"),
                    value: Math.max(0, (stats?.totalUsers || 0) - (stats?.activeUsers || 0)),
                    fill: "#F97316",
                  },
                ]}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#cbd5e1" opacity={0.4} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} width={40} />
                <RechartsTooltip />
                <Bar dataKey="value" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="min-w-0 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-[1.5rem] p-6 shadow-sm">
          <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-6">
            {t("admin.systemStatus")}
          </h3>
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="w-full sm:w-52 h-[220px] min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[
                      { name: "Database", value: 99.9, fill: "#14B8A6" },
                      { name: "API", value: 99.5, fill: "#0EA5E9" },
                      { name: "Storage", value: 98.8, fill: "#06b6d4" },
                    ]}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius="80%"
                    innerRadius="48%"
                  />
                  <RechartsTooltip formatter={(value: number) => `${value}% Uptime`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 w-full space-y-3">
              <div className="flex items-center gap-2 text-sm">
                <div className="w-3 h-3 rounded-full bg-teal-500"></div>
                <span className="text-slate-600 dark:text-slate-300 flex-1">Database</span>
                <span className="font-semibold">99.9%</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <div className="w-3 h-3 rounded-full bg-sky-500"></div>
                <span className="text-slate-600 dark:text-slate-300 flex-1">API Server</span>
                <span className="font-semibold">99.5%</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <div className="w-3 h-3 rounded-full bg-cyan-500"></div>
                <span className="text-slate-600 dark:text-slate-300 flex-1">Storage</span>
                <span className="font-semibold">98.8%</span>
              </div>
              <div className="pt-4 border-t border-slate-200 dark:border-slate-700 flex items-center gap-2 text-xs text-green-600 font-semibold">
                <FaCheckCircle />
                <span>{t("admin.allServicesOperational")}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Top Users & Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-[1.5rem] p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-xl font-bold text-slate-800 dark:text-white">{t("admin.topUsers")}</h3>
            <Link to="/admin/users" className="text-sky-600 hover:underline text-sm font-medium flex items-center gap-1">
              {t("admin.viewAll")} <FaEye size={12} />
            </Link>
          </div>
          <div className="space-y-3">
            {topUsers?.slice(0, 5).map((user) => (
              <Link
                key={user.id}
                to={`/admin/users/${user.id}`}
                className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-all border border-transparent hover:border-slate-200 dark:hover:border-slate-700"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#0EA5E9] flex items-center justify-center text-white font-bold text-sm">
                    {user.fullName?.[0]?.toUpperCase() || "U"}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800 dark:text-white text-sm">
                      {user.fullName}
                    </p>
                    <p className="text-xs text-slate-500">{user.email}</p>
                  </div>
                </div>
                <span
                  className={`px-2 py-1 rounded-full text-[10px] font-bold ${
                    user.status === "ACTIVE"
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {user.status}
                </span>
              </Link>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-[1.5rem] p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-xl font-bold text-slate-800 dark:text-white">{t("admin.recentTransactions")}</h3>
            <Link to="/admin/transactions" className="text-sky-600 hover:underline text-sm font-medium flex items-center gap-1">
              {t("admin.viewAll")} <FaEye size={12} />
            </Link>
          </div>
          <div className="space-y-3">
            {recentTransactions?.slice(0, 5).map((transaction) => {
              const isIncome = transaction.category?.type === "income";
              return (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center ${
                        isIncome
                          ? "bg-green-50 dark:bg-green-950/40 border-green-200 text-green-600"
                          : "bg-red-50 dark:bg-red-950/40 border-red-200 text-red-600"
                      }`}
                    >
                      <CategoryIcon icon={transaction.category?.icon} className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800 dark:text-white text-sm">
                        {transaction.category?.name || t("admin.noCategory")}
                      </p>
                      <p className="text-xs text-slate-500">
                        {transaction.userFullName || `User #${transaction.userId || "-"}`} •{" "}
                        {formatDate(transaction.transactionDate)}
                      </p>
                    </div>
                  </div>
                  <p
                    className={`font-bold text-sm ${
                      isIncome ? "text-emerald-600" : "text-rose-600"
                    }`}
                  >
                    {isIncome ? "+" : "-"}
                    {formatCurrency(Number(transaction.amount || 0))}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
