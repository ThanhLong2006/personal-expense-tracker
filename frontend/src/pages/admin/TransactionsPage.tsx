import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { enUS, vi } from "date-fns/locale";
import { Link } from "react-router-dom";
import {
  FaSearch,
  FaCalendarAlt,
  FaUser,
  FaEye,
  FaArrowUp,
  FaArrowDown,
  FaFileInvoice,
  FaCalculator,
} from "react-icons/fa";
import {
  getAllTransactions,
  getUsers,
  type Transaction,
  type User,
} from "../../api/admin";
import CategoryIcon from "../../components/categories/CategoryIcon";

const AdminTransactionsPage = () => {
  const { t, i18n } = useTranslation();
  const numberLocale = i18n.language.startsWith("en") ? "en-US" : "vi-VN";
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(20);
  const [search, setSearch] = useState("");
  const [userId, setUserId] = useState<number | null>(null);
  const [typeFilter, setTypeFilter] = useState<"ALL" | "income" | "expense">("ALL");
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");

  const { data: usersData } = useQuery({
    queryKey: ["admin", "users", "all"],
    queryFn: async () => {
      const response = await getUsers({ size: 1000 });
      return response.data?.content || [];
    },
  });

  const { data: transactionsData, isLoading, error } = useQuery({
    queryKey: ["admin", "transactions", page, size, search, userId, startDate, endDate],
    queryFn: async () => {
      const response = await getAllTransactions({
        keyword: search || undefined,
        userId: userId || undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        page,
        size,
      });
      return response.data;
    },
  });

  const allTransactions: Transaction[] = useMemo(
    () => transactionsData?.content || [],
    [transactionsData]
  );

  const filteredTransactions = useMemo(() => {
    if (typeFilter === "ALL") return allTransactions;
    return allTransactions.filter(
      (t) => (t.category?.type || "").toLowerCase() === typeFilter
    );
  }, [allTransactions, typeFilter]);

  const statistics = useMemo(() => {
    let incomeTotal = 0;
    let expenseTotal = 0;
    filteredTransactions.forEach((t) => {
      const amt = Number(t.amount || 0);
      if ((t.category?.type || "").toLowerCase() === "income") {
        incomeTotal += amt;
      } else {
        expenseTotal += amt;
      }
    });
    const count = filteredTransactions.length;
    const average = count > 0 ? (incomeTotal + expenseTotal) / count : 0;
    return {
      totalElements: transactionsData?.totalElements ?? count,
      incomeTotal,
      expenseTotal,
      average,
    };
  }, [filteredTransactions, transactionsData]);

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat(numberLocale, {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    }).format(value);

  const formatDate = (dateString: string) =>
    format(new Date(dateString), "dd/MM/yyyy", { locale: i18n.language.startsWith("en") ? enUS : vi });

  const resetFilters = () => {
    setSearch("");
    setUserId(null);
    setTypeFilter("ALL");
    setStartDate("");
    setEndDate("");
    setPage(0);
  };

  if (error) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2 text-slate-800 dark:text-white">{t("admin.loadDataFailed")}</h2>
          <p className="text-slate-500">{(error as Error).message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 w-full min-w-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">
            {t("admin.transactions")}
          </h1>
          <div className="flex items-center gap-2 mt-1">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-500 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-500"></span>
            </span>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {t("admin.transactionsManagementDescription")}
            </p>
          </div>
        </div>

        {(search || userId || typeFilter !== "ALL" || startDate || endDate) && (
          <button
            type="button"
            onClick={resetFilters}
            className="btn btn-sm btn-outline border-[#0EA5E9] text-[#0EA5E9] hover:bg-[#0EA5E9] hover:text-white hover:border-[#0EA5E9] self-start sm:self-center"
          >
            {t("admin.resetFilters")}
          </button>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 sm:p-5 border border-slate-200/70 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {t("admin.totalTransactions")}
            </span>
            <div className="w-9 h-9 rounded-xl bg-sky-50 dark:bg-sky-900/40 text-sky-500 flex items-center justify-center">
              <FaFileInvoice />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-white mt-2">
            {statistics.totalElements.toLocaleString("vi-VN")}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">{t("admin.currentFilters")}</p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 sm:p-5 border border-slate-200/70 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {t("admin.incomePage")}
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-900/40 text-emerald-500 flex items-center justify-center">
              <FaArrowDown />
            </div>
          </div>
          <p className="text-lg sm:text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-2 truncate">
            +{formatCurrency(statistics.incomeTotal)}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">{t("admin.totalIncome")}</p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 sm:p-5 border border-slate-200/70 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {t("admin.expensePage")}
            </span>
            <div className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-900/40 text-rose-500 flex items-center justify-center">
              <FaArrowUp />
            </div>
          </div>
          <p className="text-lg sm:text-2xl font-black text-rose-600 dark:text-rose-400 mt-2 truncate">
            -{formatCurrency(statistics.expenseTotal)}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">{t("admin.totalExpenses")}</p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 sm:p-5 border border-slate-200/70 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {t("admin.averagePerTransaction")}
            </span>
            <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-900/40 text-indigo-500 flex items-center justify-center">
              <FaCalculator />
            </div>
          </div>
          <p className="text-lg sm:text-2xl font-black text-slate-800 dark:text-white mt-2 truncate">
            {formatCurrency(statistics.average)}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">{t("admin.averageValue")}</p>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 rounded-2xl shadow-sm p-4 sm:p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
          <div className="lg:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              {t("common.search")}
            </label>
            <div className="relative">
              <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                className="w-full pl-10 pr-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm"
                placeholder={t("admin.transactionSearchPlaceholder")}
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(0);
                }}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              <FaUser className="inline mr-1" /> {t("admin.users")}
            </label>
            <select
              className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm"
              value={userId || ""}
              onChange={(e) => {
                setUserId(e.target.value ? Number(e.target.value) : null);
                setPage(0);
              }}
            >
              <option value="">{t("admin.allUsers")}</option>
              {usersData?.map((user: User) => (
                <option key={user.id} value={user.id}>
                  {user.fullName} ({user.email})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              {t("admin.transactionType")}
            </label>
            <select
              className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as "ALL" | "income" | "expense")}
            >
              <option value="ALL">{t("admin.allTypes")}</option>
              <option value="income">{t("admin.income")}</option>
              <option value="expense">{t("admin.expense")}</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              <FaCalendarAlt className="inline mr-1" /> {t("admin.fromDate")}
            </label>
            <input
              type="date"
              className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setPage(0);
              }}
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              <FaCalendarAlt className="inline mr-1" /> {t("admin.toDate")}
            </label>
            <input
              type="date"
              className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setPage(0);
              }}
            />
          </div>
        </div>
      </div>

      {/* Transactions List */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 rounded-2xl shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-64 gap-3">
            <span className="loading loading-spinner loading-lg text-teal-500"></span>
            <p className="text-sm text-slate-500">{t("admin.loadingTransactions")}</p>
          </div>
        ) : filteredTransactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 p-6 text-center">
            <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center mb-3 text-slate-400">
              <FaFileInvoice size={28} />
            </div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-1">
              {t("admin.noTransactions")}
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {t("admin.noTransactionsMatch")}
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900/70 border-b border-slate-200 dark:border-slate-700">
                    <th className="px-5 py-3.5 text-left text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      ID / {t("admin.date")}
                    </th>
                    <th className="px-5 py-3.5 text-left text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      {t("admin.users")}
                    </th>
                    <th className="px-5 py-3.5 text-left text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      {t("admin.category")}
                    </th>
                    <th className="px-5 py-3.5 text-left text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      {t("admin.amount")}
                    </th>
                    <th className="px-5 py-3.5 text-left text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      {t("admin.note")} &amp; {t("admin.location")}
                    </th>
                    <th className="px-5 py-3.5 text-left text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      {t("admin.createdBy")}
                    </th>
                    <th className="px-5 py-3.5 text-right text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      {t("admin.actions")}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700/70">
                  {filteredTransactions.map((transaction) => {
                    const isIncome = (transaction.category?.type || "").toLowerCase() === "income";
                    return (
                      <tr
                        key={transaction.id}
                        className="hover:bg-slate-50/80 dark:hover:bg-slate-700/30 transition-colors"
                      >
                        <td className="px-5 py-4 whitespace-nowrap">
                          <span className="text-xs font-bold text-slate-400 block">
                            #{transaction.id}
                          </span>
                          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                            {formatDate(transaction.transactionDate)}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          {transaction.userId ? (
                            <Link
                              to={`/admin/users/${transaction.userId}`}
                              className="inline-flex flex-col hover:text-teal-500 transition-colors"
                            >
                              <span className="font-bold text-sm text-slate-800 dark:text-white">
                                {transaction.userFullName || `User #${transaction.userId}`}
                              </span>
                              {transaction.userEmail && (
                                <span className="text-xs text-slate-500 dark:text-slate-400">
                                  {transaction.userEmail}
                                </span>
                              )}
                            </Link>
                          ) : (
                            <span className="text-xs text-slate-400">-</span>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2.5">
                            <div
                              className={`w-9 h-9 rounded-xl flex items-center justify-center border shrink-0 ${
                                isIncome
                                  ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-600"
                                  : "bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-600"
                              }`}
                            >
                              <CategoryIcon icon={transaction.category?.icon} className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="font-semibold text-sm text-slate-800 dark:text-white">
                                {transaction.category?.name || t("admin.noCategory")}
                              </p>
                              <span className="text-[10px] font-bold uppercase text-slate-400">
                                {isIncome ? t("admin.income") : t("admin.expense")}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <span
                            className={`text-sm font-black ${
                              isIncome
                                ? "text-emerald-600 dark:text-emerald-400"
                                : "text-rose-600 dark:text-rose-400"
                            }`}
                          >
                            {isIncome ? "+" : "-"}
                            {formatCurrency(Number(transaction.amount || 0))}
                          </span>
                        </td>
                        <td className="px-5 py-4 max-w-xs">
                          <p
                            className="text-sm text-slate-700 dark:text-slate-200 truncate"
                            title={transaction.note}
                          >
                            {transaction.note || "-"}
                          </p>
                          {transaction.location && (
                            <p
                              className="text-xs text-slate-400 truncate mt-0.5"
                              title={transaction.location}
                            >
                              📍 {transaction.location}
                            </p>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${
                              transaction.createdBy === "ADMIN"
                                ? "bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800"
                                : "bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                            }`}
                          >
                            {transaction.createdBy || "USER"}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          {transaction.userId ? (
                            <Link
                              to={`/admin/users/${transaction.userId}`}
                              className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-sky-50 dark:bg-sky-950/50 hover:bg-sky-100 text-sky-600 dark:text-sky-400 transition-colors"
                              title={t("admin.viewUserDetails")}
                            >
                              <FaEye size={13} />
                            </Link>
                          ) : (
                            <span className="text-xs text-slate-400">-</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-700">
              {filteredTransactions.map((t) => {
                const isIncome = (t.category?.type || "").toLowerCase() === "income";
                return (
                  <div key={t.id} className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center border shrink-0 ${
                            isIncome
                              ? "bg-emerald-50 border-emerald-200 text-emerald-600"
                              : "bg-rose-50 border-rose-200 text-rose-600"
                          }`}
                        >
                          <CategoryIcon icon={t.category?.icon} className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-sm text-slate-800 dark:text-white truncate">
                            {t.category?.name || i18n.t("admin.noCategory")}
                          </p>
                          <p className="text-xs text-slate-500 truncate">
                            {t.userFullName || `User #${t.userId}`} • {formatDate(t.transactionDate)}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`text-sm font-black shrink-0 ${
                          isIncome ? "text-emerald-600" : "text-rose-600"
                        }`}
                      >
                        {isIncome ? "+" : "-"}
                        {formatCurrency(Number(t.amount || 0))}
                      </span>
                    </div>
                    {t.note && (
                      <p className="text-xs text-slate-600 dark:text-slate-300 italic">{t.note}</p>
                    )}
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] font-bold text-slate-400">
                        #{t.id} • {t.createdBy || "USER"}
                      </span>
                      {t.userId && (
                        <Link
                          to={`/admin/users/${t.userId}`}
                          className="text-xs font-bold text-sky-600 hover:underline flex items-center gap-1"
                        >
                          <FaEye size={11} /> {i18n.t("admin.viewUser")}
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Pagination */}
        {transactionsData && transactionsData.totalPages > 1 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 sm:p-5 border-t border-slate-100 dark:border-slate-700">
            <div className="flex items-center gap-3">
              <span className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                {t("admin.page")} <strong>{page + 1}</strong> / {transactionsData.totalPages} (
                {transactionsData.totalElements} {t("admin.transactions").toLowerCase()})
              </span>
              <select
                className="select select-xs select-bordered bg-white dark:bg-slate-900"
                value={size}
                onChange={(e) => {
                  setSize(Number(e.target.value));
                  setPage(0);
                }}
              >
                <option value="20">20 / {t("admin.page").toLowerCase()}</option>
                <option value="50">50 / {t("admin.page").toLowerCase()}</option>
                <option value="100">100 / {t("admin.page").toLowerCase()}</option>
              </select>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                className="btn btn-sm btn-outline border-[#0EA5E9] text-[#0EA5E9] hover:bg-[#0EA5E9] hover:text-white hover:border-[#0EA5E9]"
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0}
              >
                {t("admin.previous")}
              </button>
              <button
                type="button"
                className="btn btn-sm btn-outline border-[#0EA5E9] text-[#0EA5E9] hover:bg-[#0EA5E9] hover:text-white hover:border-[#0EA5E9]"
                onClick={() => setPage((p) => Math.min(transactionsData.totalPages - 1, p + 1))}
                disabled={page >= transactionsData.totalPages - 1}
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

export default AdminTransactionsPage;
