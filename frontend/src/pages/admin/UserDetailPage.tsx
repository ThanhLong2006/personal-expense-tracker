import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import { enUS, vi } from "date-fns/locale";
import toast from "react-hot-toast";
import {
  FaArrowLeft,
  FaPlus,
  FaPen,
  FaTrash,
  FaEnvelope,
  FaPhone,
  FaCalendarAlt,
  FaLock,
  FaLockOpen,
  FaKey,
  FaBell,
  FaCrown,
  FaCheckCircle,
  FaTimesCircle,
  FaArrowUp,
  FaArrowDown,
  FaReceipt,
  FaTimes,
  FaPaperPlane,
} from "react-icons/fa";
import TransactionForm from "../../components/transactions/TransactionForm";
import {
  getUserDetail,
  getUserTransactions,
  createTransactionForUser,
  updateUserTransaction,
  deleteUserTransaction,
  lockUser,
  unlockUser,
  resetUserPassword,
  type User,
  type Transaction,
} from "../../api/admin";
import { sendAdminNotification, type NotificationType } from "../../api/notifications";
import CategoryIcon from "../../components/categories/CategoryIcon";

const AdminUserDetailPage = () => {
  const { t, i18n } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const userId = id ? Number(id) : 0;

  const [page, setPage] = useState(0);
  const [size] = useState(20);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showResetPwModal, setShowResetPwModal] = useState(false);
  const [showNotifyModal, setShowNotifyModal] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [notifyForm, setNotifyForm] = useState({
    title: "",
    message: "",
    type: "INFO" as NotificationType,
  });
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  const queryClient = useQueryClient();

  const { data: user, isLoading: userLoading, error: userError } = useQuery<User>({
    queryKey: ["admin", "user", userId],
    queryFn: async () => {
      const response = await getUserDetail(userId);
      return response.data;
    },
    enabled: !!userId,
  });

  const { data: transactionsData, isLoading: transactionsLoading } = useQuery({
    queryKey: ["admin", "user-transactions", userId, page, size],
    queryFn: async () => {
      const response = await getUserTransactions(userId, { page, size });
      return response.data;
    },
    enabled: !!userId,
  });

  const createMutation = useMutation({
    mutationFn: (data: {
      categoryId: number;
      amount: number;
      transactionDate: string;
      note?: string;
      location?: string;
      receiptImage?: string;
    }) => createTransactionForUser(userId, data),
    onSuccess: () => {
      toast.success(t("admin.transactionCreated"));
      setShowAddModal(false);
      queryClient.invalidateQueries({ queryKey: ["admin", "user-transactions", userId] });
      queryClient.invalidateQueries({ queryKey: ["admin", "statistics"] });
    },
    onError: () => toast.error(t("admin.transactionCreateFailed")),
  });

  const updateMutation = useMutation({
    mutationFn: ({
      transactionId,
      data,
    }: {
      transactionId: number;
      data: {
        categoryId?: number;
        amount?: number;
        transactionDate?: string;
        note?: string;
        location?: string;
        receiptImage?: string;
      };
    }) => updateUserTransaction(userId, transactionId, data),
    onSuccess: () => {
      toast.success(t("admin.transactionUpdated"));
      setShowEditModal(false);
      setEditingTransaction(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "user-transactions", userId] });
    },
    onError: () => toast.error(t("admin.transactionUpdateFailed")),
  });

  const deleteMutation = useMutation({
    mutationFn: (transactionId: number) => deleteUserTransaction(userId, transactionId),
    onSuccess: () => {
      toast.success(t("admin.transactionDeleted"));
      setShowDeleteModal(false);
      setEditingTransaction(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "user-transactions", userId] });
      queryClient.invalidateQueries({ queryKey: ["admin", "statistics"] });
    },
    onError: () => toast.error(t("admin.transactionDeleteFailed")),
  });

  const lockMutation = useMutation({
    mutationFn: () => lockUser(userId),
    onSuccess: () => {
      toast.success(t("admin.accountLocked"));
      queryClient.invalidateQueries({ queryKey: ["admin", "user", userId] });
    },
    onError: () => toast.error(t("admin.accountLockFailed")),
  });

  const unlockMutation = useMutation({
    mutationFn: () => unlockUser(userId),
    onSuccess: () => {
      toast.success(t("admin.accountUnlocked"));
      queryClient.invalidateQueries({ queryKey: ["admin", "user", userId] });
    },
    onError: () => toast.error(t("admin.accountUnlockFailed")),
  });

  const resetPwMutation = useMutation({
    mutationFn: (pw: string) => resetUserPassword(userId, pw),
    onSuccess: () => {
      toast.success(t("admin.passwordReset"));
      setShowResetPwModal(false);
      setNewPassword("");
    },
    onError: () => toast.error(t("admin.passwordResetFailed")),
  });

  const notifyMutation = useMutation({
    mutationFn: () =>
      sendAdminNotification({
        sendToAll: false,
        userIds: [userId],
        title: notifyForm.title,
        message: notifyForm.message,
        type: notifyForm.type,
      }),
    onSuccess: () => {
      toast.success(t("admin.notificationSent"));
      setShowNotifyModal(false);
      setNotifyForm({ title: "", message: "", type: "INFO" });
    },
    onError: () => toast.error(t("admin.notificationSendFailed")),
  });

  const statistics = useMemo(() => {
    const content: Transaction[] = transactionsData?.content || [];
    let income = 0;
    let expense = 0;
    content.forEach((t) => {
      const amt = Number(t.amount || 0);
      if ((t.category?.type || "").toLowerCase() === "income") {
        income += amt;
      } else {
        expense += amt;
      }
    });
    const count = transactionsData?.totalElements ?? content.length;
    const avg = content.length > 0 ? (income + expense) / content.length : 0;
    return {
      count,
      income,
      expense,
      balance: income - expense,
      avg,
    };
  }, [transactionsData]);

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat(i18n.language.startsWith("en") ? "en-US" : "vi-VN", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    }).format(value);

  const formatDate = (dateString: string) =>
    format(new Date(dateString), "dd/MM/yyyy", {
      locale: i18n.language.startsWith("en") ? enUS : vi,
    });

  if (userLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <span className="loading loading-spinner loading-lg text-teal-500"></span>
      </div>
    );
  }

  if (userError || !user) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2 text-slate-800 dark:text-white">
            {t("admin.userNotFound")}
          </h2>
          <button
            type="button"
            onClick={() => navigate("/admin/users")}
            className="btn bg-[#0EA5E9] hover:bg-[#0284C7] text-white border-none mt-3"
          >
            {t("admin.backToUserList")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 w-full min-w-0">
      {/* Top Breadcrumb + Primary Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/admin/users")}
            className="w-10 h-10 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:border-[#0EA5E9] hover:text-[#0EA5E9] transition-colors shrink-0"
            title={t("admin.back")}
          >
            <FaArrowLeft />
          </button>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight">
              {t("admin.userDetails")}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              ID #{user.id} • {t("admin.manageUserInfoNotificationsTransactions")}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={() => setShowNotifyModal(true)}
            className="btn btn-sm sm:btn-md btn-outline border-sky-500 text-sky-600 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/40 gap-2"
          >
            <FaBell /> {t("admin.sendNotification")}
          </button>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="btn btn-sm sm:btn-md border-none bg-[#0EA5E9] text-white gap-2 shadow-md"
          >
            <FaPlus /> {t("admin.addTransaction")}
          </button>
        </div>
      </div>

      {/* Executive Profile Banner Card */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 rounded-[1.5rem] shadow-sm overflow-hidden">
        <div className="h-20 sm:h-24 relative">
          <div className="absolute inset-0" />
        </div>
        <div className="px-5 sm:px-8 pb-6 -mt-10 sm:-mt-12 relative">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl dark:bg-slate-900 p-1 shrink-0">
                <div className="w-full h-full rounded-xl bg-[#0EA5E9] flex items-center justify-center text-white text-3xl font-black">
                  {user.fullName?.[0]?.toUpperCase() || "U"}
                </div>
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h2 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-white">
                    {user.fullName}
                  </h2>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                      user.status === "ACTIVE"
                        ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800"
                        : user.status === "DISABLED"
                        ? "bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800"
                        : "bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800"
                    }`}
                  >
                    {user.status === "ACTIVE" ? <FaCheckCircle size={11} /> : <FaTimesCircle size={11} />}
                    {user.status}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                      user.role === "ADMIN"
                        ? "bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800"
                        : "bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    {user.role === "ADMIN" && <FaCrown size={11} />}
                    {user.role}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <FaEnvelope className="text-sky-500" /> {user.email}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <FaPhone className="text-teal-500" /> {user.phone || t("admin.notUpdated")}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <FaCalendarAlt className="text-indigo-500" /> {t("admin.joined")}:{" "}
                    {format(new Date(user.createdAt), "dd/MM/yyyy HH:mm", {
                      locale: i18n.language.startsWith("en") ? enUS : vi,
                    })}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Security Actions */}
            <div className="flex items-center gap-2 flex-wrap">
              {user.status === "ACTIVE" ? (
                <button
                  type="button"
                  onClick={() => lockMutation.mutate()}
                  disabled={lockMutation.isPending}
                  className="btn btn-sm bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-800 hover:bg-rose-100 gap-1.5"
                >
                  <FaLock size={12} /> {t("admin.lockAccount")}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => unlockMutation.mutate()}
                  disabled={unlockMutation.isPending}
                  className="btn btn-sm bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400 border-sky-200 dark:border-sky-800 hover:bg-sky-100 gap-1.5"
                >
                  <FaLockOpen size={12} /> {t("admin.unlock")}
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowResetPwModal(true)}
                className="btn btn-sm bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400 border-sky-200 dark:border-sky-800 hover:bg-sky-100 gap-1.5"
              >
                <FaKey size={12} /> {t("admin.resetPassword")}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 sm:p-5 border border-slate-200/70 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {t("admin.totalTransactions")}
            </span>
            <div className="w-9 h-9 rounded-xl bg-sky-50 dark:bg-sky-900/40 text-sky-500 flex items-center justify-center">
              <FaReceipt />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-white mt-2">
            {statistics.count}
          </p>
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
            +{formatCurrency(statistics.income)}
          </p>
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
            -{formatCurrency(statistics.expense)}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 sm:p-5 border border-slate-200/70 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {t("admin.balance")}
            </span>
            <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-900/40 text-indigo-500 flex items-center justify-center font-bold">
              ₫
            </div>
          </div>
          <p
            className={`text-lg sm:text-2xl font-black mt-2 truncate ${
              statistics.balance >= 0 ? "text-sky-600 dark:text-sky-400" : "text-rose-600"
            }`}
          >
            {statistics.balance >= 0 ? "+" : ""}
            {formatCurrency(statistics.balance)}
          </p>
        </div>
      </div>

      {/* Transactions Section */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
          <h3 className="text-base sm:text-lg font-bold text-slate-800 dark:text-white">
            {t("admin.userTransactionHistory")}
          </h3>
          <span className="text-xs font-semibold text-slate-400">
            {t("admin.total")} {transactionsData?.totalElements ?? 0} {t("admin.transactions").toLowerCase()}
          </span>
        </div>

        {transactionsLoading ? (
          <div className="flex items-center justify-center h-56">
            <span className="loading loading-spinner loading-lg text-teal-500"></span>
          </div>
        ) : !transactionsData?.content || transactionsData.content.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 p-6 text-center">
            <FaReceipt className="text-5xl text-slate-300 dark:text-slate-600 mb-3" />
            <h3 className="text-lg font-bold text-slate-700 dark:text-slate-200 mb-1">
              {t("admin.noTransactions")}
            </h3>
            <p className="text-sm text-slate-400 mb-4">
              {t("admin.addTransactionForUserHint")}
            </p>
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="btn btn-sm bg-[#0EA5E9] hover:bg-[#0284C7] text-white border-none gap-1.5"
            >
              <FaPlus /> {t("admin.addFirstTransaction")}
            </button>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900/70 border-b border-slate-200 dark:border-slate-700">
                    <th className="px-5 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">
                      {t("admin.date")}
                    </th>
                    <th className="px-5 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">
                      {t("admin.category")}
                    </th>
                    <th className="px-5 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">
                      {t("admin.amount")}
                    </th>
                    <th className="px-5 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">
                      {t("admin.note")}
                    </th>
                    <th className="px-5 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">
                      {t("admin.location")}
                    </th>
                    <th className="px-5 py-3 text-right text-[11px] font-bold text-slate-500 uppercase">
                      {t("admin.actions")}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700/70">
                  {transactionsData.content.map((transaction: Transaction) => {
                    const isIncome = (transaction.category?.type || "").toLowerCase() === "income";
                    return (
                      <tr
                        key={transaction.id}
                        className="hover:bg-slate-50/80 dark:hover:bg-slate-700/30 transition-colors"
                      >
                        <td className="px-5 py-3.5 text-sm text-slate-700 dark:text-slate-200 whitespace-nowrap">
                          {formatDate(transaction.transactionDate)}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <div
                              className={`w-8 h-8 rounded-lg flex items-center justify-center border shrink-0 ${
                                isIncome
                                  ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 text-emerald-600"
                                  : "bg-rose-50 dark:bg-rose-950/40 border-rose-200 text-rose-600"
                              }`}
                            >
                              <CategoryIcon icon={transaction.category?.icon} className="w-4 h-4" />
                            </div>
                            <span className="font-semibold text-sm text-slate-800 dark:text-white">
                              {transaction.category?.name || t("admin.noCategory")}
                            </span>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <span
                            className={`font-black text-sm ${
                              isIncome
                                ? "text-emerald-600 dark:text-emerald-400"
                                : "text-rose-600 dark:text-rose-400"
                            }`}
                          >
                            {isIncome ? "+" : "-"}
                            {formatCurrency(Number(transaction.amount || 0))}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-sm text-slate-600 dark:text-slate-300 max-w-xs truncate">
                          {transaction.note || "-"}
                        </td>
                        <td className="px-5 py-3.5 text-sm text-slate-500 dark:text-slate-400 max-w-xs truncate">
                          {transaction.location || "-"}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingTransaction(transaction);
                                setShowEditModal(true);
                              }}
                              className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-sky-950/50 hover:bg-sky-100 text-sky-600 flex items-center justify-center"
                              title={t("common.edit")}
                            >
                              <FaPen size={12} />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingTransaction(transaction);
                                setShowDeleteModal(true);
                              }}
                              className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 text-rose-600 flex items-center justify-center"
                              title={t("common.delete")}
                            >
                              <FaTrash size={12} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-700">
              {transactionsData.content.map((t: Transaction) => {
                const isIncome = (t.category?.type || "").toLowerCase() === "income";
                return (
                  <div key={t.id} className="p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center border shrink-0 ${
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
                          <p className="text-xs text-slate-400">{formatDate(t.transactionDate)}</p>
                        </div>
                      </div>
                      <span
                        className={`font-black text-sm shrink-0 ${
                          isIncome ? "text-emerald-600" : "text-rose-600"
                        }`}
                      >
                        {isIncome ? "+" : "-"}
                        {formatCurrency(Number(t.amount || 0))}
                      </span>
                    </div>
                    {t.note && <p className="text-xs text-slate-500 italic">{t.note}</p>}
                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTransaction(t);
                          setShowEditModal(true);
                        }}
                        className="btn btn-xs btn-ghost text-sky-600"
                      >
                        <FaPen /> {i18n.t("common.edit")}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTransaction(t);
                          setShowDeleteModal(true);
                        }}
                        className="btn btn-xs btn-ghost text-rose-600"
                      >
                        <FaTrash /> {i18n.t("common.delete")}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Pagination */}
        {transactionsData && transactionsData.totalPages > 1 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 border-t border-slate-100 dark:border-slate-700">
            <div className="text-xs sm:text-sm text-slate-500">
              {t("admin.page")} {page + 1} / {transactionsData.totalPages} ({transactionsData.totalElements} {t("admin.items")})
            </div>
            <div className="flex items-center gap-2">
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

      {/* Add Transaction Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-slate-800 dark:text-white">
                  {t("admin.addTransactionFor")} {user.fullName}
                </h2>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="btn btn-sm btn-circle btn-ghost"
                >
                  <FaTimes />
                </button>
              </div>
              <TransactionForm
                onSubmit={(data) => {
                  createMutation.mutate({
                    categoryId: data.categoryId!,
                    amount: data.amount,
                    transactionDate: data.transactionDate,
                    note: data.note,
                    location: data.location,
                    receiptImage: data.receiptImage || undefined,
                  });
                }}
                onCancel={() => setShowAddModal(false)}
                loading={createMutation.isPending}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Transaction Modal */}
      <AnimatePresence>
        {showEditModal && editingTransaction && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-slate-800 dark:text-white">{t("admin.editTransaction")}</h2>
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false);
                    setEditingTransaction(null);
                  }}
                  className="btn btn-sm btn-circle btn-ghost"
                >
                  <FaTimes />
                </button>
              </div>
              <TransactionForm
                transaction={{
                  category: editingTransaction.category
                    ? {
                        id: editingTransaction.category.id,
                        type: editingTransaction.category.type,
                      }
                    : null,
                  amount: editingTransaction.amount,
                  transactionDate: editingTransaction.transactionDate,
                  note: editingTransaction.note,
                  location: editingTransaction.location || undefined,
                  receiptImage: editingTransaction.receiptImage || undefined,
                }}
                onSubmit={(data) => {
                  updateMutation.mutate({
                    transactionId: editingTransaction.id,
                    data: {
                      categoryId: data.categoryId || undefined,
                      amount: data.amount,
                      transactionDate: data.transactionDate,
                      note: data.note,
                      location: data.location,
                      receiptImage: data.receiptImage || undefined,
                    },
                  });
                }}
                onCancel={() => {
                  setShowEditModal(false);
                  setEditingTransaction(null);
                }}
                loading={updateMutation.isPending}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Transaction Modal */}
      <AnimatePresence>
        {showDeleteModal && editingTransaction && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl"
            >
              <h2 className="text-lg font-bold text-rose-600 mb-2">{t("admin.confirmDeleteTransaction")}</h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mb-6">
                {t("admin.confirmDeleteTransactionMessage")}{" "}
                <strong>{formatCurrency(Number(editingTransaction.amount || 0))}</strong> {t("admin.onDate")}{" "}
                <strong>{formatDate(editingTransaction.transactionDate)}</strong>?
              </p>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowDeleteModal(false);
                    setEditingTransaction(null);
                  }}
                  className="btn btn-sm btn-ghost"
                >
                  {t("common.cancel")}
                </button>
                <button
                  type="button"
                  onClick={() => deleteMutation.mutate(editingTransaction.id)}
                  className="btn btn-sm btn-error text-white"
                  disabled={deleteMutation.isPending}
                >
                  {deleteMutation.isPending ? t("admin.deleting") : t("common.delete")}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Reset Password Modal */}
      <AnimatePresence>
        {showResetPwModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-800 dark:text-white">
                  {t("admin.resetPasswordFor")} {user.fullName}
                </h2>
                <button
                  type="button"
                  onClick={() => setShowResetPwModal(false)}
                  className="btn btn-sm btn-circle btn-ghost"
                >
                  <FaTimes />
                </button>
              </div>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder={t("admin.enterNewPassword")}
                className="w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowResetPwModal(false)}
                  className="btn btn-sm btn-ghost"
                >
                  {t("common.cancel")}
                </button>
                <button
                  type="button"
                  disabled={resetPwMutation.isPending}
                  onClick={() => {
                    if (newPassword.length < 6) {
                      toast.error(t("admin.passwordMinLengthError"));
                      return;
                    }
                    resetPwMutation.mutate(newPassword);
                  }}
                  className="btn btn-sm bg-[#0EA5E9] hover:bg-[#0284C7] text-white border-none"
                >
                  {resetPwMutation.isPending ? t("admin.saving") : t("common.confirm")}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Send Direct Notification Modal */}
      <AnimatePresence>
        {showNotifyModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-800 dark:text-white">
                  {t("admin.sendNotificationTo")} {user.fullName}
                </h2>
                <button
                  type="button"
                  onClick={() => setShowNotifyModal(false)}
                  className="btn btn-sm btn-circle btn-ghost"
                >
                  <FaTimes />
                </button>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    {t("admin.notificationType")}
                  </label>
                  <select
                    value={notifyForm.type}
                    onChange={(e) =>
                      setNotifyForm({ ...notifyForm, type: e.target.value as NotificationType })
                    }
                    className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-sm"
                  >
                    <option value="INFO">{t("admin.infoType")} (INFO)</option>
                    <option value="SUCCESS">{t("admin.successType")} (SUCCESS)</option>
                    <option value="WARNING">{t("admin.warningType")} (WARNING)</option>
                    <option value="ERROR">{t("admin.urgentType")} (ERROR)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    {t("admin.title")} *
                  </label>
                  <input
                    type="text"
                    value={notifyForm.title}
                    onChange={(e) => setNotifyForm({ ...notifyForm, title: e.target.value })}
                    placeholder={t("admin.userNotificationTitlePlaceholder")}
                    className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    {t("admin.content")} *
                  </label>
                  <textarea
                    rows={4}
                    value={notifyForm.message}
                    onChange={(e) => setNotifyForm({ ...notifyForm, message: e.target.value })}
                    placeholder={t("admin.notificationContentPlaceholder")}
                    className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-sm resize-none"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNotifyModal(false)}
                  className="btn btn-sm btn-ghost"
                >
                  {t("common.cancel")}
                </button>
                <button
                  type="button"
                  disabled={notifyMutation.isPending}
                  onClick={() => {
                    if (!notifyForm.title.trim() || !notifyForm.message.trim()) {
                      toast.error(t("admin.notificationTitleMessageRequired"));
                      return;
                    }
                    notifyMutation.mutate();
                  }}
                  className="btn btn-sm bg-sky-500 hover:bg-sky-600 text-white border-none gap-1.5"
                >
                  <FaPaperPlane size={12} />
                  {notifyMutation.isPending ? t("admin.sending") : t("admin.sendNow")}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminUserDetailPage;
