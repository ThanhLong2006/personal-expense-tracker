import React from "react";
import { FaMagnifyingGlass, FaFilter } from "react-icons/fa6";
import DatePicker from "../../../components/ui/DatePicker";
import CategorySelector, { CategoryOption } from "../../../components/categories/CategorySelector";
import { Filter } from "./types";

interface TransactionFilterProps {
  filters: Filter;
  setFilters: (filters: Filter) => void;
  showFilters: boolean;
  setShowFilters: (show: boolean) => void;
  quickFilter: string | null;
  applyQuickFilter: (filter: "today" | "week" | "month" | "year" | "all") => void;
  clearFilters: () => void;
  categories: CategoryOption[];
  activeFiltersCount: number;
}

const TransactionFilter: React.FC<TransactionFilterProps> = ({
  filters,
  setFilters,
  showFilters,
  setShowFilters,
  quickFilter,
  applyQuickFilter,
  clearFilters,
  categories,
  activeFiltersCount,
}) => {
  return (
    <>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center !mb-4 gap-4">
        <div className="flex items-center gap-3">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white">
            Lịch sử giao dịch
          </h3>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-none">
            <input
              type="text"
              placeholder="Tìm kiếm giao dịch..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              className="input input-sm bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-100 focus:border-[#00C4B4] focus:outline-none pl-9 pr-4 w-full sm:w-64"
            />
            <FaMagnifyingGlass
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              size={14}
            />
          </div>

          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            className={`btn btn-sm gap-2 transition-all duration-300 ${
              showFilters || activeFiltersCount > 0
                ? "bg-[#0EA5E9] text-white border-[#0EA5E9] hover:bg-[#0284C7]"
                : "bg-white dark:bg-slate-800 text-[#0EA5E9] border-[#0EA5E9]/40 hover:border-[#0EA5E9] hover:bg-sky-50 dark:hover:bg-sky-950/40"
            }`}
          >
            <FaFilter size={12} />
            <span className="text-sm font-semibold">
              Bộ lọc {activeFiltersCount > 0 ? `(${activeFiltersCount})` : ""}
            </span>
          </button>
        </div>
      </div>

      <div
        className={`transition-all duration-300 !mt-0 ease-in-out ${
          showFilters
            ? "max-h-[2000px] opacity-100 mb-6"
            : "max-h-0 opacity-0 overflow-hidden"
        }`}
      >
        <div className="card bg-white dark:bg-slate-800 shadow-xl border border-slate-100 dark:border-slate-700 rounded-2xl">
          <div className="card-body p-6">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100 dark:border-slate-700 flex-wrap gap-4">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-bold text-slate-600 dark:text-slate-300 tracking-wider mr-2">
                  Lọc nhanh:
                </span>
                {(["today", "week", "month", "year", "all"] as const).map((type) => (
                  <button
                    type="button"
                    key={type}
                    onClick={() => applyQuickFilter(type)}
                    className={`btn btn-sm px-4 font-medium ${
                      quickFilter === type
                        ? "bg-[#0EA5E9] text-white border-none hover:bg-[#0284C7]"
                        : "btn-ghost text-slate-600 dark:text-slate-300 hover:text-[#0EA5E9] hover:bg-sky-50 dark:hover:bg-sky-950/40"
                    }`}
                  >
                    {type === "today"
                      ? "Hôm nay"
                      : type === "week"
                      ? "Tuần này"
                      : type === "month"
                      ? "Tháng này"
                      : type === "year"
                      ? "Năm nay"
                      : "Tất cả"}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={clearFilters}
                className="btn btn-sm btn-ghost text-error hover:bg-error/10 font-medium"
              >
                Xóa bộ lọc
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-start">
              {/* Category Filter theo giao diện danh mục */}
              <div className="form-control w-full lg:col-span-2">
                <label className="label pb-1">
                  <span className="label-text font-semibold text-slate-700 dark:text-slate-200 text-sm">
                    Danh mục
                  </span>
                </label>
                <CategorySelector
                  categories={categories || []}
                  selectedId={filters.categoryId}
                  onSelect={(id) => setFilters({ ...filters, categoryId: id })}
                  allowNone
                  noneLabel="Tất cả danh mục"
                  allowCreate={false}
                  allowDelete={false}
                />
              </div>

              <div className="form-control w-full">
                <label className="label pb-1">
                  <span className="label-text font-semibold text-slate-700 dark:text-slate-200 text-sm">
                    Từ ngày
                  </span>
                </label>
                <DatePicker
                  value={filters.startDate || ""}
                  onChange={(v) => setFilters({ ...filters, startDate: v || null })}
                  placeholder="Bắt đầu"
                  className="input-sm"
                />
              </div>

              <div className="form-control w-full">
                <label className="label pb-1">
                  <span className="label-text font-semibold text-slate-700 dark:text-slate-200 text-sm">
                    Đến ngày
                  </span>
                </label>
                <DatePicker
                  value={filters.endDate || ""}
                  onChange={(v) => setFilters({ ...filters, endDate: v || null })}
                  placeholder="Kết thúc"
                  className="input-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="form-control w-full">
                  <label className="label pb-1">
                    <span className="label-text font-semibold text-slate-700 dark:text-slate-200 text-sm">
                      Giá từ
                    </span>
                  </label>
                  <input
                    type="number"
                    placeholder="0"
                    className="input input-sm bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100"
                    value={filters.minAmount || ""}
                    onChange={(e) =>
                      setFilters({
                        ...filters,
                        minAmount: e.target.value ? Number(e.target.value) : null,
                      })
                    }
                  />
                </div>

                <div className="form-control w-full">
                  <label className="label pb-1">
                    <span className="label-text font-semibold text-slate-700 dark:text-slate-200 text-sm">
                      Giá đến
                    </span>
                  </label>
                  <input
                    type="number"
                    placeholder="∞"
                    className="input input-sm bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100"
                    value={filters.maxAmount || ""}
                    onChange={(e) =>
                      setFilters({
                        ...filters,
                        maxAmount: e.target.value ? Number(e.target.value) : null,
                      })
                    }
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default TransactionFilter;
