import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  format,
  startOfMonth,
  endOfMonth,
  subMonths,
  eachDayOfInterval,
} from "date-fns";
import { vi } from "date-fns/locale";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  Legend,
} from "recharts";
import { getMonthlyStats, getDailyStats, getCategoryStats } from "../../api/transactions";
import StatCard from "../../components/ui/StatCard";

interface TopCategory {
  name: string;
  value: number;
  type: "income" | "expense";
  percentage: string;
}

const formatCompactVnd = (value: number) => {
  const abs = Math.abs(value);
  if (abs === 0) return "0";
  if (abs >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1)} Tỷ`;
  if (abs >= 1_000_000) return `${(value / 1_000_000).toFixed(1)} Tr`;
  if (abs >= 1_000) return `${Math.round(value / 1_000)} K`;
  return `${value}`;
};

const StatisticsPage = () => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [chartView, setChartView] = useState<"total" | "income" | "expense">("total");
  const [comparisonMonths, setComparisonMonths] = useState(6);

  const dateRange = useMemo(
    () => ({
      start: format(startOfMonth(currentMonth), "yyyy-MM-dd"),
      end: format(endOfMonth(currentMonth), "yyyy-MM-dd"),
    }),
    [currentMonth]
  );

  const comparisonDateRange = useMemo(() => {
    const endDate = endOfMonth(currentMonth);
    const startDate = startOfMonth(subMonths(currentMonth, comparisonMonths - 1));
    return {
      start: format(startDate, "yyyy-MM-dd"),
      end: format(endDate, "yyyy-MM-dd"),
    };
  }, [currentMonth, comparisonMonths]);

  const { data: dailyStatsData, isLoading: isLoadingDaily } = useQuery({
    queryKey: ["statistics-daily", dateRange],
    queryFn: () => getDailyStats(dateRange.start, dateRange.end),
  });

  const { data: monthlyStatsData, isLoading: isLoadingMonthly } = useQuery({
    queryKey: ["statistics-monthly", comparisonDateRange],
    queryFn: () => getMonthlyStats(comparisonDateRange.start, comparisonDateRange.end),
  });

  const { data: categoryStatsData, isLoading: isLoadingCategory } = useQuery({
    queryKey: ["statistics-category", dateRange],
    queryFn: () => getCategoryStats(dateRange.start, dateRange.end),
  });

  const stats = useMemo(() => {
    if (!dailyStatsData || !categoryStatsData)
      return {
        totalTransactions: 0,
        totalIncome: 0,
        totalExpense: 0,
        dailyData: [],
        categoryData: [],
        topCategories: [] as TopCategory[],
      };

    let totalIncome = 0;
    let totalExpense = 0;

    const currentMonthKey = format(currentMonth, "yyyy-MM");
    const currentMonthStats = (monthlyStatsData as Array<{ year: number; month: number; count?: number }> | undefined)?.find(
      (m) => `${m.year}-${String(m.month).padStart(2, "0")}` === currentMonthKey
    );

    const dailyMap: Record<number, { income: number; expense: number }> = {};
    dailyStatsData.forEach((d: { day: number; income: number; expense: number }) => {
      dailyMap[d.day] = { income: Number(d.income || 0), expense: Number(d.expense || 0) };
      totalIncome += Number(d.income || 0);
      totalExpense += Number(d.expense || 0);
    });

    const days = eachDayOfInterval({
      start: startOfMonth(currentMonth),
      end: endOfMonth(currentMonth),
    });

    const dailyData = days.map((day) => {
      const dayNum = day.getDate();
      const dayData = dailyMap[dayNum] || { income: 0, expense: 0 };
      return {
        date: format(day, "dd/MM"),
        income: dayData.income,
        expense: dayData.expense,
        net: dayData.income - dayData.expense,
      };
    });

    const expenseCategories = (categoryStatsData as Array<{ name: string; value?: number; type: string }>)
      .filter((c) => c.type === "expense")
      .map((c) => ({ name: c.name, value: Number(c.value || 0) }))
      .slice(0, 6);

    const topCategories: TopCategory[] = (categoryStatsData as Array<{ name: string; value?: number; type: "income" | "expense" }>)
      .map((c) => {
        const val = Number(c.value || 0);
        return {
          name: c.name,
          value: val,
          type: c.type,
          percentage:
            c.type === "income"
              ? totalIncome > 0
                ? ((val / totalIncome) * 100).toFixed(1)
                : "0"
              : totalExpense > 0
              ? ((val / totalExpense) * 100).toFixed(1)
              : "0",
        };
      })
      .slice(0, 5);

    return {
      totalTransactions: currentMonthStats?.count || 0,
      totalIncome,
      totalExpense,
      dailyData,
      categoryData: expenseCategories,
      topCategories,
    };
  }, [dailyStatsData, categoryStatsData, monthlyStatsData, currentMonth]);

  const monthlyComparison = useMemo(() => {
    const statsMap: Record<string, { income: number; expense: number; count: number }> = {};
    (monthlyStatsData as Array<{ year: number; month: number; income?: number; expense?: number; count?: number }> || []).forEach((m) => {
      const key = `${m.year}-${String(m.month).padStart(2, "0")}`;
      statsMap[key] = {
        income: Number(m.income || 0),
        expense: Number(m.expense || 0),
        count: Number(m.count || 0),
      };
    });

    const months = [];
    for (let i = comparisonMonths - 1; i >= 0; i--) {
      const monthDate = subMonths(currentMonth, i);
      const monthKey = format(monthDate, "yyyy-MM");
      const monthData = statsMap[monthKey] || { income: 0, expense: 0, count: 0 };
      months.push({
        month: format(monthDate, "MM/yyyy"),
        income: monthData.income,
        expense: monthData.expense,
        count: monthData.count,
      });
    }
    return months;
  }, [monthlyStatsData, currentMonth, comparisonMonths]);

  const percentageChanges = useMemo(() => {
    if (monthlyComparison.length < 2) return { income: 0, expense: 0, transactions: 0 };
    const current = monthlyComparison[monthlyComparison.length - 1];
    const last = monthlyComparison[monthlyComparison.length - 2];
    const calc = (curr: number, prev: number) =>
      prev === 0 ? (curr > 0 ? 100 : 0) : ((curr - prev) / prev) * 100;

    return {
      income: calc(current.income, last.income),
      expense: calc(current.expense, last.expense),
      transactions: calc(current.count, last.count),
    };
  }, [monthlyComparison]);

  const COLORS = ["#6366f1", "#8b5cf6", "#06b6d4", "#10b981", "#f59e0b", "#ef4444"];

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    }).format(val);

  const formatNumber = (val: number) => new Intl.NumberFormat("vi-VN").format(val);

  return (
    <div className="space-y-6 w-full min-w-0">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pt-2">
        <div>
          <h1 className="text-3xl font-bold mb-2 text-slate-800 dark:text-white tracking-tight">
            Thống kê
          </h1>
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00C4B4] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#00C4B4]"></span>
            </span>
            <span className="text-[13px] font-medium text-slate-400">
              Dữ liệu cập nhật:{" "}
              <span className="text-slate-600 dark:text-slate-200 font-bold italic">
                {format(new Date(), "dd/MM/yyyy", { locale: vi })}
              </span>
            </span>
          </div>
        </div>

        {/* Month Navigation */}
        <div className="flex items-center gap-2 rounded-xl">
          <button
            type="button"
            onClick={() => setCurrentMonth((prev) => subMonths(prev, 1))}
            className="flex items-center justify-center w-10 h-10 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 hover:bg-[#0EA5E9] hover:text-white hover:border-[#0EA5E9] transition-all"
          >
            ‹
          </button>
          <div className="text-center px-4">
            <div className="text-lg font-bold text-slate-900 dark:text-white">
              Tháng {format(currentMonth, "MM", { locale: vi })}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              Năm {format(currentMonth, "yyyy", { locale: vi })}
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              setCurrentMonth((prev) => {
                const nextMonth = new Date(prev.getFullYear(), prev.getMonth() + 1, 1);
                return nextMonth <= new Date() ? nextMonth : prev;
              })
            }
            disabled={format(currentMonth, "yyyy-MM") >= format(new Date(), "yyyy-MM")}
            className="flex items-center justify-center w-10 h-10 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-[#0EA5E9] hover:text-white hover:border-[#0EA5E9] transition-all disabled:opacity-40"
          >
            ›
          </button>
        </div>
      </div>

      {isLoadingDaily || isLoadingMonthly || isLoadingCategory ? (
        <div className="flex justify-center items-center h-64">
          <div className="loading loading-spinner loading-lg text-[#00C4B4]"></div>
        </div>
      ) : (
        <>
          {/* Top Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatCard
              title="Tổng giao dịch"
              value={formatNumber(stats.totalTransactions)}
              change={{
                value: `${Math.abs(percentageChanges.transactions).toFixed(1)}%`,
                type: percentageChanges.transactions >= 0 ? "increase" : "decrease",
              }}
              iconColor="#6366f1"
              borderColor="#6366f1"
              icon={<span className="font-bold">#</span>}
            />
            <StatCard
              title="Tổng thu nhập"
              value={formatCurrency(stats.totalIncome)}
              change={{
                value: `${Math.abs(percentageChanges.income).toFixed(1)}%`,
                type: percentageChanges.income >= 0 ? "increase" : "decrease",
              }}
              iconColor="#10b981"
              borderColor="#10b981"
              icon={<span className="font-bold">+</span>}
            />
            <StatCard
              title="Tổng chi tiêu"
              value={formatCurrency(stats.totalExpense)}
              change={{
                value: `${Math.abs(percentageChanges.expense).toFixed(1)}%`,
                type: percentageChanges.expense >= 0 ? "increase" : "decrease",
              }}
              iconColor="#f59e0b"
              borderColor="#f59e0b"
              icon={<span className="font-bold">-</span>}
            />
          </div>

          {/* Charts Section */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Daily Trend Chart */}
              <div className="lg:col-span-2 min-w-0 bg-gradient-to-r from-slate-100/70 via-blue-100/40 to-purple-100/40 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 border border-white/40 dark:border-slate-700 rounded-[1.5rem] p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <h2 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">
                    Xu hướng thu chi trong tháng
                  </h2>
                  <div className="flex items-center gap-1 bg-white/70 dark:bg-slate-800 rounded-lg p-1">
                    {(
                      [
                        { id: "total", label: "Tổng" },
                        { id: "income", label: "Thu nhập" },
                        { id: "expense", label: "Chi tiêu" },
                      ] as const
                    ).map((btn) => (
                      <button
                        type="button"
                        key={btn.id}
                        onClick={() => setChartView(btn.id)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                          chartView === btn.id
                            ? "bg-[#0EA5E9] text-white shadow-sm"
                            : "text-slate-500 dark:text-slate-400 hover:text-[#0EA5E9]"
                        }`}
                      >
                        {btn.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="h-[300px] w-full min-w-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={stats.dailyData}
                      margin={{ top: 12, right: 16, left: 10, bottom: 16 }}
                    >
                      <defs>
                        <linearGradient id="statColorThu" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#00C4B4" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#00C4B4" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="statColorChi" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#ef4444" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#cbd5e1" opacity={0.4} />
                      <XAxis
                        dataKey="date"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 11, fill: "#64748b" }}
                        tickMargin={8}
                        minTickGap={20}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 11, fill: "#64748b" }}
                        width={68}
                        tickFormatter={formatCompactVnd}
                      />
                      <RechartsTooltip
                        formatter={(value: number, name: string) => [
                          formatCurrency(value),
                          name === "income" ? "Thu nhập" : "Chi tiêu",
                        ]}
                      />
                      {(chartView === "total" || chartView === "income") && (
                        <Area
                          type="monotone"
                          dataKey="income"
                          name="income"
                          stroke="#00C4B4"
                          strokeWidth={2}
                          fill="url(#statColorThu)"
                        />
                      )}
                      {(chartView === "total" || chartView === "expense") && (
                        <Area
                          type="monotone"
                          dataKey="expense"
                          name="expense"
                          stroke="#ef4444"
                          strokeWidth={2}
                          fill="url(#statColorChi)"
                        />
                      )}
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Category Pie Distribution */}
              <div className="min-w-0 bg-gradient-to-r from-slate-100/70 via-blue-100/40 to-purple-100/40 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 border border-white/40 dark:border-slate-700 rounded-[1.5rem] p-6 flex flex-col">
                <h2 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight mb-4">
                  Chi tiêu theo danh mục
                </h2>
                <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-4 flex-1 min-w-0">
                  <div className="w-full sm:w-48 lg:w-full xl:w-48 h-[210px] min-w-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={stats.categoryData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          outerRadius="85%"
                          innerRadius="45%"
                        >
                          {stats.categoryData.map((_: unknown, index: number) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <RechartsTooltip formatter={(value: number) => formatCurrency(value)} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="flex-1 w-full space-y-2 min-w-0">
                    {stats.categoryData.map((item: { name: string; value: number }, index: number) => (
                      <div key={item.name} className="flex items-center gap-2 text-sm">
                        <div
                          className="w-3 h-3 rounded-full flex-shrink-0"
                          style={{ backgroundColor: COLORS[index % COLORS.length] }}
                        />
                        <span className="text-slate-600 dark:text-slate-300 flex-1 truncate">
                          {item.name}
                        </span>
                        <span className="font-semibold text-slate-800 dark:text-white">
                          {stats.totalExpense > 0
                            ? ((item.value / stats.totalExpense) * 100).toFixed(1)
                            : 0}
                          %
                        </span>
                      </div>
                    ))}
                    {stats.categoryData.length === 0 && (
                      <div className="text-center text-slate-500 py-4 text-sm">
                        Chưa có dữ liệu chi tiêu
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Section */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-stretch">
              {/* Top Categories */}
              <div className="lg:col-span-2 min-w-0 bg-gradient-to-r from-slate-100/70 via-blue-100/40 to-purple-100/40 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 border border-white/40 dark:border-slate-700 rounded-[1.5rem] p-6">
                <h2 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight mb-4">
                  Top danh mục
                </h2>
                <div className="space-y-4">
                  {stats.topCategories.length > 0 ? (
                    stats.topCategories.map((category, index) => (
                      <div key={category.name} className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <div className="w-8 h-8 bg-white dark:bg-slate-800 rounded-full text-sm font-bold flex items-center justify-center text-slate-600 dark:text-slate-300 flex-shrink-0">
                            {index + 1}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-medium text-slate-900 dark:text-white truncate">
                              {category.name}
                            </p>
                            <p className="text-xs text-slate-500">{category.percentage}%</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-sm text-slate-900 dark:text-white">
                            {formatCurrency(category.value)}
                          </p>
                          <div className="w-20 bg-slate-200 dark:bg-slate-700 rounded-full h-1.5 ml-auto mt-1">
                            <div
                              className={`h-1.5 rounded-full ${
                                category.type === "income" ? "bg-[#10b981]" : "bg-[#ef4444]"
                              }`}
                              style={{
                                width: `${Math.min(parseFloat(category.percentage) || 0, 100)}%`,
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center text-slate-500 py-8">Chưa có dữ liệu giao dịch</div>
                  )}
                </div>
              </div>

              {/* Monthly Comparison - Responsive Recharts BarChart */}
              <div className="lg:col-span-3 min-w-0 bg-gradient-to-r from-slate-100/70 via-blue-100/40 to-purple-100/40 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 border border-white/40 dark:border-slate-700 rounded-[1.5rem] p-6 flex flex-col">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <h2 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">
                    So sánh theo tháng
                  </h2>
                  <div className="flex items-center gap-1 bg-white/70 dark:bg-slate-800 rounded-lg p-1">
                    {[3, 6, 12].map((m) => (
                      <button
                        type="button"
                        key={m}
                        onClick={() => setComparisonMonths(m)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                          comparisonMonths === m
                            ? "bg-[#0EA5E9] text-white shadow-sm"
                            : "text-slate-500 dark:text-slate-400 hover:text-[#0EA5E9]"
                        }`}
                      >
                        {m} tháng
                      </button>
                    ))}
                  </div>
                </div>

                <div className="h-[280px] w-full min-w-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={monthlyComparison}
                      margin={{ top: 12, right: 16, left: 10, bottom: 16 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#cbd5e1" opacity={0.4} />
                      <XAxis
                        dataKey="month"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 11, fill: "#64748b" }}
                        tickMargin={8}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 11, fill: "#64748b" }}
                        width={68}
                        tickFormatter={formatCompactVnd}
                      />
                      <RechartsTooltip
                        formatter={(value: number, name: string) => [
                          formatCurrency(value),
                          name === "income" ? "Thu nhập" : "Chi tiêu",
                        ]}
                      />
                      <Legend
                        formatter={(val) => (val === "income" ? "Thu nhập" : "Chi tiêu")}
                      />
                      <Bar dataKey="income" name="income" fill="#10b981" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="expense" name="expense" fill="#ef4444" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default StatisticsPage;
