import React, { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import toast from "react-hot-toast";
import {
  FaPlus,
  FaTrash,
  FaClock,
  FaCalendarAlt,
  FaMoneyBillWave,
  FaEdit,
  FaPlay,
  FaPause,
  FaSyncAlt,
  FaSearch,
  FaArrowUp,
  FaArrowDown,
  FaCheck,
} from "react-icons/fa";
import api from "../../api/axios";
import { getCategories } from "../../api/categories";
import CategoryIcon from "../../components/categories/CategoryIcon";
import CategorySelector, { CategoryOption } from "../../components/categories/CategorySelector";

type Frequency = "DAILY" | "WEEKLY" | "MONTHLY" | "YEARLY";
type Status = "ACTIVE" | "PAUSED";

interface RecurringTransaction {
  id: number;
  category: CategoryOption;
  amount: number;
  currency: string;
  frequency: Frequency;
  startDate: string;
  endDate?: string | null;
  lastExecutedDate?: string | null;
  note?: string;
  status: Status;
}

interface RecurringFormState {
  type: "expense" | "income";
  categoryId: number | null;
  amount: string;
  currency: string;
  frequency: Frequency;
  startDate: string;
  endDate: string;
  note: string;
  status: Status;
}

const FREQUENCY_LABELS: Record<Frequency, string> = {
  DAILY: "Hàng ngày",
  WEEKLY: "Hàng tuần",
  MONTHLY: "Hàng tháng",
  YEARLY: "Hàng năm",
};

const getDefaultForm = (): RecurringFormState => ({
  type: "expense",
  categoryId: null,
  amount: "",
  currency: "VND",
  frequency: "MONTHLY",
  startDate: format(new Date(), "yyyy-MM-dd"),
  endDate: "",
  note: "",
  status: "ACTIVE",
});

const RecurringTransactionsPage: React.FC = () => {
  const queryClient = useQueryClient();

  const [statusFilter, setStatusFilter] = useState<"ALL" | Status>("ALL");
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<RecurringTransaction | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<RecurringTransaction | null>(null);
  const [form, setForm] = useState<RecurringFormState>(getDefaultForm());
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { data: recurringList = [], isLoading } = useQuery<RecurringTransaction[]>({
    queryKey: ["recurring-transactions"],
    queryFn: async () => {
      const response = await api.get("/recurring-transactions");
      return response.data.data || [];
    },
  });

  const { data: categories = [], isLoading: categoriesLoading } = useQuery<CategoryOption[]>({
    queryKey: ["categories"],
    queryFn: getCategories,
  });

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ["recurring-transactions"] });
    queryClient.invalidateQueries({ queryKey: ["transactions"] });
    queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    queryClient.invalidateQueries({ queryKey: ["reports"] });
  };

  const saveMutation = useMutation({
    mutationFn: async (payload: {
      id?: number;
      body: {
        categoryId: number;
        amount: number;
        currency: string;
        frequency: Frequency;
        startDate: string;
        endDate: string | null;
        note: string;
        status: Status;
      };
    }) => {
      if (payload.id) {
        const res = await api.put(`/recurring-transactions/${payload.id}`, payload.body);
        return res.data;
      }
      const res = await api.post("/recurring-transactions", payload.body);
      return res.data;
    },
    onSuccess: () => {
      toast.success(
        editingItem
          ? "Cập nhật giao dịch định kỳ thành công!"
          : "Đã thêm giao dịch định kỳ mới!"
      );
      invalidateAll();
      setShowModal(false);
      setEditingItem(null);
      setForm(getDefaultForm());
      setErrors({});
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Không thể lưu cấu hình giao dịch định kỳ";
      toast.error(msg);
    },
  });

  const toggleMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await api.patch(`/recurring-transactions/${id}/toggle`);
      return res.data;
    },
    onSuccess: (res) => {
      const nextStatus = res?.data?.status;
      toast.success(
        nextStatus === "ACTIVE" ? "Đã kích hoạt lại lịch định kỳ" : "Đã tạm dừng lịch định kỳ"
      );
      invalidateAll();
    },
    onError: () => {
      toast.error("Không thể cập nhật trạng thái");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/recurring-transactions/${id}`);
    },
    onSuccess: () => {
      toast.success("Đã xóa giao dịch định kỳ");
      setDeleteTarget(null);
      invalidateAll();
    },
    onError: () => {
      toast.error("Lỗi khi xóa giao dịch định kỳ");
    },
  });

  const processNowMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post("/recurring-transactions/process");
      return res.data;
    },
    onSuccess: (res) => {
      const count = res?.data ?? 0;
      if (count > 0) {
        toast.success(`Đã tự động tạo ${count} giao dịch đến hạn hôm nay!`);
      } else {
        toast.success("Đã kiểm tra: hiện chưa có giao dịch định kỳ nào đến hạn hôm nay.");
      }
      invalidateAll();
    },
    onError: () => {
      toast.error("Lỗi khi chạy xử lý giao dịch định kỳ");
    },
  });

  const openCreateModal = () => {
    setEditingItem(null);
    setForm(getDefaultForm());
    setErrors({});
    setShowModal(true);
  };

  const openEditModal = (item: RecurringTransaction) => {
    setEditingItem(item);
    setForm({
      type: item.category?.type === "income" ? "income" : "expense",
      categoryId: item.category?.id ?? null,
      amount: String(item.amount),
      currency: item.currency || "VND",
      frequency: item.frequency || "MONTHLY",
      startDate: item.startDate || format(new Date(), "yyyy-MM-dd"),
      endDate: item.endDate || "",
      note: item.note || "",
      status: item.status || "ACTIVE",
    });
    setErrors({});
    setShowModal(true);
  };

  const validateForm = () => {
    const nextErrors: Record<string, string> = {};
    if (!form.categoryId) {
      nextErrors.categoryId = "Vui lòng chọn danh mục";
    }
    const amt = Number(form.amount);
    if (!form.amount || isNaN(amt) || amt <= 0) {
      nextErrors.amount = "Số tiền phải lớn hơn 0";
    }
    if (!form.startDate) {
      nextErrors.startDate = "Vui lòng chọn ngày bắt đầu";
    }
    if (form.endDate && form.startDate && form.endDate < form.startDate) {
      nextErrors.endDate = "Ngày kết thúc phải sau ngày bắt đầu";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm() || !form.categoryId) return;

    saveMutation.mutate({
      id: editingItem?.id,
      body: {
        categoryId: form.categoryId,
        amount: Number(form.amount),
        currency: form.currency || "VND",
        frequency: form.frequency,
        startDate: form.startDate,
        endDate: form.endDate ? form.endDate : null,
        note: form.note.trim(),
        status: form.status,
      },
    });
  };

  const filteredList = useMemo(() => {
    return recurringList.filter((item) => {
      if (statusFilter !== "ALL" && item.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const matchesName = item.category?.name?.toLowerCase().includes(q);
        const matchesNote = item.note?.toLowerCase().includes(q);
        if (!matchesName && !matchesNote) return false;
      }
      return true;
    });
  }, [recurringList, statusFilter, search]);

  const summary = useMemo(() => {
    const activeItems = recurringList.filter((i) => i.status === "ACTIVE");
    const toMonthlyFactor = (freq: Frequency) => {
      switch (freq) {
        case "DAILY":
          return 30;
        case "WEEKLY":
          return 4;
        case "MONTHLY":
          return 1;
        case "YEARLY":
          return 1 / 12;
      }
    };
    let monthlyExpense = 0;
    let monthlyIncome = 0;
    activeItems.forEach((item) => {
      const est = Number(item.amount || 0) * toMonthlyFactor(item.frequency);
      if (item.category?.type === "income") monthlyIncome += est;
      else monthlyExpense += est;
    });

    return {
      activeCount: activeItems.length,
      totalCount: recurringList.length,
      monthlyExpense,
      monthlyIncome,
    };
  }, [recurringList]);

  if (isLoading) {
    return (
      <div className="p-12 text-center">
        <span className="loading loading-spinner loading-lg text-[#00C4B4]"></span>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pt-2">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white tracking-tight">
            Giao dịch định kỳ
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">
            Thiết lập các khoản thu/chi lặp lại tự động (tiền nhà, lương, hóa đơn...)
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={() => processNowMutation.mutate()}
            disabled={processNowMutation.isPending}
            className="btn btn-outline border-[#0EA5E9] text-[#0EA5E9] hover:bg-[#0EA5E9] hover:text-white hover:border-[#0EA5E9] gap-2"
            title="Kiểm tra và tạo ngay các giao dịch đến hạn hôm nay"
          >
            <FaSyncAlt className={processNowMutation.isPending ? "animate-spin" : ""} />
            Chạy xử lý hôm nay
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            className="btn bg-[#0EA5E9] hover:bg-[#0284C7] border-none text-white gap-2 shadow-sm"
          >
            <FaPlus /> Thêm cấu hình
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Đang hoạt động
          </p>
          <p className="text-2xl font-black text-slate-800 dark:text-white mt-1">
            {summary.activeCount}{" "}
            <span className="text-sm font-medium text-slate-400">
              / {summary.totalCount} cấu hình
            </span>
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-500">
            Dự kiến thu / tháng
          </p>
          <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
            +{new Intl.NumberFormat("vi-VN").format(Math.round(summary.monthlyIncome))} đ
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-rose-500">
            Dự kiến chi / tháng
          </p>
          <p className="text-2xl font-black text-rose-600 dark:text-rose-400 mt-1">
            -{new Intl.NumberFormat("vi-VN").format(Math.round(summary.monthlyExpense))} đ
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700">
        <div className="flex items-center gap-2 flex-wrap">
          {(
            [
              { key: "ALL", label: `Tất cả (${recurringList.length})` },
              { key: "ACTIVE", label: `Đang chạy (${summary.activeCount})` },
              {
                key: "PAUSED",
                label: `Tạm dừng (${recurringList.length - summary.activeCount})`,
              },
            ] as const
          ).map((tab) => (
            <button
              type="button"
              key={tab.key}
              onClick={() => setStatusFilter(tab.key)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${
                statusFilter === tab.key
                  ? "border-[#0EA5E9] bg-[#0EA5E9]/10 text-[#0EA5E9]"
                  : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-[#0EA5E9]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={13} />
          <input
            type="text"
            placeholder="Tìm theo danh mục, ghi chú..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:w-64 pl-9 pr-4 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:border-[#00C4B4] focus:outline-none text-slate-700 dark:text-slate-100"
          />
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredList.map((item) => {
          const isIncome = item.category?.type === "income";
          return (
            <div
              key={item.id}
              className="card bg-white dark:bg-slate-800 shadow-sm hover:shadow-xl transition-all border border-slate-200 dark:border-slate-700"
            >
              <div className="card-body p-5">
                <div className="flex justify-between items-start gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-12 h-12 rounded-xl border-2 flex items-center justify-center flex-shrink-0 ${
                        isIncome
                          ? "bg-green-50 dark:bg-green-950/40 border-green-200 dark:border-green-800 text-green-600 dark:text-green-400"
                          : "bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400"
                      }`}
                    >
                      <CategoryIcon icon={item.category?.icon} className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-lg text-slate-800 dark:text-white truncate">
                        {item.category?.name || "Danh mục"}
                      </h3>
                      <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                        <span className="badge badge-ghost badge-sm text-xs">
                          {FREQUENCY_LABELS[item.frequency] || item.frequency}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            isIncome
                              ? "bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300"
                              : "bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300"
                          }`}
                        >
                          {isIncome ? "Thu nhập" : "Chi tiêu"}
                        </span>
                      </div>
                    </div>
                  </div>
                  <span
                    className={`badge badge-sm font-semibold ${
                      item.status === "ACTIVE"
                        ? "badge-success text-white"
                        : "badge-warning text-white"
                    }`}
                  >
                    {item.status === "ACTIVE" ? "Đang chạy" : "Tạm dừng"}
                  </span>
                </div>

                <div className="mt-4 space-y-2">
                  <div
                    className={`flex items-center text-2xl font-black ${
                      isIncome
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-rose-600 dark:text-rose-400"
                    }`}
                  >
                    <FaMoneyBillWave className="mr-2 text-lg opacity-60" />
                    {isIncome ? "+" : "-"}
                    {new Intl.NumberFormat("vi-VN").format(item.amount)} {item.currency || "VND"}
                  </div>

                  <div className="flex items-center text-slate-500 dark:text-slate-400 text-xs gap-3 flex-wrap">
                    <span className="flex items-center gap-1">
                      <FaCalendarAlt /> Bắt đầu: {item.startDate}
                    </span>
                    {item.endDate && <span>• Kết thúc: {item.endDate}</span>}
                  </div>

                  {item.lastExecutedDate && (
                    <div className="text-xs text-slate-400">
                      Chạy gần nhất: {item.lastExecutedDate}
                    </div>
                  )}

                  {item.note && (
                    <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-xl text-sm text-slate-600 dark:text-slate-300 italic">
                      "{item.note}"
                    </div>
                  )}
                </div>

                <div className="card-actions justify-between items-center mt-4 pt-3 border-t border-slate-100 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() => toggleMutation.mutate(item.id)}
                    disabled={toggleMutation.isPending}
                    className="btn btn-xs gap-1.5 btn-outline border-[#0EA5E9] text-[#0EA5E9] hover:bg-[#0EA5E9] hover:text-white hover:border-[#0EA5E9]"
                  >
                    {item.status === "ACTIVE" ? (
                      <>
                        <FaPause size={10} /> Tạm dừng
                      </>
                    ) : (
                      <>
                        <FaPlay size={10} /> Kích hoạt
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      className="btn btn-ghost btn-sm text-blue-600 dark:text-blue-400 gap-1"
                    >
                      <FaEdit /> Sửa
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="btn btn-ghost btn-sm text-red-500 gap-1"
                    >
                      <FaTrash /> Xóa
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {filteredList.length === 0 && (
          <div className="col-span-full py-16 bg-white dark:bg-slate-800 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700 text-center">
            <FaClock className="mx-auto text-5xl text-slate-300 dark:text-slate-600 mb-4" />
            <h3 className="text-xl font-medium text-slate-600 dark:text-slate-300">
              Chưa có giao dịch định kỳ phù hợp
            </h3>
            <p className="text-slate-400 mt-2 mb-5 text-sm">
              Thêm cấu hình như tiền nhà, tiền lương, tiền mạng để hệ thống tự động ghi chép
            </p>
            <button
              type="button"
              onClick={openCreateModal}
              className="btn bg-[#0EA5E9] hover:bg-[#0284C7] border-none text-white gap-2"
            >
              <FaPlus /> Thêm cấu hình đầu tiên
            </button>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="modal modal-open z-50">
          <div className="modal-box max-w-2xl bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg">
                {editingItem ? "Cập nhật giao dịch định kỳ" : "Thêm giao dịch định kỳ mới"}
              </h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="btn btn-sm btn-circle btn-ghost"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Loại Thu / Chi */}
              <div>
                <label className="block text-sm font-semibold mb-2">Loại giao dịch</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, type: "expense", categoryId: null })}
                    className={`p-3 rounded-xl border-2 flex items-center gap-3 transition-all ${
                      form.type === "expense"
                        ? "border-red-500 bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 font-bold"
                        : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    <FaArrowDown /> Chi tiêu định kỳ
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, type: "income", categoryId: null })}
                    className={`p-3 rounded-xl border-2 flex items-center gap-3 transition-all ${
                      form.type === "income"
                        ? "border-green-500 bg-green-50 dark:bg-green-950/40 text-green-600 dark:text-green-400 font-bold"
                        : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    <FaArrowUp /> Thu nhập định kỳ
                  </button>
                </div>
              </div>

              {/* Chọn danh mục theo đúng giao diện từng danh mục */}
              <div>
                <label className="block text-sm font-semibold mb-2">
                  Danh mục <span className="text-red-500">*</span>
                </label>
                <CategorySelector
                  categories={categories}
                  selectedId={form.categoryId}
                  onSelect={(id) => {
                    setForm({ ...form, categoryId: id });
                    if (errors.categoryId) setErrors({ ...errors, categoryId: "" });
                  }}
                  type={form.type}
                  allowCreate
                  allowDelete
                  loading={categoriesLoading}
                  error={errors.categoryId}
                />
              </div>

              {/* Số tiền & Tiền tệ */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold mb-2">
                    Số tiền <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="1000"
                    placeholder="Ví dụ: 3500000"
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                    className={`w-full px-4 py-3 rounded-xl border-2 bg-white dark:bg-slate-900 focus:border-[#00C4B4] focus:outline-none text-lg font-bold ${
                      errors.amount ? "border-red-500" : "border-slate-200 dark:border-slate-700"
                    }`}
                  />
                  {errors.amount && (
                    <p className="text-xs text-red-500 mt-1">{errors.amount}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">Tiền tệ</label>
                  <select
                    value={form.currency}
                    onChange={(e) => setForm({ ...form, currency: e.target.value })}
                    className="w-full px-4 py-3.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:border-[#00C4B4] focus:outline-none"
                  >
                    <option value="VND">VND</option>
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                    <option value="JPY">JPY</option>
                  </select>
                </div>
              </div>

              {/* Chu kỳ & Trạng thái */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-2">Chu kỳ lặp lại</label>
                  <select
                    value={form.frequency}
                    onChange={(e) =>
                      setForm({ ...form, frequency: e.target.value as Frequency })
                    }
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:border-[#00C4B4] focus:outline-none"
                  >
                    <option value="DAILY">Hàng ngày</option>
                    <option value="WEEKLY">Hàng tuần</option>
                    <option value="MONTHLY">Hàng tháng</option>
                    <option value="YEARLY">Hàng năm</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">Trạng thái</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as Status })}
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:border-[#00C4B4] focus:outline-none"
                  >
                    <option value="ACTIVE">Đang hoạt động</option>
                    <option value="PAUSED">Tạm dừng</option>
                  </select>
                </div>
              </div>

              {/* Ngày bắt đầu & Kết thúc */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Ngày bắt đầu <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={form.startDate}
                    onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                    className={`w-full px-4 py-3 rounded-xl border-2 bg-white dark:bg-slate-900 focus:border-[#00C4B4] focus:outline-none ${
                      errors.startDate ? "border-red-500" : "border-slate-200 dark:border-slate-700"
                    }`}
                  />
                  {errors.startDate && (
                    <p className="text-xs text-red-500 mt-1">{errors.startDate}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Ngày kết thúc (không bắt buộc)
                  </label>
                  <input
                    type="date"
                    value={form.endDate}
                    onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                    className={`w-full px-4 py-3 rounded-xl border-2 bg-white dark:bg-slate-900 focus:border-[#00C4B4] focus:outline-none ${
                      errors.endDate ? "border-red-500" : "border-slate-200 dark:border-slate-700"
                    }`}
                  />
                  {errors.endDate && (
                    <p className="text-xs text-red-500 mt-1">{errors.endDate}</p>
                  )}
                </div>
              </div>

              {/* Ghi chú */}
              <div>
                <label className="block text-sm font-semibold mb-2">Ghi chú</label>
                <textarea
                  rows={2}
                  placeholder="Ví dụ: Tiền thuê trọ đầu tháng, Lương công ty..."
                  value={form.note}
                  onChange={(e) => setForm({ ...form, note: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:border-[#00C4B4] focus:outline-none resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-6 py-2.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 font-semibold"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saveMutation.isPending}
                  className="px-6 py-2.5 rounded-xl bg-[#0EA5E9] hover:bg-[#0284C7] text-white font-semibold flex items-center gap-2 disabled:opacity-50 transition-colors"
                >
                  <FaCheck size={13} />
                  {saveMutation.isPending
                    ? "Đang lưu..."
                    : editingItem
                    ? "Cập nhật"
                    : "Lưu cấu hình"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteTarget && (
        <div className="modal modal-open z-50">
          <div className="modal-box bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100">
            <h3 className="font-bold text-lg">Xác nhận xóa cấu hình</h3>
            <p className="py-4 text-slate-600 dark:text-slate-300">
              Bạn có chắc chắn muốn xóa giao dịch định kỳ{" "}
              <strong>{deleteTarget.category?.name}</strong> (
              {new Intl.NumberFormat("vi-VN").format(deleteTarget.amount)}{" "}
              {deleteTarget.currency})?
            </p>
            <div className="modal-action">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="btn"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={deleteMutation.isPending}
                onClick={() => deleteMutation.mutate(deleteTarget.id)}
                className="btn btn-error text-white"
              >
                {deleteMutation.isPending ? "Đang xóa..." : "Xóa"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecurringTransactionsPage;
