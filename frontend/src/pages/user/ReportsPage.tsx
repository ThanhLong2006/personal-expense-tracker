import React, { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import * as XLSX from "xlsx";
import toast from "react-hot-toast";
import {
  FaFileExport,
  FaCalendarCheck,
  FaTriangleExclamation,
  FaChartLine,
  FaPercent,
  FaFileExcel,
} from "react-icons/fa6";
import { getMonthlyStats } from "../../api/transactions";

interface MonthlyData {
  income: number;
  expense: number;
  balance: number;
  month: number;
}

interface ReportSummary {
  totalIncome: number;
  totalExpense: number;
  totalBalance: number;
  avgMonthlyIncome: number;
  avgMonthlyExpense: number;
  bestMonth: number;
  worstMonth: number;
}

const ReportsPage: React.FC = () => {
  const currentYear = new Date().getFullYear();
  const availableYears = useMemo(
    () => [currentYear - 3, currentYear - 2, currentYear - 1, currentYear],
    [currentYear]
  );

  const [year, setYear] = useState(currentYear);
  const [viewMode, setViewMode] = useState<"table" | "chart">("table");

  const { data: reportData, isLoading } = useQuery({
    queryKey: ["reports", year],
    queryFn: async () => {
      try {
        const statsData = await getMonthlyStats(`${year}-01-01`, `${year}-12-31`);

        const monthly: MonthlyData[] = Array(12)
          .fill(0)
          .map((_, idx) => ({
            income: 0,
            expense: 0,
            balance: 0,
            month: idx + 1,
          }));

        if (statsData && Array.isArray(statsData)) {
          statsData.forEach((d: { month: number; income: number; expense: number }) => {
            const mIdx = d.month - 1;
            if (mIdx >= 0 && mIdx < 12) {
              monthly[mIdx].income = Number(d.income || 0);
              monthly[mIdx].expense = Number(d.expense || 0);
            }
          });
        }

        monthly.forEach((m) => {
          m.balance = m.income - m.expense;
        });

        return monthly;
      } catch (error) {
        console.error("Error fetching report data:", error);
        return [];
      }
    },
  });

  const summary: ReportSummary = useMemo(() => {
    if (!reportData || reportData.length === 0) {
      return {
        totalIncome: 0,
        totalExpense: 0,
        totalBalance: 0,
        avgMonthlyIncome: 0,
        avgMonthlyExpense: 0,
        bestMonth: 1,
        worstMonth: 1,
      };
    }

    const totalIncome = reportData.reduce((sum, m) => sum + m.income, 0);
    const totalExpense = reportData.reduce((sum, m) => sum + m.expense, 0);
    const totalBalance = totalIncome - totalExpense;

    const monthsWithData = reportData.filter((m) => m.income > 0 || m.expense > 0);
    const avgMonthlyIncome =
      monthsWithData.length > 0 ? totalIncome / monthsWithData.length : 0;
    const avgMonthlyExpense =
      monthsWithData.length > 0 ? totalExpense / monthsWithData.length : 0;

    const bestMonth =
      reportData.reduce(
        (best, current, idx) => (current.balance > reportData[best].balance ? idx : best),
        0
      ) + 1;
    const worstMonth =
      reportData.reduce(
        (worst, current, idx) => (current.balance < reportData[worst].balance ? idx : worst),
        0
      ) + 1;

    return {
      totalIncome,
      totalExpense,
      totalBalance,
      avgMonthlyIncome,
      avgMonthlyExpense,
      bestMonth,
      worstMonth,
    };
  }, [reportData]);

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    }).format(val);

  const getMonthName = (month: number) => `Tháng ${month}`;

  const getFinancialStatus = (income: number, expense: number) => {
    if (income === 0 && expense === 0)
      return {
        text: "Không có dữ liệu",
        color: "text-slate-500 dark:text-slate-400",
        bg: "bg-slate-100 dark:bg-slate-700",
      };
    if (expense === 0)
      return { text: "Chỉ có thu nhập", color: "text-green-600", bg: "bg-green-100" };
    if (income === 0)
      return { text: "Chỉ có chi tiêu", color: "text-red-600", bg: "bg-red-100" };

    const ratio = expense / income;
    if (ratio > 1) return { text: "Thâm hụt", color: "text-red-600", bg: "bg-red-100" };
    if (ratio > 0.9) return { text: "Cảnh báo", color: "text-yellow-600", bg: "bg-yellow-100" };
    if (ratio > 0.7) return { text: "Ổn định", color: "text-blue-600", bg: "bg-blue-100" };
    return { text: "Tốt", color: "text-green-600", bg: "bg-green-100" };
  };

  const handleExportCsv = () => {
    if (!reportData || reportData.length === 0) return;
    const headers = ["Tháng", "Thu nhập", "Chi tiêu", "Số dư", "Trạng thái"];
    const csvContent = [
      headers.join(","),
      ...reportData.map((row) => {
        const status = getFinancialStatus(row.income, row.expense);
        return [`Tháng ${row.month}`, row.income, row.expense, row.balance, status.text].join(",");
      }),
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `bao-cao-tai-chinh-${year}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success("Đã xuất báo cáo CSV!");
  };

  const handleExportExcel = () => {
    if (!reportData || reportData.length === 0) return;
    const rows = reportData.map((row) => ({
      Tháng: `Tháng ${row.month}`,
      "Thu nhập": row.income,
      "Chi tiêu": row.expense,
      "Số dư": row.balance,
      "Trạng thái": getFinancialStatus(row.income, row.expense).text,
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, `BaoCao_${year}`);
    XLSX.writeFile(wb, `bao-cao-tai-chinh-${year}.xlsx`);
    toast.success("Đã xuất báo cáo Excel!");
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#00C4B4]"></div>
          <p className="text-slate-500">Đang tải báo cáo...</p>
        </div>
      </div>
    );
  }

  const maxChartAmount =
    reportData && reportData.length > 0
      ? Math.max(...reportData.map((m) => Math.max(m.income, m.expense)), 0)
      : 0;

  return (
    <div className="space-y-6 w-full min-w-0">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pt-2">
        <div>
          <h1 className="text-3xl font-bold mb-2 text-slate-800 dark:text-white tracking-tight">
            Báo cáo chi tiêu {year}
          </h1>
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00C4B4] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#00C4B4]"></span>
            </span>
            <span className="text-[13px] font-medium text-slate-400">
              Phân tích chi tiết tình hình chi tiêu theo từng tháng
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={handleExportExcel}
            disabled={!reportData || reportData.length === 0}
            className="btn btn-outline border-[#0EA5E9] text-[#0EA5E9] hover:bg-[#0EA5E9] hover:text-white hover:border-[#0EA5E9] gap-2"
          >
            <FaFileExcel size={14} />
            <span className="font-semibold">Excel</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={!reportData || reportData.length === 0}
            className="btn btn-outline border-[#0EA5E9] text-[#0EA5E9] hover:bg-[#0EA5E9] hover:text-white hover:border-[#0EA5E9] gap-2"
          >
            <FaFileExport size={14} />
            <span className="font-semibold">CSV</span>
          </button>

          {/* Year Selector */}
          <select
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="select bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold rounded-xl"
          >
            {availableYears.map((y) => (
              <option key={y} value={y}>
                Năm {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Insights */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-slate-800 dark:text-white">
          Thông tin chi tiết trong năm {year}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-xl p-4 hover:border-green-300 transition-all">
            <div className="flex items-center mb-3">
              <div className="w-10 h-10 rounded-lg border-2 border-green-200 flex items-center justify-center">
                <FaCalendarCheck className="text-green-600 text-lg" />
              </div>
              <span className="text-xs pl-3 font-bold text-green-600 uppercase tracking-wider">
                Tháng tốt nhất
              </span>
            </div>
            <div className="text-xl font-black text-slate-800 dark:text-white mb-1">
              {getMonthName(summary.bestMonth)}
            </div>
            <div className="text-xs text-slate-500">Số dư cao nhất</div>
          </div>

          <div className="bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-xl p-4 hover:border-orange-300 transition-all">
            <div className="flex items-center mb-3">
              <div className="w-10 h-10 rounded-lg border-2 border-orange-200 flex items-center justify-center">
                <FaTriangleExclamation className="text-orange-600 text-lg" />
              </div>
              <span className="text-xs pl-3 font-bold text-orange-600 uppercase tracking-wider">
                Cần cải thiện
              </span>
            </div>
            <div className="text-xl font-black text-slate-800 dark:text-white mb-1">
              {getMonthName(summary.worstMonth)}
            </div>
            <div className="text-xs text-slate-500">Cần chú ý cân đối</div>
          </div>

          <div className="bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-xl p-4 hover:border-blue-300 transition-all">
            <div className="flex items-center mb-3">
              <div className="w-10 h-10 rounded-lg border-2 border-blue-200 flex items-center justify-center">
                <FaChartLine className="text-blue-600 text-lg" />
              </div>
              <span className="text-xs pl-3 font-bold text-blue-600 uppercase tracking-wider">
                TB chi tiêu
              </span>
            </div>
            <div className="text-xl font-black text-slate-800 dark:text-white mb-1">
              {formatCurrency(summary.avgMonthlyExpense)}
            </div>
            <div className="text-xs text-slate-500">Trung bình/tháng</div>
          </div>

          <div className="bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-xl p-4 hover:border-purple-300 transition-all">
            <div className="flex items-center mb-3">
              <div className="w-10 h-10 rounded-lg border-2 border-purple-200 flex items-center justify-center">
                <FaPercent className="text-purple-600 text-lg" />
              </div>
              <span className="text-xs pl-3 font-bold text-purple-600 uppercase tracking-wider">
                Tỷ lệ tiết kiệm
              </span>
            </div>
            <div className="text-xl font-black text-slate-800 dark:text-white mb-1">
              {summary.totalIncome > 0
                ? `${((summary.totalBalance / summary.totalIncome) * 100).toFixed(1)}%`
                : "0%"}
            </div>
            <div className="text-xs text-slate-500">Hiệu quả tiết kiệm</div>
          </div>
        </div>
      </div>

      {/* View Mode Switcher */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <h2 className="text-lg font-semibold text-slate-800 dark:text-white">
          Chi tiết theo tháng
        </h2>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setViewMode("table")}
            className={`px-4 text-sm h-10 rounded-xl border-2 font-medium transition-all ${
              viewMode === "table"
                ? "border-[#0EA5E9] text-[#0EA5E9] bg-[#0EA5E9]/10"
                : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-[#0EA5E9]"
            }`}
          >
            Bảng
          </button>
          <button
            type="button"
            onClick={() => setViewMode("chart")}
            className={`px-4 text-sm h-10 rounded-xl border-2 font-medium transition-all ${
              viewMode === "chart"
                ? "border-[#0EA5E9] text-[#0EA5E9] bg-[#0EA5E9]/10"
                : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-[#0EA5E9]"
            }`}
          >
            Biểu đồ
          </button>
        </div>
      </div>

      {/* Table */}
      {viewMode === "table" && (
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
              <thead className="bg-slate-50 dark:bg-slate-900/60">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                    Tháng
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                    Thu nhập
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                    Chi tiêu
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                    Số dư
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                    Trạng thái
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {reportData?.map((monthData, idx) => {
                  const status = getFinancialStatus(monthData.income, monthData.expense);
                  return (
                    <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-700/30">
                      <td className="px-6 py-4 text-sm font-semibold text-slate-900 dark:text-white">
                        {getMonthName(monthData.month)}
                      </td>
                      <td className="px-6 py-4 text-sm text-green-600 dark:text-green-400 font-medium">
                        {formatCurrency(monthData.income)}
                      </td>
                      <td className="px-6 py-4 text-sm text-red-600 dark:text-red-400 font-medium">
                        {formatCurrency(monthData.expense)}
                      </td>
                      <td
                        className={`px-6 py-4 text-sm font-bold ${
                          monthData.balance >= 0
                            ? "text-green-600 dark:text-green-400"
                            : "text-red-600 dark:text-red-400"
                        }`}
                      >
                        {formatCurrency(monthData.balance)}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex px-2.5 py-1 text-xs font-semibold rounded-full ${status.bg} ${status.color}`}
                        >
                          {status.text}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Chart */}
      {viewMode === "chart" && (
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-6">
            Biểu đồ thu chi theo tháng
          </h3>
          <div className="space-y-4">
            {reportData?.map((monthData, idx) => {
              const incomeWidth =
                maxChartAmount > 0 ? (monthData.income / maxChartAmount) * 100 : 0;
              const expenseWidth =
                maxChartAmount > 0 ? (monthData.expense / maxChartAmount) * 100 : 0;

              return (
                <div key={idx} className="flex items-center gap-4">
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300 w-20 flex-shrink-0">
                    {getMonthName(monthData.month)}
                  </span>
                  <div className="flex-1 space-y-1.5 min-w-0">
                    <div className="flex items-center gap-3">
                      <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-2.5 overflow-hidden">
                        <div
                          className="bg-green-500 h-2.5 rounded-full transition-all duration-300"
                          style={{ width: `${incomeWidth}%` }}
                        />
                      </div>
                      <span className="text-xs text-green-600 dark:text-green-400 font-semibold w-28 text-right flex-shrink-0">
                        {formatCurrency(monthData.income)}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-2.5 overflow-hidden">
                        <div
                          className="bg-red-500 h-2.5 rounded-full transition-all duration-300"
                          style={{ width: `${expenseWidth}%` }}
                        />
                      </div>
                      <span className="text-xs text-red-600 dark:text-red-400 font-semibold w-28 text-right flex-shrink-0">
                        {formatCurrency(monthData.expense)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-6 flex items-center justify-center space-x-6 text-sm">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-slate-600 dark:text-slate-300">Thu nhập</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span className="text-slate-600 dark:text-slate-300">Chi tiêu</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportsPage;
