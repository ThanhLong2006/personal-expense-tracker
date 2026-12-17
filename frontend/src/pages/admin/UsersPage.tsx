import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  FaSearch,
  FaUser,
  FaLock,
  FaLockOpen,
  FaKey,
  FaCrown,
  FaEye,
  FaTimes,
  FaCheckCircle,
  FaTimesCircle,
  FaClock,
  FaUsers,
  FaUserCheck,
  FaUserLock,
  FaUserShield,
} from "react-icons/fa";
import {
  getUsers,
  lockUser,
  unlockUser,
  resetUserPassword,
  makeAdmin,
  type User,
} from "../../api/admin";

const AdminUsersPage = () => {
  const { t } = useTranslation();
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(20);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "DISABLED" | "LOCKED">("ALL");
  const [roleFilter, setRoleFilter] = useState<"ALL" | "USER" | "ADMIN">("ALL");
  const [showResetPasswordModal, setShowResetPasswordModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [newPassword, setNewPassword] = useState("");

  const queryClient = useQueryClient();

  const { data: usersData, isLoading, error } = useQuery({
    queryKey: ["admin", "users", page, size, search],
    queryFn: async () => {
      const response = await getUsers({
        keyword: search || undefined,
        page,
        size,
      });
      return response.data;
    },
  });

  const allLoadedUsers: User[] = useMemo(() => usersData?.content || [], [usersData]);

  const filteredUsers = useMemo(() => {
    return allLoadedUsers.filter((u) => {
      const matchStatus = statusFilter === "ALL" || u.status === statusFilter;
      const matchRole = roleFilter === "ALL" || u.role === roleFilter;
      return matchStatus && matchRole;
    });
  }, [allLoadedUsers, statusFilter, roleFilter]);

  const summary = useMemo(() => {
    const active = allLoadedUsers.filter((u) => u.status === "ACTIVE").length;
    const lockedOrDisabled = allLoadedUsers.filter(
      (u) => u.status === "LOCKED" || u.status === "DISABLED"
    ).length;
    const admins = allLoadedUsers.filter((u) => u.role === "ADMIN").length;
    return {
      total: usersData?.totalElements ?? allLoadedUsers.length,
      active,
      lockedOrDisabled,
      admins,
    };
  }, [allLoadedUsers, usersData]);

  const lockMutation = useMutation({
    mutationFn: lockUser,
    onSuccess: () => {
      toast.success(t("admin.accountLocked"));
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "statistics"] });
    },
    onError: () => toast.error(t("admin.accountLockFailed")),
  });

  const unlockMutation = useMutation({
    mutationFn: unlockUser,
    onSuccess: () => {
      toast.success(t("admin.accountUnlocked"));
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "statistics"] });
    },
    onError: () => toast.error(t("admin.accountUnlockFailed")),
  });

  const resetPasswordMutation = useMutation({
    mutationFn: ({ id, password }: { id: number; password: string }) =>
      resetUserPassword(id, password),
    onSuccess: () => {
      toast.success(t("admin.passwordReset"));
      setShowResetPasswordModal(false);
      setSelectedUser(null);
      setNewPassword("");
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
    },
    onError: () => toast.error(t("admin.passwordResetFailed")),
  });

  const makeAdminMutation = useMutation({
    mutationFn: makeAdmin,
    onSuccess: () => {
      toast.success(t("admin.adminRoleGranted"));
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
    },
    onError: () => toast.error(t("admin.adminRoleFailed")),
  });

  const handleLock = (user: User) => {
    if (confirm(t("admin.confirmLockAccount", { name: user.fullName, email: user.email }))) {
      lockMutation.mutate(user.id);
    }
  };

  const handleUnlock = (user: User) => {
    if (confirm(t("admin.confirmUnlockAccount", { name: user.fullName, email: user.email }))) {
      unlockMutation.mutate(user.id);
    }
  };

  const handleResetPassword = (user: User) => {
    setSelectedUser(user);
    setNewPassword("");
    setShowResetPasswordModal(true);
  };

  const handleMakeAdmin = (user: User) => {
    if (confirm(t("admin.confirmGrantAdmin", { name: user.fullName, email: user.email }))) {
      makeAdminMutation.mutate(user.id);
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "-";
    return format(new Date(dateString), "dd/MM/yyyy HH:mm", { locale: vi });
  };

  const getStatusBadge = (status: User["status"]) => {
    switch (status) {
      case "ACTIVE":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
            <FaCheckCircle size={11} /> {t("admin.active")}
          </span>
        );
      case "DISABLED":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800">
            <FaTimesCircle size={11} /> {t("admin.disabled")}
          </span>
        );
      case "LOCKED":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
            <FaLock size={11} /> {t("admin.temporarilyLocked")}
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
            {status}
          </span>
        );
    }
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
            {t("admin.manageUsers")}
          </h1>
          <div className="flex items-center gap-2 mt-1">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-500 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-500"></span>
            </span>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {t("admin.userManagementDescription")}
            </p>
          </div>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 sm:p-5 border border-slate-200/70 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {t("admin.totalAccounts")}
            </span>
            <div className="w-9 h-9 rounded-xl bg-sky-50 dark:bg-sky-900/40 text-sky-500 flex items-center justify-center">
              <FaUsers />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-white mt-2">
            {summary.total}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">{t("admin.inSystem")}</p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 sm:p-5 border border-slate-200/70 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {t("admin.active")}
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-900/40 text-emerald-500 flex items-center justify-center">
              <FaUserCheck />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400 mt-2">
            {summary.active}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">{t("admin.currentPage")}</p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 sm:p-5 border border-slate-200/70 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {t("admin.lockedDisabled")}
            </span>
            <div className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-900/40 text-rose-500 flex items-center justify-center">
              <FaUserLock />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-rose-600 dark:text-rose-400 mt-2">
            {summary.lockedOrDisabled}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">{t("admin.needsAttention")}</p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 sm:p-5 border border-slate-200/70 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {t("admin.administrators")}
            </span>
            <div className="w-9 h-9 rounded-xl bg-purple-50 dark:bg-purple-900/40 text-purple-500 flex items-center justify-center">
              <FaUserShield />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-purple-600 dark:text-purple-400 mt-2">
            {summary.admins}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">{t("admin.adminRole")}</p>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 rounded-2xl shadow-sm p-4 sm:p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="sm:col-span-2 lg:col-span-1">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              {t("common.search")}
            </label>
            <div className="relative">
              <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                className="w-full pl-10 pr-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0EA5E9] bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm"
                placeholder={t("admin.nameEmailPlaceholder")}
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
              {t("admin.status")}
            </label>
            <select
              className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as "ALL" | "ACTIVE" | "DISABLED" | "LOCKED");
                setPage(0);
              }}
            >
              <option value="ALL">{t("admin.allStatuses")}</option>
              <option value="ACTIVE">{t("admin.active")}</option>
              <option value="DISABLED">{t("admin.disabled")}</option>
              <option value="LOCKED">{t("admin.temporarilyLocked")}</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              {t("admin.role")}
            </label>
            <select
              className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as "ALL" | "USER" | "ADMIN")}
            >
              <option value="ALL">{t("admin.allRoles")}</option>
              <option value="USER">{t("admin.userRole")} (USER)</option>
              <option value="ADMIN">{t("admin.adminRole")} (ADMIN)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              {t("admin.display")}
            </label>
            <select
              className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm"
              value={size}
              onChange={(e) => {
                setSize(Number(e.target.value));
                setPage(0);
              }}
            >
              <option value="10">10 {t("admin.rowsPerPage")}</option>
              <option value="20">20 {t("admin.rowsPerPage")}</option>
              <option value="50">50 {t("admin.rowsPerPage")}</option>
              <option value="100">100 {t("admin.rowsPerPage")}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Users List */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 rounded-2xl shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-64 gap-3">
            <span className="loading loading-spinner loading-lg text-teal-500"></span>
            <p className="text-sm text-slate-500">{t("admin.loadingUsers")}</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 p-6 text-center">
            <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center mb-3 text-slate-400">
              <FaUser size={28} />
            </div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-1">
              {t("admin.noMatchingUsers")}
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {t("admin.changeSearchOrFilters")}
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
                      {t("admin.users")}
                    </th>
                    <th className="px-5 py-3.5 text-left text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      {t("admin.status")}
                    </th>
                    <th className="px-5 py-3.5 text-left text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      {t("admin.role")}
                    </th>
                    <th className="px-5 py-3.5 text-left text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      {t("admin.createdDate")}
                    </th>
                    <th className="px-5 py-3.5 text-left text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      {t("admin.lastLogin")}
                    </th>
                    <th className="px-5 py-3.5 text-right text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      {t("admin.actions")}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700/70">
                  {filteredUsers.map((user) => (
                    <tr
                      key={user.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-700/30 transition-colors"
                    >
                      <td className="px-5 py-4">
                        <Link
                          to={`/admin/users/${user.id}`}
                          className="flex items-center gap-3 group"
                        >
                          <div className="w-10 h-10 rounded-xl bg-[#0EA5E9] flex items-center justify-center text-white font-bold shadow-sm shrink-0">
                            {user.fullName?.[0]?.toUpperCase() || "U"}
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-sm text-slate-800 dark:text-white group-hover:text-teal-500 transition-colors truncate">
                              {user.fullName}{" "}
                              <span className="text-xs font-normal text-slate-400">#{user.id}</span>
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                              {user.email}
                            </p>
                          </div>
                        </Link>
                      </td>
                      <td className="px-5 py-4">{getStatusBadge(user.status)}</td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${
                            user.role === "ADMIN"
                              ? "bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800"
                              : "bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                          }`}
                        >
                          {user.role === "ADMIN" && <FaCrown size={11} />}
                          {user.role}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {formatDate(user.createdAt)}
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {user.lastLoginAt ? (
                          <span className="inline-flex items-center gap-1.5">
                            <FaClock className="text-slate-400" />
                            {formatDate(user.lastLoginAt)}
                          </span>
                        ) : (
                          <span className="italic text-slate-400">{t("admin.notLoggedIn")}</span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            to={`/admin/users/${user.id}`}
                            className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-sky-950/50 hover:bg-sky-100 text-sky-600 dark:text-sky-400 flex items-center justify-center transition-colors"
                            title={t("admin.viewDetails")}
                          >
                            <FaEye size={13} />
                          </Link>
                          {user.status === "ACTIVE" ? (
                            <button
                              type="button"
                              onClick={() => handleLock(user)}
                              disabled={lockMutation.isPending}
                              className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 text-rose-600 dark:text-rose-400 flex items-center justify-center transition-colors"
                              title={t("admin.lockAccount")}
                            >
                              <FaLock size={13} />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleUnlock(user)}
                              disabled={unlockMutation.isPending}
                              className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-sky-950/50 hover:bg-sky-100 text-sky-600 dark:text-sky-400 flex items-center justify-center transition-colors"
                              title={t("admin.unlockAccount")}
                            >
                              <FaLockOpen size={13} />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleResetPassword(user)}
                            className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-sky-950/50 hover:bg-sky-100 text-sky-600 dark:text-sky-400 flex items-center justify-center transition-colors"
                            title={t("admin.resetPassword")}
                          >
                            <FaKey size={13} />
                          </button>
                          {user.role !== "ADMIN" && (
                            <button
                              type="button"
                              onClick={() => handleMakeAdmin(user)}
                              disabled={makeAdminMutation.isPending}
                              className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-sky-950/50 hover:bg-sky-100 text-sky-600 dark:text-sky-400 flex items-center justify-center transition-colors"
                              title={t("admin.grantAdmin")}
                            >
                              <FaCrown size={13} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-700">
              {filteredUsers.map((user) => (
                <div key={user.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <Link to={`/admin/users/${user.id}`} className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-sky-500 flex items-center justify-center text-white font-bold shrink-0">
                        {user.fullName?.[0]?.toUpperCase() || "U"}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-slate-800 dark:text-white truncate">
                          {user.fullName}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {user.email}
                        </p>
                      </div>
                    </Link>
                    {getStatusBadge(user.status)}
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      {t("admin.role")}:{" "}
                      <strong className="text-slate-700 dark:text-slate-200">{user.role}</strong>
                    </span>
                    <span>{t("admin.created")}: {formatDate(user.createdAt)}</span>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <Link
                      to={`/admin/users/${user.id}`}
                      className="flex-1 btn btn-xs bg-sky-50 dark:bg-sky-950/50 text-sky-600 border-sky-200 dark:border-sky-800"
                    >
                      <FaEye /> {t("admin.details")}
                    </Link>
                    {user.status === "ACTIVE" ? (
                      <button
                        type="button"
                        onClick={() => handleLock(user)}
                        className="btn btn-xs bg-rose-50 dark:bg-rose-950/50 text-rose-600 border-rose-200 dark:border-rose-800"
                      >
                        <FaLock /> {t("admin.lock")}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleUnlock(user)}
                        className="btn btn-xs bg-sky-50 dark:bg-sky-950/50 text-sky-600 border-sky-200 dark:border-sky-800"
                      >
                        <FaLockOpen /> {t("admin.unlock")}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleResetPassword(user)}
                      className="btn btn-xs bg-sky-50 dark:bg-sky-950/50 text-sky-600 border-sky-200 dark:border-sky-800"
                    >
                      <FaKey />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Pagination */}
        {usersData && usersData.totalPages > 1 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 sm:p-5 border-t border-slate-100 dark:border-slate-700">
            <div className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {t("admin.showing")} <strong>{page * size + 1}</strong> -{" "}
              <strong>{Math.min((page + 1) * size, usersData.totalElements)}</strong> /{" "}
              <strong>{usersData.totalElements}</strong>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap justify-center">
              <button
                type="button"
                className="btn btn-sm btn-outline border-[#0EA5E9] text-[#0EA5E9] hover:bg-[#0EA5E9] hover:text-white hover:border-[#0EA5E9]"
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0}
              >
                {t("admin.previous")}
              </button>
              <span className="px-3 text-xs font-bold text-slate-600 dark:text-slate-300">
                {t("admin.page")} {page + 1} / {usersData.totalPages}
              </span>
              <button
                type="button"
                className="btn btn-sm btn-outline border-[#0EA5E9] text-[#0EA5E9] hover:bg-[#0EA5E9] hover:text-white hover:border-[#0EA5E9]"
                onClick={() => setPage((p) => Math.min(usersData.totalPages - 1, p + 1))}
                disabled={page >= usersData.totalPages - 1}
              >
                {t("admin.next")}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Reset Password Modal */}
      <AnimatePresence>
        {showResetPasswordModal && selectedUser && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-md shadow-2xl border border-slate-100 dark:border-slate-700"
            >
              <div className="p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-500 to-rose-500 flex items-center justify-center shadow text-white">
                      <FaKey />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-slate-800 dark:text-white">
                        {t("admin.resetPassword")}
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {t("admin.setNewPassword")}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowResetPasswordModal(false);
                      setSelectedUser(null);
                      setNewPassword("");
                    }}
                    className="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-center text-slate-500"
                  >
                    <FaTimes />
                  </button>
                </div>

                <div className="bg-slate-50 dark:bg-slate-900 rounded-xl p-3.5 flex items-center gap-3 border border-slate-100 dark:border-slate-700">
                  <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-teal-500 to-sky-500 flex items-center justify-center text-white font-bold">
                    {selectedUser.fullName?.[0]?.toUpperCase() || "U"}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-slate-800 dark:text-white truncate">
                      {selectedUser.fullName}
                    </p>
                    <p className="text-xs text-slate-500 truncate">{selectedUser.email}</p>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    {t("admin.newPassword")} *
                  </label>
                  <input
                    type="password"
                    className="w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder={t("admin.minimumPasswordLength")}
                  />
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setShowResetPasswordModal(false);
                      setSelectedUser(null);
                      setNewPassword("");
                    }}
                    className="flex-1 px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-200 font-medium hover:bg-slate-50 dark:hover:bg-slate-700"
                  >
                    {t("common.cancel")}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!newPassword || newPassword.length < 6) {
                        toast.error(t("admin.passwordMinLengthError"));
                        return;
                      }
                      resetPasswordMutation.mutate({
                        id: selectedUser.id,
                        password: newPassword,
                      });
                    }}
                    disabled={resetPasswordMutation.isPending}
                    className="flex-1 px-4 py-2.5 bg-[#0EA5E9] hover:bg-[#0284C7] text-white rounded-xl font-bold hover:shadow-lg transition-all disabled:opacity-50"
                  >
                    {resetPasswordMutation.isPending ? t("admin.processing") : t("common.confirm")}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminUsersPage;
