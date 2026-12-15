import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import {
  FaRobot,
  FaArrowTrendUp,
  FaArrowTrendDown,
  FaMinus,
  FaCircleInfo,
  FaChartColumn,
  FaCalculator,
  FaShieldHalved,
  FaChevronDown,
  FaChevronUp,
} from "react-icons/fa6";

export interface MonthlyHistoryPoint {
  month: string;
  amount: number;
  isCurrent?: boolean;
}

export interface AiPredictionData {
  predictedAmount: number;
  emaPrediction: number;
  linearRegressionPrediction: number;
  averageMonthly: number;
  currentMonthExpense: number;
  confidence: number;
  sampleMonths: number;
  message: string;
  trend: "TĂNG" | "GIẢM" | "ỔN_ĐỊNH" | "KHÔNG_XÁC_ĐỊNH";
  monthlyHistory: MonthlyHistoryPoint[];
}

interface AiPredictionCardProps {
  data: AiPredictionData | null;
  loading?: boolean;
}

const AiPredictionCard = ({ data, loading = false }: AiPredictionCardProps) => {
  const [showFormula, setShowFormula] = useState(true);

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    }).format(Math.round(value || 0));

  const formatCompact = (value: number) => {
    const abs = Math.abs(value);
    if (abs >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1)} Tỷ`;
    if (abs >= 1_000_000) return `${(value / 1_000_000).toFixed(1)} Tr`;
    if (abs >= 1_000) return `${Math.round(value / 1_000)} K`;
    return `${Math.round(value)}`;
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-[1.75rem] border border-slate-200/70 dark:border-slate-700 p-6 shadow-sm">
        <div className="flex items-center justify-center h-64">
          <span className="loading loading-spinner loading-lg text-[#0EA5E9]"></span>
        </div>
      </div>
    );
  }

  if (!data || data.sampleMonths === 0) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-[1.75rem] border border-slate-200/70 dark:border-slate-700 p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-11 h-11 rounded-2xl bg-sky-50 dark:bg-sky-900/40 border border-sky-200 dark:border-sky-800 flex items-center justify-center text-[#0EA5E9]">
            <FaRobot className="text-xl" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-white">
              AI Dự đoán chi tiêu tháng tới
            </h2>
            <p className="text-xs text-slate-400">Phân tích chuỗi thời gian EMA &amp; Hồi quy tuyến tính</p>
          </div>
        </div>
        <div className="text-center py-10 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700">
          <p className="text-slate-600 dark:text-slate-300 font-semibold">
            Chưa có đủ dữ liệu chi tiêu để AI dự đoán
          </p>
          <p className="text-xs text-slate-400 mt-1.5 max-w-md mx-auto">
            Hãy ghi chép các khoản chi tiêu của bạn. Hệ thống sẽ phân tích tối đa 6 tháng gần nhất để đưa ra dự báo chính xác và minh bạch.
          </p>
        </div>
      </div>
    );
  }

  const trendConfig = {
    TĂNG: {
      label: "Xu hướng tăng",
      badgeClass: "bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-800",
      icon: <FaArrowTrendUp />,
    },
    GIẢM: {
      label: "Xu hướng giảm",
      badgeClass: "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800",
      icon: <FaArrowTrendDown />,
    },
    ỔN_ĐỊNH: {
      label: "Chi tiêu ổn định",
      badgeClass: "bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400 border-sky-200 dark:border-sky-800",
      icon: <FaMinus />,
    },
    KHÔNG_XÁC_ĐỊNH: {
      label: "Đang theo dõi",
      badgeClass: "bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700",
      icon: <FaCircleInfo />,
    },
  }[data.trend || "KHÔNG_XÁC_ĐỊNH"];

  const confidencePercent = Math.round((data.confidence || 0) * 100);
  const diffFromCurrent =
    data.currentMonthExpense > 0
      ? ((data.predictedAmount - data.currentMonthExpense) / data.currentMonthExpense) * 100
      : 0;

  const maxHistoryAmount = Math.max(
    data.predictedAmount,
    ...(data.monthlyHistory || []).map((h) => h.amount),
    1
  );

  const isEnoughForHybrid = data.sampleMonths >= 3;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-slate-800 rounded-[1.75rem] border border-slate-200/70 dark:border-slate-700 shadow-sm overflow-hidden"
    >
      {/* Top Executive Header */}
      <div className="p-5 sm:p-7 bg-gradient-to-r from-sky-50/80 via-indigo-50/40 to-teal-50/60 dark:from-slate-800 dark:via-slate-800/90 dark:to-slate-900 border-b border-slate-100 dark:border-slate-700">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#0EA5E9] to-[#00C4B4] text-white flex items-center justify-center shadow-lg shadow-sky-500/20 shrink-0">
              <FaRobot className="text-xl" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-800 dark:text-white tracking-tight">
                  AI Dự đoán chi tiêu tháng tới
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#0EA5E9]/10 text-[#0EA5E9] border border-[#0EA5E9]/20">
                  {data.sampleMonths} tháng dữ liệu
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {data.message}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-center">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border ${trendConfig.badgeClass}`}
            >
              {trendConfig.icon}
              {trendConfig.label}
            </span>
            <button
              type="button"
              onClick={() => setShowFormula((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-300 border border-sky-200 dark:border-sky-800 hover:bg-sky-100 transition-colors shadow-sm"
            >
              {showFormula ? (
                <>
                  Thu gọn <FaChevronUp size={10} />
                </>
              ) : (
                <>
                  Cách tính <FaChevronDown size={10} />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Main KPI Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
          {/* Predicted Amount */}
          <div className="sm:col-span-1 bg-white dark:bg-slate-900/80 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-700 shadow-sm">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Dự kiến tháng tới
            </p>
            <p className="text-2xl sm:text-3xl font-black text-[#0EA5E9] mt-1 tracking-tight">
              {formatCurrency(data.predictedAmount)}
            </p>
            {data.currentMonthExpense > 0 && (
              <p className="text-xs mt-1.5 font-medium text-slate-500 dark:text-slate-400">
                So với tháng này:{" "}
                <span
                  className={`font-bold ${
                    diffFromCurrent > 3
                      ? "text-rose-500"
                      : diffFromCurrent < -3
                      ? "text-emerald-500"
                      : "text-sky-500"
                  }`}
                >
                  {diffFromCurrent >= 0 ? "+" : ""}
                  {diffFromCurrent.toFixed(1)}%
                </span>
              </p>
            )}
          </div>

          {/* Historical Average vs Current */}
          <div className="bg-white dark:bg-slate-900/80 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-700 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Trung bình {data.sampleMonths} tháng
              </span>
              <FaChartColumn className="text-indigo-400 text-sm" />
            </div>
            <p className="text-xl font-extrabold text-slate-800 dark:text-white mt-1">
              {formatCurrency(data.averageMonthly)}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Tháng này đã chi:{" "}
              <strong className="text-slate-700 dark:text-slate-200">
                {formatCurrency(data.currentMonthExpense)}
              </strong>
            </p>
          </div>

          {/* Confidence Meter */}
          <div className="bg-white dark:bg-slate-900/80 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-700 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Độ tin cậy mô hình
              </span>
              <FaShieldHalved
                className={`text-sm ${
                  confidencePercent >= 70
                    ? "text-emerald-500"
                    : confidencePercent >= 45
                    ? "text-amber-500"
                    : "text-rose-500"
                }`}
              />
            </div>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-xl font-extrabold text-slate-800 dark:text-white">
                {confidencePercent}%
              </span>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                ({confidencePercent >= 70 ? "Cao" : confidencePercent >= 45 ? "Trung bình" : "Tham khảo"})
              </span>
            </div>
            <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 mt-2 overflow-hidden">
              <div
                className={`h-2 rounded-full transition-all duration-500 ${
                  confidencePercent >= 70
                    ? "bg-emerald-500"
                    : confidencePercent >= 45
                    ? "bg-amber-500"
                    : "bg-rose-500"
                }`}
                style={{ width: `${confidencePercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Transparent Calculation & Reasoning Section */}
      <AnimatePresence initial={false}>
        {showFormula && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="p-5 sm:p-7 space-y-6 bg-white dark:bg-slate-800"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left: Monthly Data Used */}
              <div className="lg:col-span-6 bg-slate-50 dark:bg-slate-900/60 rounded-2xl p-4 sm:p-5 border border-slate-100 dark:border-slate-700">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <FaChartColumn className="text-[#0EA5E9]" />
                    <h3 className="text-sm font-bold text-slate-800 dark:text-white">
                      1. Dữ liệu chi tiêu 6 tháng đầu vào
                    </h3>
                  </div>
                  <span className="text-[11px] font-semibold text-slate-400">
                    Đơn vị: VNĐ
                  </span>
                </div>

                <div className="space-y-2.5">
                  {(data.monthlyHistory || []).map((item) => {
                    const widthPct = Math.max(
                      item.amount > 0 ? 4 : 0,
                      Math.round((item.amount / maxHistoryAmount) * 100)
                    );
                    return (
                      <div key={item.month} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span
                            className={`font-semibold ${
                              item.isCurrent
                                ? "text-[#0EA5E9]"
                                : "text-slate-600 dark:text-slate-300"
                            }`}
                          >
                            Tháng {item.month} {item.isCurrent ? "(hiện tại)" : ""}
                          </span>
                          <span className="font-bold text-slate-800 dark:text-slate-100">
                            {formatCurrency(item.amount)}
                          </span>
                        </div>
                        <div className="w-full h-2.5 bg-slate-200/70 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              item.isCurrent ? "bg-[#0EA5E9]" : "bg-slate-400 dark:bg-slate-600"
                            }`}
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}

                  {/* Projected next month bar */}
                  <div className="pt-2 mt-2 border-t border-dashed border-slate-200 dark:border-slate-700 space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#00C4B4]">
                        Dự báo tháng tới (AI)
                      </span>
                      <span className="font-black text-[#00C4B4]">
                        {formatCurrency(data.predictedAmount)}
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-200/70 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#0EA5E9] to-[#00C4B4]"
                        style={{
                          width: `${Math.max(
                            4,
                            Math.round((data.predictedAmount / maxHistoryAmount) * 100)
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Step-by-step Formula Breakdown */}
              <div className="lg:col-span-6 bg-slate-50 dark:bg-slate-900/60 rounded-2xl p-4 sm:p-5 border border-slate-100 dark:border-slate-700 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <FaCalculator className="text-[#00C4B4]" />
                    <h3 className="text-sm font-bold text-slate-800 dark:text-white">
                      2. Vì sao AI tính ra {formatCompact(data.predictedAmount)}?
                    </h3>
                  </div>

                  {isEnoughForHybrid ? (
                    <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300">
                      <div className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700">
                        <div className="flex items-center justify-between font-bold text-slate-800 dark:text-white">
                          <span>Bước 1: Trung bình trượt hàm mũ (EMA, trọng số 60%)</span>
                          <span className="text-[#0EA5E9]">{formatCurrency(data.emaPrediction)}</span>
                        </div>
                        <p className="text-slate-500 dark:text-slate-400 mt-1">
                          Ưu tiên mức chi tiêu các tháng gần đây nhất (hệ số α = 0.3) để phản ánh thói quen chi tiêu hiện tại.
                        </p>
                      </div>

                      <div className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700">
                        <div className="flex items-center justify-between font-bold text-slate-800 dark:text-white">
                          <span>Bước 2: Hồi quy tuyến tính (Trend, trọng số 40%)</span>
                          <span className="text-indigo-500">{formatCurrency(data.linearRegressionPrediction)}</span>
                        </div>
                        <p className="text-slate-500 dark:text-slate-400 mt-1">
                          Phân tích đường xu hướng tăng/giảm qua {data.sampleMonths} tháng để ước lượng mức thay đổi ở tháng kế tiếp.
                        </p>
                      </div>

                      <div className="p-3 rounded-xl bg-sky-50/80 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800">
                        <p className="font-bold text-slate-800 dark:text-white">
                          Bước 3: Kết hợp công thức chuẩn
                        </p>
                        <p className="mt-1 font-mono text-[11px] text-sky-700 dark:text-sky-300 break-words">
                          60% × {formatCurrency(data.emaPrediction)} + 40% ×{" "}
                          {formatCurrency(data.linearRegressionPrediction)} ={" "}
                          <strong>{formatCurrency(data.predictedAmount)}</strong>
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300">
                      <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
                        <p className="font-bold text-amber-800 dark:text-amber-300">
                          Chưa đủ 3 tháng có giao dịch chi tiêu
                        </p>
                        <p className="mt-1 text-amber-700 dark:text-amber-400">
                          Hiện chỉ có <strong>{data.sampleMonths} tháng</strong> phát sinh chi tiêu, nên AI tạm lấy mức chi trung bình hiện có ({formatCurrency(data.averageMonthly)}) làm dự báo. Khi có từ 3 tháng trở lên, mô hình sẽ tự động kích hoạt kết hợp 60% EMA + 40% Hồi quy tuyến tính.
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="text-[11px] text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200 dark:border-slate-700 flex items-start gap-2">
                  <FaCircleInfo className="text-[#0EA5E9] mt-0.5 shrink-0" />
                  <span>
                    <strong>Cách tính độ tin cậy ({confidencePercent}%):</strong> Dựa trên độ ổn định (hệ số biến thiên CV = Độ lệch chuẩn / Trung bình) giữa các tháng. Chi tiêu càng đều đặn qua các tháng thì độ tin cậy càng cao.
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default AiPredictionCard;
