import { FaSyncAlt, FaImage, FaSync, FaCalendarDay, FaCalendarWeek, FaWallet, FaEllipsisV, FaCaretUp, FaExternalLinkAlt, FaInbox } from "react-icons/fa";
import {
  FaClockRotateLeft,
  FaChevronDown,
  FaCalendarCheck,
  FaMoneyBillTrendUp,
  FaMoneyBillTransfer,
  FaScaleBalanced,
  FaPiggyBank,
  FaLightbulb,
  FaTriangleExclamation,
  FaCircleCheck,
} from "react-icons/fa6";
import {
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useState, useEffect, useMemo, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  startOfDay,
  endOfDay,
  subMonths,
  subDays,
  subWeeks,
  eachDayOfInterval,
  eachWeekOfInterval,
  eachMonthOfInterval,
  formatDistanceToNow,
  addDays,
  isSameDay,
  parseISO,
} from "date-fns";
import { vi } from "date-fns/locale";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";

import CategoryPieChart from "../../components/dashboard/CategoryPieChart";
import ExpenseTrendChart from "../../components/dashboard/ExpenseTrendChart";
import AiPredictionCard, { type AiPredictionData } from "../../components/dashboard/AiPredictionCard";
import CategoryIcon from "../../components/categories/CategoryIcon";
import api from "../../api/axios";
import { resolveMediaUrl } from "../../utils/media";

interface DashboardStats {
  todayTotal: number;
  weekTotal: number;
  monthTotal: number;
  yearTotal: number;
  todayTransactions: number;
  weekTransactions: number;
  monthTransactions: number;
  totalCategories: number;
  todayChange: number;
  weekChange: number;
  monthChange: number;
  income: { total: number; lastMonth: number; change: number };
  expense: { total: number; lastMonth: number; change: number };
  balance: { total: number; lastMonth: number; change: number };
}

interface CategoryExpenseData {
  categoryId: number;
  categoryName: string;
  categoryIcon: string;
  categoryColor: string;
  amount: number;
  percentage: number;
  transactionCount: number;
}

interface TrendData {
  date: string;
  amount: number;
  transactions: number;
  thu?: number;
  chi?: number;
}

interface TopCategory {
  id: number;
  name: string;
  icon: string;
  color: string;
  amount: number;
  percentage: number;
  transactionCount: number;
}

interface RecentTransaction {
  id: number;
  amount: number;
  category: {
    id: number;
    name: string;
    icon: string;
    color: string;
    type: string;
  };
  transactionDate: string;
  note?: string;
  location?: string;
  receiptImage?: string;
}

interface RawTx {
  id: number;
  amount: number | string;
  transactionDate: string;
  note?: string;
  location?: string;
  receiptImage?: string;
  category?: {
    id?: number;
    name?: string;
    icon?: string;
    color?: string;
    type?: string;
  } | null;
}

const formatCompactVnd = (value: number) => {
  const abs = Math.abs(value);
  if (abs === 0) return "0";
  if (abs >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1)} Tỷ`;
  if (abs >= 1_000_000) return `${(value / 1_000_000).toFixed(1)} Tr`;
  if (abs >= 1_000) return `${Math.round(value / 1_000)} K`;
  return `${value}`;
};

const Dashboard = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [trendPeriod, setTrendPeriod] = useState<"day" | "week" | "month" | "year">("month");
  const [trendType, setTrendType] = useState<"income" | "expense" | "both">("expense");
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [timeAgo, setTimeAgo] = useState("vừa xong");
  const [dateRange, setDateRange] = useState<"week" | "month" | "year" | "all">("month");
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());
  const [autoRefresh, setAutoRefresh] = useState<boolean>(true);
  const [refreshInterval] = useState<number>(30000);
  const [activeChart, setActiveChart] = useState<"thu" | "chi" | "both">("thu");

  useEffect(() => {
    const updateTimer = () => {
      setTimeAgo(formatDistanceToNow(lastUpdated, { addSuffix: true, locale: vi }));
    };
    updateTimer();
    const interval = setInterval(updateTimer, 60000);
    return () => clearInterval(interval);
  }, [lastUpdated]);

  const daysInMonth = useMemo(() => {
    const start = startOfMonth(new Date());
    const end = endOfMonth(new Date());
    return eachDayOfInterval({ start, end });
  }, []);

  const { startDate, endDate } = useMemo(() => {
    const now = new Date();
    switch (dateRange) {
      case "week":
        return {
          startDate: format(startOfWeek(now, { weekStartsOn: 1 }), "yyyy-MM-dd"),
          endDate: format(endOfWeek(now, { weekStartsOn: 1 }), "yyyy-MM-dd"),
        };
      case "month":
        return {
          startDate: format(startOfMonth(now), "yyyy-MM-dd"),
          endDate: format(endOfMonth(now), "yyyy-MM-dd"),
        };
      case "year":
        return {
          startDate: format(new Date(now.getFullYear(), 0, 1), "yyyy-MM-dd"),
          endDate: format(new Date(now.getFullYear(), 11, 31), "yyyy-MM-dd"),
        };
      default:
        return {
          startDate: format(subMonths(now, 12), "yyyy-MM-dd"),
          endDate: format(now, "yyyy-MM-dd"),
        };
    }
  }, [dateRange]);

  // Query: Thống kê tổng quan (tối ưu: chỉ fetch năm nay + tháng trước thay vì 5 query thừa)
  const { data: stats, isLoading: statsLoading, error: statsError } = useQuery<DashboardStats>({
    queryKey: ["dashboard", "stats"],
    queryFn: async () => {
      const today = new Date();
      const monthStart = startOfMonth(today);
      const lastMonthStart = startOfMonth(subMonths(today, 1));
      const lastMonthEnd = endOfMonth(subMonths(today, 1));
      const yearStart = new Date(today.getFullYear(), 0, 1);

      const rangeStart = lastMonthStart < yearStart ? lastMonthStart : yearStart;

      const [txRes, categoriesRes] = await Promise.all([
        api.get("/transactions", {
          params: {
            startDate: format(rangeStart, "yyyy-MM-dd"),
            endDate: format(endOfDay(today), "yyyy-MM-dd"),
            page: 0,
            size: 10000,
          },
        }),
        api.get("/categories").catch(() => ({ data: { data: [] } })),
      ]);

      const allTxs = (txRes.data?.data?.content || []) as RawTx[];
      const todayStr = format(today, "yyyy-MM-dd");
      const weekStartStr = format(startOfWeek(today, { weekStartsOn: 1 }), "yyyy-MM-dd");
      const weekEndStr = format(endOfWeek(today, { weekStartsOn: 1 }), "yyyy-MM-dd");
      const monthStartStr = format(monthStart, "yyyy-MM-dd");
      const monthEndStr = format(endOfMonth(today), "yyyy-MM-dd");
      const lastMonthStartStr = format(lastMonthStart, "yyyy-MM-dd");
      const lastMonthEndStr = format(lastMonthEnd, "yyyy-MM-dd");
      const yearStartStr = format(yearStart, "yyyy-MM-dd");

      const txDate = (tx: RawTx) => String(tx.transactionDate || "").slice(0, 10);
      const inRange = (tx: RawTx, s: string, e: string) => {
        const d = txDate(tx);
        return d >= s && d <= e;
      };

      const calcTotal = (txs: RawTx[], type: "income" | "expense") =>
        txs
          .filter((t) => (t.category?.type || "").toLowerCase() === type)
          .reduce((sum, t) => sum + Number(t.amount || 0), 0);

      const todayTxs = allTxs.filter((t) => txDate(t) === todayStr);
      const weekTxs = allTxs.filter((t) => inRange(t, weekStartStr, weekEndStr));
      const monthTxs = allTxs.filter((t) => inRange(t, monthStartStr, monthEndStr));
      const lastMonthTxs = allTxs.filter((t) => inRange(t, lastMonthStartStr, lastMonthEndStr));
      const yearTxs = allTxs.filter((t) => inRange(t, yearStartStr, todayStr));

      const todayTotal = calcTotal(todayTxs, "expense");
      const weekTotal = calcTotal(weekTxs, "expense");
      const monthTotal = calcTotal(monthTxs, "expense");
      const yearTotal = calcTotal(yearTxs, "expense");

      const lastMonthTotalExpense = calcTotal(lastMonthTxs, "expense");
      const monthIncome = calcTotal(monthTxs, "income");
      const lastMonthIncome = calcTotal(lastMonthTxs, "income");
      const monthBalance = monthIncome - monthTotal;
      const lastMonthBalance = lastMonthIncome - lastMonthTotalExpense;

      const calcChange = (current: number, previous: number) => {
        if (previous === 0) return current > 0 ? 100 : 0;
        return ((current - previous) / previous) * 100;
      };

      const monthChange = calcChange(monthTotal, lastMonthTotalExpense);
      const incomeChange = calcChange(monthIncome, lastMonthIncome);
      const balanceChange = calcChange(monthBalance, lastMonthBalance);

      return {
        todayTotal,
        weekTotal,
        monthTotal,
        yearTotal,
        todayTransactions: todayTxs.length,
        weekTransactions: weekTxs.length,
        monthTransactions: monthTxs.length,
        totalCategories: categoriesRes.data.data?.length || 0,
        todayChange: 0,
        weekChange: 0,
        monthChange,
        income: { total: monthIncome, lastMonth: lastMonthIncome, change: incomeChange },
        expense: { total: monthTotal, lastMonth: lastMonthTotalExpense, change: monthChange },
        balance: { total: monthBalance, lastMonth: lastMonthBalance, change: balanceChange },
      };
    },
    refetchInterval: autoRefresh ? refreshInterval : false,
    staleTime: 10000,
  });

  // Query: Chi tiêu theo danh mục
  const { data: categoryExpenses, isLoading: categoryLoading } = useQuery<CategoryExpenseData[]>({
    queryKey: ["dashboard", "category-expenses", startDate, endDate],
    queryFn: async () => {
      const [response, categoriesResponse] = await Promise.all([
        api.get("/transactions", { params: { startDate, endDate, page: 0, size: 10000 } }),
        api.get("/categories").catch(() => ({ data: { data: [] } })),
      ]);
      const transactions = (response.data?.data?.content || []) as RawTx[];
      const categories = (categoriesResponse.data?.data || []) as Array<{
        id: number;
        name: string;
        icon?: string;
        color?: string;
      }>;

      const categoryMap = new Map<
        number,
        {
          categoryId: number;
          categoryName: string;
          categoryIcon: string;
          categoryColor: string;
          amount: number;
          transactionCount: number;
        }
      >();
      let totalAmount = 0;

      transactions.forEach((transaction) => {
        const categoryId = transaction.category?.id;
        if (!categoryId || (transaction.category?.type || "").toLowerCase() !== "expense") return;
        const category = categories.find((c) => c.id === categoryId) || {
          id: categoryId,
          name: transaction.category?.name || "Khác",
          icon: transaction.category?.icon,
          color: transaction.category?.color,
        };

        const amount = Number(transaction.amount || 0);
        totalAmount += amount;

        if (!categoryMap.has(categoryId)) {
          categoryMap.set(categoryId, {
            categoryId,
            categoryName: category.name,
            categoryIcon: category.icon || "FaFolder",
            categoryColor: category.color || "#0EA5E9",
            amount: 0,
            transactionCount: 0,
          });
        }
        const entry = categoryMap.get(categoryId)!;
        entry.amount += amount;
        entry.transactionCount += 1;
      });

      return Array.from(categoryMap.values())
        .map((item) => ({
          ...item,
          percentage: totalAmount > 0 ? (item.amount / totalAmount) * 100 : 0,
        }))
        .sort((a, b) => b.amount - a.amount);
    },
    enabled: !!startDate && !!endDate,
  });

  // Query: Biểu đồ cột tuần này (1 request duy nhất)
  const { data: weeklyBarData } = useQuery<TrendData[]>({
    queryKey: ["dashboard", "fixed-weekly-bar"],
    queryFn: async () => {
      const now = new Date();
      const start = startOfWeek(now, { weekStartsOn: 1 });
      const end = endOfWeek(now, { weekStartsOn: 1 });
      const dates = eachDayOfInterval({ start, end });

      const res = await api.get("/transactions", {
        params: {
          startDate: format(start, "yyyy-MM-dd"),
          endDate: format(end, "yyyy-MM-dd"),
          page: 0,
          size: 10000,
        },
      });
      const transactions = (res.data.data?.content || []) as RawTx[];

      return dates.map((date) => {
        const dateStr = format(date, "yyyy-MM-dd");
        const dayTxs = transactions.filter(
          (t) => String(t.transactionDate || "").slice(0, 10) === dateStr
        );
        let thu = 0;
        let chi = 0;
        dayTxs.forEach((t) => {
          const amount = Number(t.amount || 0);
          const type = (t.category?.type || "").toLowerCase();
          if (type === "income") thu += amount;
          else if (type === "expense") chi += amount;
        });
        return { date: dateStr, amount: chi, thu, chi, transactions: dayTxs.length };
      });
    },
  });

  // Query: Xu hướng chi tiêu (1 request duy nhất cho toàn bộ range!)
  const { data: trendData, isLoading: trendLoading } = useQuery<TrendData[]>({
    queryKey: ["dashboard", "expense-trend", trendPeriod, format(selectedDate, "yyyy-MM-dd")],
    queryFn: async () => {
      const anchor = trendPeriod === "day" ? selectedDate : new Date();
      let rangeStart: Date;
      let rangeEnd: Date;
      let buckets: Date[] = [];

      switch (trendPeriod) {
        case "day":
          rangeStart = subDays(anchor, 14);
          rangeEnd = anchor;
          buckets = eachDayOfInterval({ start: rangeStart, end: rangeEnd });
          break;
        case "week":
          rangeStart = startOfWeek(subWeeks(new Date(), 11), { weekStartsOn: 1 });
          rangeEnd = endOfWeek(new Date(), { weekStartsOn: 1 });
          buckets = eachWeekOfInterval({ start: rangeStart, end: rangeEnd }, { weekStartsOn: 1 });
          break;
        case "month":
        case "year":
        default:
          rangeStart = startOfMonth(subMonths(new Date(), 11));
          rangeEnd = endOfMonth(new Date());
          buckets = eachMonthOfInterval({ start: rangeStart, end: rangeEnd });
          break;
      }

      const res = await api.get("/transactions", {
        params: {
          startDate: format(rangeStart, "yyyy-MM-dd"),
          endDate: format(rangeEnd, "yyyy-MM-dd"),
          page: 0,
          size: 10000,
        },
      });
      const transactions = (res.data.data?.content || []) as RawTx[];

      return buckets.map((bucketDate) => {
        let pStart: Date;
        let pEnd: Date;
        if (trendPeriod === "day") {
          pStart = startOfDay(bucketDate);
          pEnd = endOfDay(bucketDate);
        } else if (trendPeriod === "week") {
          pStart = startOfWeek(bucketDate, { weekStartsOn: 1 });
          pEnd = endOfWeek(bucketDate, { weekStartsOn: 1 });
        } else {
          pStart = startOfMonth(bucketDate);
          pEnd = endOfMonth(bucketDate);
        }

        const startStr = format(pStart, "yyyy-MM-dd");
        const endStr = format(pEnd, "yyyy-MM-dd");
        const bucketTxs = transactions.filter((t) => {
          const d = String(t.transactionDate || "").slice(0, 10);
          return d >= startStr && d <= endStr;
        });

        let thu = 0;
        let chi = 0;
        bucketTxs.forEach((t) => {
          const amount = Number(t.amount || 0);
          const type = (t.category?.type || "").toLowerCase();
          if (type === "income") thu += amount;
          else if (type === "expense") chi += amount;
        });

        return {
          date: startStr,
          thu,
          chi,
          amount: chi,
          transactions: bucketTxs.length,
        };
      });
    },
  });

  const totals = useMemo(() => {
    const now = new Date();
    const startOfThisWeek = startOfWeek(now, { weekStartsOn: 1 });

    const barData = Array.from({ length: 7 }).map((_, i) => {
      const currentDate = addDays(startOfThisWeek, i);
      const dateStr = format(currentDate, "yyyy-MM-dd");
      const dayData = weeklyBarData?.find((item) => item.date === dateStr);
      return {
        name: format(currentDate, "EEE", { locale: vi }),
        thu: dayData?.thu || 0,
        chi: dayData?.chi || 0,
      };
    });

    const totalThu =
      trendData?.reduce((sum, item) => sum + (Number(item.thu) || 0), 0) || 0;
    const totalChi =
      trendData?.reduce((sum, item) => sum + (Number(item.chi) || 0), 0) || 0;

    const totalAll = totalThu + totalChi;
    const pThu = totalAll > 0 ? Math.round((totalThu / totalAll) * 100) : 50;

    return {
      thu: totalThu,
      chi: totalChi,
      percentThu: pThu,
      percentChi: 100 - pThu,
      barData,
    };
  }, [weeklyBarData, trendData]);

  // Giao dịch gần đây
  const { data: recentTransactions, isLoading: recentLoading } = useQuery<RecentTransaction[]>({
    queryKey: ["dashboard", "recent-transactions"],
    queryFn: async () => {
      const response = await api.get("/transactions", { params: { page: 0, size: 10 } });
      const transactions = (response.data.data?.content || []) as RawTx[];
      return transactions.map((t) => ({
        id: t.id,
        amount: Number(t.amount || 0),
        category: {
          id: t.category?.id || 0,
          name: t.category?.name || "Không có danh mục",
          icon: t.category?.icon || "FaFolder",
          color: t.category?.color || "#0EA5E9",
          type: t.category?.type || "expense",
        },
        transactionDate: t.transactionDate,
        note: t.note,
        location: t.location,
        receiptImage: t.receiptImage,
      }));
    },
  });

  // Top categories
  const { data: topCategories } = useQuery<TopCategory[]>({
    queryKey: ["dashboard", "top-categories", startDate, endDate],
    queryFn: async () => {
      if (!categoryExpenses) return [];
      return categoryExpenses.slice(0, 5).map((item) => ({
        id: item.categoryId,
        name: item.categoryName,
        icon: item.categoryIcon,
        color: item.categoryColor,
        amount: item.amount,
        percentage: item.percentage,
        transactionCount: item.transactionCount,
      }));
    },
    enabled: !!categoryExpenses,
  });

  // AI Prediction (phân tích 6 tháng gần nhất với EMA 60% + Hồi quy tuyến tính 40%)
  const { data: aiPrediction, isLoading: aiLoading } = useQuery<AiPredictionData | null>({
    queryKey: ["dashboard", "ai-prediction"],
    queryFn: async () => {
      const now = new Date();
      const rangeStart = startOfMonth(subMonths(now, 5));
      const rangeEnd = endOfDay(now);

      const res = await api.get("/transactions", {
        params: {
          startDate: format(rangeStart, "yyyy-MM-dd"),
          endDate: format(rangeEnd, "yyyy-MM-dd"),
          page: 0,
          size: 10000,
        },
      });

      const rawTxs = (res.data?.data?.content || []) as RawTx[];
      const expenseTxs = rawTxs.filter(
        (t) => (t.category?.type || "").toLowerCase() === "expense"
      );

      const months = eachMonthOfInterval({ start: rangeStart, end: startOfMonth(now) });
      const monthlyTotals = months.map((m) => {
        const key = format(m, "yyyy-MM");
        const total = expenseTxs
          .filter((t) => String(t.transactionDate || "").slice(0, 7) === key)
          .reduce((sum, t) => sum + Number(t.amount || 0), 0);
        return {
          month: format(m, "MM/yyyy"),
          amount: total,
          isCurrent: key === format(now, "yyyy-MM"),
        };
      });

      const activeMonths = monthlyTotals.filter((m) => m.amount > 0);
      const currentMonthExpense = monthlyTotals[monthlyTotals.length - 1]?.amount || 0;

      if (activeMonths.length === 0) {
        return {
          predictedAmount: 0,
          emaPrediction: 0,
          linearRegressionPrediction: 0,
          averageMonthly: 0,
          currentMonthExpense: 0,
          confidence: 0,
          sampleMonths: 0,
          trend: "KHÔNG_XÁC_ĐỊNH",
          message: "Chưa có dữ liệu chi tiêu trong 6 tháng gần đây.",
          monthlyHistory: monthlyTotals,
        };
      }

      const avgMonthly =
        activeMonths.reduce((sum, m) => sum + m.amount, 0) / activeMonths.length;

      if (activeMonths.length < 3) {
        const latest = activeMonths[activeMonths.length - 1]?.amount || 0;
        return {
          predictedAmount: Math.round(avgMonthly),
          emaPrediction: Math.round(latest),
          linearRegressionPrediction: Math.round(avgMonthly),
          averageMonthly: Math.round(avgMonthly),
          currentMonthExpense: Math.round(currentMonthExpense),
          confidence: activeMonths.length === 2 ? 0.55 : 0.35,
          sampleMonths: activeMonths.length,
          trend: "ỔN_ĐỊNH",
          message: `Mới có ${activeMonths.length} tháng có giao dịch, tạm dự đoán theo mức trung bình hiện có.`,
          monthlyHistory: monthlyTotals,
        };
      }

      // 1. EMA (alpha = 0.3) trên 6 tháng
      const alpha = 0.3;
      let ema = monthlyTotals[0].amount;
      for (let i = 1; i < monthlyTotals.length; i++) {
        ema = monthlyTotals[i].amount * alpha + ema * (1 - alpha);
      }

      // 2. Linear Regression (y = a + b*x)
      const n = monthlyTotals.length;
      let sumX = 0,
        sumY = 0,
        sumXY = 0,
        sumX2 = 0;
      for (let i = 0; i < n; i++) {
        const x = i;
        const y = monthlyTotals[i].amount;
        sumX += x;
        sumY += y;
        sumXY += x * y;
        sumX2 += x * x;
      }
      const denom = n * sumX2 - sumX * sumX;
      const b = denom !== 0 ? (n * sumXY - sumX * sumY) / denom : 0;
      const a = (sumY - b * sumX) / n;
      const lr = Math.max(0, a + b * n);

      const predictedAmount = ema * 0.6 + lr * 0.4;

      // 3. Confidence (1 - CV * 0.5)
      const mean = avgMonthly;
      const variance =
        activeMonths.reduce((sum, m) => sum + Math.pow(m.amount - mean, 2), 0) /
        activeMonths.length;
      const stdDev = Math.sqrt(variance);
      const cv = mean > 0 ? stdDev / mean : 1;
      const confidence = Math.max(0.1, Math.min(0.95, 1 - cv * 0.5));

      // 4. Trend (so sánh nửa sau vs nửa đầu các tháng có dữ liệu, hoặc tháng đầu vs cuối)
      const firstAmt = activeMonths[0].amount;
      const lastAmt = activeMonths[activeMonths.length - 1].amount;
      const pctChange = firstAmt > 0 ? ((lastAmt - firstAmt) / firstAmt) * 100 : 0;

      let trend: "TĂNG" | "GIẢM" | "ỔN_ĐỊNH" = "ỔN_ĐỊNH";
      let message = `Kết hợp 60% EMA + 40% Hồi quy tuyến tính trên ${activeMonths.length} tháng có dữ liệu.`;
      if (pctChange > 5) {
        trend = "TĂNG";
        message = `Chi tiêu có xu hướng tăng ${pctChange.toFixed(1)}% qua ${activeMonths.length} tháng gần đây.`;
      } else if (pctChange < -5) {
        trend = "GIẢM";
        message = `Chi tiêu có xu hướng giảm ${Math.abs(pctChange).toFixed(1)}% qua ${activeMonths.length} tháng gần đây.`;
      }

      return {
        predictedAmount: Math.round(predictedAmount),
        emaPrediction: Math.round(ema),
        linearRegressionPrediction: Math.round(lr),
        averageMonthly: Math.round(avgMonthly),
        currentMonthExpense: Math.round(currentMonthExpense),
        confidence,
        sampleMonths: activeMonths.length,
        trend,
        message,
        monthlyHistory: monthlyTotals,
      };
    },
  });

  const refreshMutation = useMutation({
    mutationFn: async () => {
      await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      setLastRefresh(new Date());
      setLastUpdated(new Date());
    },
    onSuccess: () => toast.success("Đã làm mới dữ liệu"),
    onError: () => toast.error("Lỗi làm mới dữ liệu"),
  });

  const handleRefresh = useCallback(() => {
    refreshMutation.mutate();
  }, [refreshMutation]);

  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => {
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      setLastRefresh(new Date());
    }, refreshInterval);
    return () => clearInterval(interval);
  }, [autoRefresh, refreshInterval, queryClient]);

  const formatCurrency = useCallback((value: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    }).format(value);
  }, []);

  const pieChartData = useMemo(() => {
    if (!categoryExpenses) return [];
    return categoryExpenses.map((item) => ({
      name: item.categoryName,
      value: item.amount,
      color: item.categoryColor,
      icon: item.categoryIcon,
    }));
  }, [categoryExpenses]);

  const totalInRange = useMemo(() => {
    if (!categoryExpenses) return 0;
    return categoryExpenses.reduce((sum, item) => sum + item.amount, 0);
  }, [categoryExpenses]);

  // Budget ratio & monthly metrics (Thu nhập vs Chi tiêu tháng này)
  const monthlyIncome = stats?.income?.total || 0;
  const monthlyExpense = stats?.expense?.total || 0;
  const monthlyNetBalance = monthlyIncome - monthlyExpense;
  const rawSpendRatio =
    monthlyIncome > 0 ? (monthlyExpense / monthlyIncome) * 100 : monthlyExpense > 0 ? 100 : 0;
  const spendRatioBar = Math.min(Math.round(rawSpendRatio), 100);
  const savingsRate =
    monthlyIncome > 0 ? ((monthlyIncome - monthlyExpense) / monthlyIncome) * 100 : 0;

  const todayDayOfMonth = new Date().getDate();
  const totalDaysInCurrentMonth = endOfMonth(new Date()).getDate();
  const remainingDaysInMonth = Math.max(1, totalDaysInCurrentMonth - todayDayOfMonth + 1);
  const dailyAvgSpend = todayDayOfMonth > 0 ? monthlyExpense / todayDayOfMonth : 0;
  const projectedMonthEndExpense = dailyAvgSpend * totalDaysInCurrentMonth;

  const targetSavings20 = monthlyIncome * 0.2;
  const safeBudget80 = monthlyIncome * 0.8;
  const remainingSafeBudget = safeBudget80 - monthlyExpense;
  const safeDailyBudget =
    remainingSafeBudget > 0 ? remainingSafeBudget / remainingDaysInMonth : 0;

  if (statsError) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="text-6xl mb-4">😕</div>
          <h2 className="text-2xl font-bold mb-2">Lỗi tải dữ liệu</h2>
          <p className="text-slate-500 mb-4">{(statsError as Error).message}</p>
          <button onClick={handleRefresh} className="btn btn-primary">
            Thử lại
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 w-full min-w-0">
      {/* Header */}
      <div className="mb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2">
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white tracking-tight">
            Dashboard
          </h1>

          <div className="flex items-center gap-3 flex-wrap">
            <label className="label cursor-pointer gap-2 p-0">
              <span className="label-text text-sm text-slate-600 dark:text-slate-300">
                Tự động làm mới
              </span>
              <input
                type="checkbox"
                className="toggle toggle-sm [--tglbg:white] checked:bg-[#0EA5E9] checked:border-[#0EA5E9] bg-gray-400 border-gray-400"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
              />
            </label>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshMutation.isPending}
              className="btn btn-outline btn-sm border-[#0EA5E9] text-[#0EA5E9] hover:bg-[#0EA5E9] hover:text-white hover:border-[#0EA5E9]"
            >
              {refreshMutation.isPending ? (
                <span className="loading loading-spinner loading-xs"></span>
              ) : (
                <span className="flex items-center gap-2">
                  <FaSync className="text-xs" />
                  Làm mới
                </span>
              )}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 group">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#0EA5E9] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#0EA5E9]"></span>
          </span>
          <span className="text-[13px] font-medium text-slate-400">
            Tổng quan chi tiêu của bạn:
            <span className="text-slate-600 dark:text-slate-200 font-bold ml-1 italic group-hover:text-[#0EA5E9] transition-colors">
              Cập nhật: {format(lastRefresh, "HH:mm:ss", { locale: vi })}
            </span>
          </span>
        </div>
      </div>

      {/* 3 Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            title: "TỔNG THU VÀO",
            total: stats?.income?.total || 0,
            icon: <FaMoneyBillTrendUp />,
            percent: `${(stats?.income?.change || 0).toFixed(1)}%`,
          },
          {
            title: "TỔNG CHI RA",
            total: stats?.expense?.total || 0,
            icon: <FaMoneyBillTransfer />,
            percent: `${(stats?.expense?.change || 0).toFixed(1)}%`,
          },
          {
            title: "SỐ DƯ HIỆN TẠI",
            total: stats?.balance?.total || 0,
            icon: <FaWallet />,
            percent: `${(stats?.balance?.change || 0).toFixed(1)}%`,
          },
        ].map((card, idx) => (
          <div
            key={idx}
            className="bg-white dark:bg-slate-800 p-6 rounded-[1.5rem] border border-slate-100 dark:border-slate-700 shadow-sm flex flex-col gap-4 relative hover:border-[#0EA5E9]/40 transition-all group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-slate-50 dark:bg-slate-900 flex items-center justify-center border border-slate-100 dark:border-slate-700 group-hover:bg-[#0EA5E9]/10 transition-all duration-300">
                  <span className="text-3xl text-slate-600 dark:text-slate-300 group-hover:text-[#0EA5E9] transition-colors">
                    {card.icon}
                  </span>
                </div>
                <span className="text-[15px] font-bold text-slate-700 dark:text-slate-200 tracking-tight">
                  {card.title}
                </span>
              </div>

              <div className="dropdown dropdown-end">
                <div
                  tabIndex={0}
                  role="button"
                  className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-slate-600 transition-all"
                >
                  <FaEllipsisV size={14} />
                </div>
                <ul
                  tabIndex={0}
                  className="dropdown-content z-20 menu p-2 shadow-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl w-44 mt-2"
                >
                  <li>
                    <Link
                      to="/statistics"
                      className="flex items-center gap-3 py-2.5 text-sm font-bold text-slate-600 dark:text-slate-200 hover:text-[#0EA5E9] rounded-lg"
                    >
                      <div className="w-7 h-7 rounded-full bg-sky-50 dark:bg-sky-900/50 flex items-center justify-center text-[#0EA5E9]">
                        <FaExternalLinkAlt size={10} />
                      </div>
                      Xem chi tiết
                    </Link>
                  </li>
                </ul>
              </div>
            </div>

            <div className="flex flex-col mt-1">
              <div className="flex items-center gap-1 text-[11px] font-bold text-sky-500 mb-1">
                <FaCaretUp />
                <span>{card.percent}</span>
                <span className="text-slate-400 font-medium ml-1">SO VỚI THÁNG TRƯỚC</span>
              </div>
              <h3 className="text-2xl sm:text-[28px] font-black text-slate-900 dark:text-white leading-none tracking-tight break-words">
                {statsLoading ? (
                  <span className="loading loading-dots loading-sm text-[#0EA5E9]"></span>
                ) : (
                  `${card.total.toLocaleString("vi-VN")}đ`
                )}
              </h3>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Section - CO GIÃN 100% THEO SIDEBAR & KHÔNG CHE SỐ TIỀN/NGÀY */}
      <div className="flex flex-col gap-8 w-full min-w-0">
        {/* XU HƯỚNG CHI TIÊU */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full min-w-0 bg-gradient-to-r from-slate-100/70 via-blue-100/40 to-purple-100/40 dark:from-slate-800 dark:via-slate-800 dark:to-slate-900 backdrop-blur-md border border-white/60 dark:border-slate-700 rounded-[1.5rem] shadow-sm p-5 sm:p-6 relative"
        >
          <div className="flex flex-col gap-4 w-full min-w-0">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-4">
                <h2 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">
                  Xu hướng chi tiêu
                </h2>

                <div className="bg-slate-200/70 dark:bg-slate-900 rounded-lg p-1 flex text-[10px] font-bold">
                  <button
                    type="button"
                    onClick={() => setTrendType("expense")}
                    className={`px-3 py-1 rounded-md transition-all ${
                      trendType === "expense"
                        ? "bg-white dark:bg-slate-700 text-red-500 shadow-sm"
                        : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    CHI TIÊU
                  </button>
                  <button
                    type="button"
                    onClick={() => setTrendType("income")}
                    className={`px-3 py-1 rounded-md transition-all ${
                      trendType === "income"
                        ? "bg-white dark:bg-slate-700 text-sky-500 shadow-sm"
                        : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    THU NHẬP
                  </button>
                  <button
                    type="button"
                    onClick={() => setTrendType("both")}
                    className={`px-3 py-1 rounded-md transition-all ${
                      trendType === "both"
                        ? "bg-white dark:bg-slate-700 text-blue-500 shadow-sm"
                        : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    CẢ HAI
                  </button>
                </div>
              </div>

              <div className="flex gap-6 text-xs font-bold">
                {(["day", "week", "month"] as const).map((p) => (
                  <button
                    type="button"
                    key={p}
                    onClick={() => setTrendPeriod(p)}
                    className={`transition-all duration-300 pb-1 ${
                      trendPeriod === p
                        ? "text-[#0EA5E9] border-b-2 border-[#0EA5E9]"
                        : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    }`}
                  >
                    {p === "day" ? "Ngày" : p === "week" ? "Tuần" : "Tháng"}
                  </button>
                ))}
              </div>
            </div>

            {/* Thanh chọn ngày khi ở chế độ Ngày */}
            {trendPeriod === "day" && (
              <div className="w-full min-w-0 overflow-x-auto pb-2">
                <div className="flex flex-nowrap gap-2">
                  {daysInMonth.map((date, idx) => {
                    const isSelected = isSameDay(date, selectedDate);
                    return (
                      <button
                        type="button"
                        key={idx}
                        onClick={() => setSelectedDate(date)}
                        className={`flex-shrink-0 flex flex-col items-center justify-center w-[46px] h-[58px] rounded-xl transition-all duration-200 ${
                          isSelected
                            ? "bg-[#0EA5E9] text-white shadow-lg shadow-[#0EA5E9]/30"
                            : "bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-300 hover:bg-[#0EA5E9]/10 border border-slate-200 dark:border-slate-700"
                        }`}
                      >
                        <span
                          className={`text-sm font-black leading-none ${
                            isSelected ? "text-white" : "text-slate-800 dark:text-slate-100"
                          }`}
                        >
                          {format(date, "dd")}
                        </span>
                        <span
                          className={`text-[9px] font-bold uppercase mt-1 ${
                            isSelected ? "text-white/80" : "text-slate-400"
                          }`}
                        >
                          {format(date, "EEE", { locale: vi })}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Biểu đồ xu hướng - chiều cao tự nhiên, không bị overflow-hidden cắt nhãn */}
            <div className="w-full min-w-0">
              <ExpenseTrendChart
                data={trendData || []}
                loading={trendLoading}
                period={trendPeriod}
                type={trendType}
              />
            </div>
          </div>
        </motion.div>

        {/* SECTION: DÒNG TIỀN TUẦN NÀY (CỘT) + CƠ CẤU DÒNG TIỀN (TRÒN) */}
        <div className="grid grid-cols-1 lg:grid-cols-10 gap-6 w-full min-w-0">
          {/* BIỂU ĐỒ CỘT */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-6 min-w-0 bg-gradient-to-r from-slate-100/70 via-blue-100/40 to-purple-100/40 dark:from-slate-800 dark:via-slate-800 dark:to-slate-900 backdrop-blur-xl border border-white/60 dark:border-slate-700 rounded-[1.5rem] flex flex-col min-h-[450px] shadow-sm relative"
          >
            <div className="flex flex-col sm:flex-row items-stretch border-b border-slate-200/70 dark:border-slate-700 relative z-10">
              <div className="flex flex-1 flex-col justify-center gap-0.5 px-6 py-4">
                <h3 className="text-xl font-black text-slate-800 dark:text-white tracking-tight">
                  Dòng tiền tuần này
                </h3>
                <p className="text-xs text-slate-400 font-medium">
                  So sánh thu nhập và chi tiêu
                </p>
              </div>

              <div className="flex border-t sm:border-t-0 sm:border-l border-slate-200/70 dark:border-slate-700 divide-x divide-slate-200/70 dark:divide-slate-700">
                {[
                  { id: "thu", label: "Tiền thu", color: "#0EA5E9", total: totals.thu },
                  { id: "chi", label: "Tiền chi", color: "#F97316", total: totals.chi },
                  { id: "both", label: "So sánh", color: "#6366f1", total: null },
                ].map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => setActiveChart(item.id as "thu" | "chi" | "both")}
                    className={`relative flex flex-1 flex-col items-center justify-center gap-0 px-4 py-3 text-center transition-all min-w-[95px] ${
                      activeChart === item.id
                        ? "bg-white/70 dark:bg-slate-700/60"
                        : "hover:bg-white/40 dark:hover:bg-slate-700/30"
                    }`}
                  >
                    <span className="text-[11px] font-black uppercase tracking-wider text-slate-400 mb-1">
                      {item.label}
                    </span>
                    <span className="text-[14px] font-black leading-none text-slate-800 dark:text-white">
                      {item.id === "both" ? (
                        <span className="text-[11px] text-slate-400 font-extrabold uppercase">
                          Đối chiếu
                        </span>
                      ) : (
                        <>
                          {item.total?.toLocaleString("vi-VN")}
                          <span className="text-[10px] ml-0.5 font-bold text-slate-400">đ</span>
                        </>
                      )}
                    </span>
                    {activeChart === item.id && (
                      <motion.div
                        layoutId="dashboardBarActiveTab"
                        className="absolute bottom-0 left-0 right-0 h-1"
                        style={{ backgroundColor: item.color }}
                      />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 min-h-[280px] p-4 sm:p-6 relative z-10 min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={totals.barData}
                  barGap={4}
                  margin={{ top: 16, right: 16, left: 10, bottom: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#cbd5e1" opacity={0.4} />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#64748b", fontSize: 12, fontWeight: 700 }}
                    tickMargin={10}
                    height={36}
                  />
                  <YAxis
                    width={68}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#64748b", fontSize: 11, fontWeight: 600 }}
                    tickFormatter={formatCompactVnd}
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(148, 163, 184, 0.12)" }}
                    contentStyle={{
                      borderRadius: "12px",
                      border: "none",
                      boxShadow: "0 10px 15px -3px rgba(0,0,0,0.15)",
                      padding: "8px 12px",
                    }}
                    formatter={(value: number, name: string) => [
                      new Intl.NumberFormat("vi-VN").format(value) + " đ",
                      name === "thu" ? "Tiền thu" : "Tiền chi",
                    ]}
                  />
                  {(activeChart === "thu" || activeChart === "both") && (
                    <Bar
                      dataKey="thu"
                      fill="#0EA5E9"
                      radius={[6, 6, 0, 0]}
                      barSize={activeChart === "both" ? 14 : 22}
                      animationDuration={700}
                      name="thu"
                    />
                  )}
                  {(activeChart === "chi" || activeChart === "both") && (
                    <Bar
                      dataKey="chi"
                      fill="#F97316"
                      radius={[6, 6, 0, 0]}
                      barSize={activeChart === "both" ? 14 : 22}
                      animationDuration={700}
                      name="chi"
                    />
                  )}
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="px-6 pb-5 flex justify-between items-center">
              <div className="flex items-center gap-2 bg-white/70 dark:bg-slate-900 px-3 py-1 rounded-full border border-slate-200/70 dark:border-slate-700">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#0EA5E9] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#0EA5E9]"></span>
                </span>
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                  Cập nhật: {timeAgo}
                </span>
              </div>
              <button
                type="button"
                onClick={handleRefresh}
                className="p-1.5 text-slate-400 hover:text-[#0EA5E9] transition-all"
                title="Làm mới"
              >
                <FaSyncAlt size={12} />
              </button>
            </div>
          </motion.div>

          {/* BIỂU ĐỒ TRÒN CƠ CẤU DÒNG TIỀN */}
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-4 min-w-0 bg-gradient-to-r from-slate-100/70 via-blue-100/40 to-purple-100/40 dark:from-slate-800 dark:via-slate-800 dark:to-slate-900 backdrop-blur-xl border border-white/60 dark:border-slate-700 rounded-[1.5rem] p-6 flex flex-col min-h-[450px] shadow-sm relative"
          >
            <div className="flex items-start justify-between mb-2 relative z-10">
              <div>
                <h3 className="text-xl font-black text-slate-800 dark:text-white tracking-tight">
                  Cơ cấu dòng tiền
                </h3>
                <p className="text-xs text-slate-400 font-medium">Tỉ lệ Thu/Chi</p>
              </div>
              <div className="px-3 py-1.5 bg-orange-50 dark:bg-orange-950/50 rounded-xl border border-orange-100 dark:border-orange-900 flex items-center gap-2">
                <FaMoneyBillTrendUp className="text-orange-500" size={12} />
                <span className="text-[10px] font-black text-orange-600 dark:text-orange-400 uppercase">
                  Phân tích
                </span>
              </div>
            </div>

            <div className="flex-1 relative flex items-center justify-center min-h-[260px] z-10 min-w-0">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none z-10">
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">
                  Tổng
                </p>
                <p className="text-2xl font-black text-slate-800 dark:text-white">
                  {totals.thu + totals.chi > 0 ? "100%" : "0%"}
                </p>
              </div>

              {trendLoading ? (
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#0EA5E9]"></div>
              ) : totals.thu + totals.chi === 0 ? (
                <div className="w-44 h-44 rounded-full border-[18px] border-slate-200 dark:border-slate-700"></div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Tooltip
                      contentStyle={{
                        borderRadius: "16px",
                        border: "none",
                        boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)",
                        padding: "10px 14px",
                      }}
                      formatter={(value: number) => [`${value.toLocaleString("vi-VN")} đ`, "Số tiền"]}
                    />
                    <Pie
                      data={[
                        { name: "Thu nhập", value: totals.thu || 0 },
                        { name: "Chi tiêu", value: totals.chi || 0 },
                      ]}
                      cx="50%"
                      cy="50%"
                      innerRadius="55%"
                      outerRadius="82%"
                      paddingAngle={0}
                      dataKey="value"
                      stroke="#fff"
                      strokeWidth={2}
                      startAngle={90}
                      endAngle={450}
                    >
                      <Cell fill="#0EA5E9" />
                      <Cell fill="#F97316" />
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="mt-4 pt-4 border-t border-slate-200/70 dark:border-slate-700 flex items-center justify-center gap-10">
              <div className="flex flex-col items-center">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-2.5 h-2.5 bg-[#0EA5E9] rounded-full"></div>
                  <span className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Thu nhập
                  </span>
                </div>
                <span className="text-sm font-black text-slate-800 dark:text-white">
                  {totals.percentThu}%
                </span>
              </div>
              <div className="w-px h-8 bg-slate-200 dark:bg-slate-700"></div>
              <div className="flex flex-col items-center">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-2.5 h-2.5 bg-[#F97316] rounded-full"></div>
                  <span className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Chi tiêu
                  </span>
                </div>
                <span className="text-sm font-black text-slate-800 dark:text-white">
                  {totals.percentChi}%
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Recent Transactions & Category Breakdown & AI Prediction */}
      <div className="flex flex-col gap-8 w-full min-w-0">
        {/* Recent Transactions */}
        <div className="bg-white/80 dark:bg-slate-800 backdrop-blur-md border border-slate-200/60 dark:border-slate-700 rounded-[2rem] p-6 sm:p-8 shadow-sm w-full min-w-0">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white tracking-tight">
              Giao dịch gần đây
            </h2>
            <button
              type="button"
              onClick={() => navigate("/transactions")}
              className="text-xs font-bold text-[#0EA5E9] hover:underline"
            >
              Xem tất cả →
            </button>
          </div>

          {recentLoading ? (
            <div className="flex items-center justify-center h-48">
              <span className="loading loading-spinner loading-lg text-[#0EA5E9]"></span>
            </div>
          ) : (recentTransactions || []).length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-center">
              <FaInbox className="text-5xl mb-3 text-slate-200 dark:text-slate-600" />
              <p className="text-slate-500 dark:text-slate-400 font-medium">
                Chưa có giao dịch nào
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table table-zebra w-full">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-700">
                    <th className="bg-transparent text-slate-400 font-bold uppercase text-[11px]">
                      Ngày
                    </th>
                    <th className="bg-transparent text-slate-400 font-bold uppercase text-[11px]">
                      Danh mục
                    </th>
                    <th className="bg-transparent text-slate-400 font-bold uppercase text-[11px]">
                      Số tiền
                    </th>
                    <th className="bg-transparent text-slate-400 font-bold uppercase text-[11px]">
                      Ghi chú
                    </th>
                    <th className="bg-transparent text-slate-400 font-bold uppercase text-[11px]">
                      Hóa đơn
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {(recentTransactions || []).slice(0, 5).map((transaction) => {
                    const isIncome =
                      (transaction.category?.type || "").trim().toLowerCase() === "income";
                    const receiptUrl = resolveMediaUrl(transaction.receiptImage);
                    return (
                      <tr
                        key={transaction.id}
                        className="hover:bg-slate-50/50 dark:hover:bg-slate-700/30 transition-colors border-b border-slate-100 dark:border-slate-700/50"
                      >
                        <td className="text-sm text-slate-600 dark:text-slate-300 whitespace-nowrap">
                          {format(parseISO(transaction.transactionDate), "dd/MM/yyyy")}
                        </td>
                        <td>
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-8 h-8 rounded-lg flex items-center justify-center shadow-sm flex-shrink-0 border ${
                                isIncome
                                  ? "bg-green-50 dark:bg-green-950/40 border-green-200 dark:border-green-800 text-green-600"
                                  : "bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800 text-red-600"
                              }`}
                            >
                              <CategoryIcon icon={transaction.category?.icon} className="w-4 h-4" />
                            </div>
                            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                              {transaction.category?.name}
                            </span>
                          </div>
                        </td>
                        <td>
                          <span
                            className={`font-bold text-base whitespace-nowrap ${
                              isIncome
                                ? "text-green-600 dark:text-green-400"
                                : "text-red-600 dark:text-red-400"
                            }`}
                          >
                            {isIncome ? "+" : "-"}
                            {transaction.amount.toLocaleString("vi-VN")} đ
                          </span>
                        </td>
                        <td className="text-sm text-slate-400 max-w-[240px] truncate italic">
                          {transaction.note || "-"}
                        </td>
                        <td>
                          {receiptUrl ? (
                            <a
                              href={receiptUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[#0EA5E9] hover:text-[#0284C7]"
                            >
                              <FaImage size={16} />
                            </a>
                          ) : (
                            <span className="text-slate-300 dark:text-slate-600">-</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* CHI TIÊU THEO DANH MỤC */}
        <div className="bg-white/80 dark:bg-slate-800 backdrop-blur-md border border-slate-200/60 dark:border-slate-700 rounded-[2rem] p-6 shadow-sm w-full min-w-0">
          <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-6 bg-[#0EA5E9] rounded-full"></span>
              <h2 className="text-xl font-bold text-slate-800 dark:text-white">
                Chi tiêu theo danh mục
              </h2>
            </div>

            <div className="dropdown dropdown-end group">
              <div
                tabIndex={0}
                role="button"
                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-medium text-slate-600 dark:text-slate-200 hover:border-[#0EA5E9] transition-all cursor-pointer text-sm shadow-sm"
              >
                <span className="text-slate-400">
                  {dateRange === "week" && <FaCalendarDay size={14} />}
                  {dateRange === "month" && <FaCalendarWeek size={14} />}
                  {dateRange === "year" && <FaCalendarCheck size={14} />}
                  {dateRange === "all" && <FaClockRotateLeft size={14} />}
                </span>
                <span className="min-w-[70px]">
                  {dateRange === "week"
                    ? "Tuần này"
                    : dateRange === "month"
                    ? "Tháng này"
                    : dateRange === "year"
                    ? "Năm nay"
                    : "Tất cả"}
                </span>
                <FaChevronDown size={10} className="text-slate-400" />
              </div>

              <ul
                tabIndex={0}
                className="dropdown-content z-30 menu p-2 shadow-2xl bg-white dark:bg-slate-800 rounded-2xl w-[160px] mt-2 border border-slate-100 dark:border-slate-700 flex flex-col gap-1"
              >
                {[
                  { id: "week", label: "Tuần này", icon: <FaCalendarDay /> },
                  { id: "month", label: "Tháng này", icon: <FaCalendarWeek /> },
                  { id: "year", label: "Năm nay", icon: <FaCalendarCheck /> },
                  { id: "all", label: "Tất cả", icon: <FaClockRotateLeft /> },
                ].map((option) => (
                  <li key={option.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setDateRange(option.id as "week" | "month" | "year" | "all");
                        if (document.activeElement instanceof HTMLElement) {
                          document.activeElement.blur();
                        }
                      }}
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                        dateRange === option.id
                          ? "bg-[#0EA5E9]/10 text-[#0EA5E9] font-bold"
                          : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
                      }`}
                    >
                      <span>{option.icon}</span>
                      {option.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="w-full min-w-0">
            <CategoryPieChart data={pieChartData || []} loading={categoryLoading} />
          </div>

          {totalInRange > 0 && (
            <div className="mt-4 pt-4 border-t border-dashed border-slate-200 dark:border-slate-700 text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Tổng chi:{" "}
                <span className="font-bold text-[#0EA5E9] text-xl ml-1">
                  {formatCurrency(totalInRange)}
                </span>
              </p>
            </div>
          )}
        </div>

        {/* AI Prediction */}
        <div className="w-full min-w-0">
          <AiPredictionCard data={aiPrediction || null} loading={aiLoading} />
        </div>
      </div>

      {/* Cân đối chi tiêu tháng này & Gợi ý tiết kiệm */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Cân đối chi tiêu tháng này */}
        <div className="bg-white dark:bg-slate-800 rounded-[1.75rem] border border-slate-200/70 dark:border-slate-700 shadow-sm p-5 sm:p-7 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-start justify-between gap-3 mb-5">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-sky-50 dark:bg-sky-900/40 border border-sky-200 dark:border-sky-800 flex items-center justify-center text-[#0EA5E9] shrink-0">
                  <FaScaleBalanced className="text-lg" />
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-slate-800 dark:text-white tracking-tight">
                    Cân đối chi tiêu tháng này
                  </h2>
                  <p className="text-xs text-slate-400">
                    Theo dõi tỷ lệ chi tiêu thực tế trên tổng thu nhập
                  </p>
                </div>
              </div>

              <span
                className={`px-3 py-1 rounded-full text-[11px] font-bold border shrink-0 ${
                  monthlyIncome === 0 && monthlyExpense > 0
                    ? "bg-amber-50 dark:bg-amber-950/50 text-amber-600 border-amber-200 dark:border-amber-800"
                    : rawSpendRatio > 100
                    ? "bg-rose-50 dark:bg-rose-950/50 text-rose-600 border-rose-200 dark:border-rose-800"
                    : rawSpendRatio > 80
                    ? "bg-amber-50 dark:bg-amber-950/50 text-amber-600 border-amber-200 dark:border-amber-800"
                    : "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 border-emerald-200 dark:border-emerald-800"
                }`}
              >
                {monthlyIncome === 0 && monthlyExpense > 0
                  ? "Chưa có thu nhập"
                  : rawSpendRatio > 100
                  ? "Thâm hụt ngân sách"
                  : rawSpendRatio > 80
                  ? "Sắp chạm ngưỡng"
                  : "Cân đối tốt"}
              </span>
            </div>

            {/* 3 số liệu cốt lõi */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
              <div className="p-3.5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900">
                <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Thu nhập tháng
                </p>
                <p className="text-base sm:text-lg font-black text-slate-800 dark:text-white mt-1 truncate">
                  {formatCurrency(monthlyIncome)}
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/70 dark:border-rose-900">
                <p className="text-[11px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                  Đã chi tháng này
                </p>
                <p className="text-base sm:text-lg font-black text-slate-800 dark:text-white mt-1 truncate">
                  {formatCurrency(monthlyExpense)}
                </p>
              </div>
              <div
                className={`p-3.5 rounded-2xl border ${
                  monthlyNetBalance >= 0
                    ? "bg-sky-50/70 dark:bg-sky-950/30 border-sky-200/70 dark:border-sky-900"
                    : "bg-red-50/80 dark:bg-red-950/40 border-red-200 dark:border-red-900"
                }`}
              >
                <p
                  className={`text-[11px] font-bold uppercase tracking-wider ${
                    monthlyNetBalance >= 0
                      ? "text-[#0EA5E9]"
                      : "text-red-600 dark:text-red-400"
                  }`}
                >
                  {monthlyNetBalance >= 0 ? "Còn lại (Dư)" : "Vượt chi (Âm)"}
                </p>
                <p
                  className={`text-base sm:text-lg font-black mt-1 truncate ${
                    monthlyNetBalance >= 0
                      ? "text-slate-800 dark:text-white"
                      : "text-red-600 dark:text-red-400"
                  }`}
                >
                  {monthlyNetBalance >= 0 ? "+" : ""}
                  {formatCurrency(monthlyNetBalance)}
                </p>
              </div>
            </div>

            {/* Progress bar chi tiết */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <span className="font-semibold text-slate-600 dark:text-slate-300">
                  Tỷ lệ Đã chi / Thu nhập
                </span>
                <span
                  className={`font-black ${
                    rawSpendRatio > 100
                      ? "text-red-500"
                      : rawSpendRatio > 80
                      ? "text-amber-500"
                      : "text-[#0EA5E9]"
                  }`}
                >
                  {monthlyIncome > 0 ? `${rawSpendRatio.toFixed(1)}%` : monthlyExpense > 0 ? "Chưa có thu nhập" : "0%"}
                </span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-3.5 overflow-hidden relative">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    rawSpendRatio > 95
                      ? "bg-gradient-to-r from-rose-500 to-red-600"
                      : rawSpendRatio > 75
                      ? "bg-gradient-to-r from-amber-400 to-orange-500"
                      : "bg-gradient-to-r from-[#0EA5E9] to-[#00C4B4]"
                  }`}
                  style={{ width: `${spendRatioBar}%` }}
                />
              </div>
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>0%</span>
                <span>Mức an toàn (≤ 80%)</span>
                <span>100%</span>
              </div>
            </div>
          </div>

          {/* Tốc độ chi tiêu & Ước tính cuối tháng */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-slate-100 dark:border-slate-700 text-xs">
            <div className="bg-slate-50 dark:bg-slate-900/60 rounded-xl p-3">
              <span className="text-slate-400 block">Tỷ lệ tiết kiệm</span>
              <span
                className={`font-extrabold text-sm mt-0.5 block ${
                  savingsRate >= 20
                    ? "text-emerald-600"
                    : savingsRate > 0
                    ? "text-amber-500"
                    : "text-rose-500"
                }`}
              >
                {monthlyIncome > 0 ? `${savingsRate.toFixed(1)}%` : "0%"}
              </span>
            </div>
            <div className="bg-slate-50 dark:bg-slate-900/60 rounded-xl p-3">
              <span className="text-slate-400 block">Chi trung bình/ngày</span>
              <span className="font-extrabold text-sm text-slate-800 dark:text-white mt-0.5 block">
                {formatCurrency(dailyAvgSpend)}
              </span>
            </div>
            <div className="bg-slate-50 dark:bg-slate-900/60 rounded-xl p-3">
              <span className="text-slate-400 block">Ước tính cả tháng</span>
              <span className="font-extrabold text-sm text-slate-800 dark:text-white mt-0.5 block">
                {formatCurrency(projectedMonthEndExpense)}
              </span>
            </div>
          </div>
        </div>

        {/* Gợi ý tiết kiệm thông minh */}
        <div className="bg-white dark:bg-slate-800 rounded-[1.75rem] border border-slate-200/70 dark:border-slate-700 shadow-sm p-5 sm:p-7 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-start justify-between gap-3 mb-5">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-800 flex items-center justify-center text-amber-500 shrink-0">
                  <FaPiggyBank className="text-lg" />
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-slate-800 dark:text-white tracking-tight">
                    Gợi ý tiết kiệm
                  </h2>
                  <p className="text-xs text-slate-400">
                    Đề xuất hành động cụ thể theo số liệu tháng này
                  </p>
                </div>
              </div>
              {monthlyIncome > 0 && (
                <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-teal-50 dark:bg-teal-950/50 text-teal-600 dark:text-teal-400 border border-teal-200 dark:border-teal-800 shrink-0">
                  Mục tiêu 20%
                </span>
              )}
            </div>

            <div className="space-y-3">
              {/* 1. Mục tiêu tiết kiệm 20% thu nhập */}
              {monthlyIncome > 0 ? (
                <div
                  className={`p-3.5 rounded-2xl border flex items-start gap-3 ${
                    monthlyNetBalance >= targetSavings20
                      ? "bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800"
                      : "bg-sky-50/70 dark:bg-sky-950/30 border-sky-200 dark:border-sky-800"
                  }`}
                >
                  <FaCircleCheck
                    className={`mt-0.5 shrink-0 ${
                      monthlyNetBalance >= targetSavings20 ? "text-emerald-500" : "text-[#0EA5E9]"
                    }`}
                  />
                  <div className="text-xs space-y-1 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-1 font-bold text-slate-800 dark:text-white">
                      <span>Mục tiêu tiết kiệm tháng (20% thu nhập)</span>
                      <span className="text-[#0EA5E9]">{formatCurrency(targetSavings20)}</span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                      {monthlyNetBalance >= targetSavings20 ? (
                        <>
                          Tuyệt vời! Bạn đang giữ lại{" "}
                          <strong className="text-emerald-600">
                            {formatCurrency(monthlyNetBalance)}
                          </strong>
                          , vượt mục tiêu{" "}
                          <strong>{formatCurrency(monthlyNetBalance - targetSavings20)}</strong>.
                        </>
                      ) : (
                        <>
                          Hiện tại bạn còn dư{" "}
                          <strong>{formatCurrency(Math.max(0, monthlyNetBalance))}</strong>, cần tiết kiệm/cắt giảm thêm{" "}
                          <strong className="text-rose-600">
                            {formatCurrency(targetSavings20 - monthlyNetBalance)}
                          </strong>{" "}
                          để đạt mốc 20%.
                        </>
                      )}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
                  Hãy thêm giao dịch <strong>Thu nhập</strong> tháng này để hệ thống tính hạn mức tiết kiệm 20% và mức chi an toàn mỗi ngày cho bạn.
                </div>
              )}

              {/* 2. Tối ưu danh mục chi nhiều nhất */}
              {topCategories && topCategories.length > 0 ? (
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 flex items-start gap-3">
                  <FaLightbulb className="text-amber-500 mt-0.5 shrink-0" />
                  <div className="text-xs space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-1 font-bold text-slate-800 dark:text-white">
                      <span>Tối ưu nhóm chi lớn nhất: {topCategories[0].name}</span>
                      <span className="text-rose-500">
                        {formatCurrency(topCategories[0].amount)} ({topCategories[0].percentage.toFixed(0)}%)
                      </span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                      Nếu cắt giảm <strong>15%</strong> chi tiêu cho <strong>{topCategories[0].name}</strong>
                      {topCategories[1] ? ` và ${topCategories[1].name} (${formatCurrency(topCategories[1].amount)})` : ""}, bạn sẽ tiết kiệm thêm khoảng{" "}
                      <strong className="text-emerald-600">
                        {formatCurrency(
                          (topCategories[0].amount + (topCategories[1]?.amount || 0)) * 0.15
                        )}
                      </strong>{" "}
                      mỗi tháng.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400">
                  Chưa có giao dịch chi tiêu trong khoảng thời gian này để phân tích danh mục cần tối ưu.
                </div>
              )}

              {/* 3. Hạn mức chi an toàn / Cảnh báo xu hướng */}
              {monthlyIncome > 0 && (
                <div
                  className={`p-3.5 rounded-2xl border flex items-start gap-3 ${
                    remainingSafeBudget > 0
                      ? "bg-teal-50/70 dark:bg-teal-950/30 border-teal-200 dark:border-teal-800"
                      : "bg-rose-50/80 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800"
                  }`}
                >
                  <FaTriangleExclamation
                    className={`mt-0.5 shrink-0 ${
                      remainingSafeBudget > 0 ? "text-teal-500" : "text-rose-500"
                    }`}
                  />
                  <div className="text-xs space-y-1 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-1 font-bold text-slate-800 dark:text-white">
                      <span>
                        {remainingSafeBudget > 0
                          ? `Hạn mức chi an toàn (${remainingDaysInMonth} ngày còn lại)`
                          : "Cảnh báo vượt ngưỡng ngân sách 80%"}
                      </span>
                      <span
                        className={
                          remainingSafeBudget > 0 ? "text-teal-600" : "text-rose-600"
                        }
                      >
                        {remainingSafeBudget > 0
                          ? `${formatCurrency(safeDailyBudget)}/ngày`
                          : `Vượt ${formatCurrency(Math.abs(remainingSafeBudget))}`}
                      </span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                      {remainingSafeBudget > 0 ? (
                        <>
                          Để đảm bảo giữ lại được 20% thu nhập, bạn còn{" "}
                          <strong>{formatCurrency(remainingSafeBudget)}</strong> để chi tiêu từ nay đến cuối tháng (trung bình tối đa{" "}
                          <strong>{formatCurrency(safeDailyBudget)}/ngày</strong>).
                        </>
                      ) : (
                        <>
                          Chi tiêu tháng này đã vượt quá 80% thu nhập là{" "}
                          <strong className="text-rose-600">
                            {formatCurrency(Math.abs(remainingSafeBudget))}
                          </strong>
                          . Nên tạm hoãn các khoản mua sắm chưa thiết yếu.
                        </>
                      )}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {aiPrediction && aiPrediction.trend === "TĂNG" && (
            <div className="pt-3 border-t border-slate-100 dark:border-slate-700 text-xs text-amber-600 dark:text-amber-400 flex items-center gap-2 font-medium">
              <FaTriangleExclamation className="shrink-0" />
              <span>
                Lưu ý: Chi tiêu đang tăng so với các tháng trước, AI dự báo tháng tới khoảng{" "}
                <strong>{formatCurrency(aiPrediction.predictedAmount)}</strong>.
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
