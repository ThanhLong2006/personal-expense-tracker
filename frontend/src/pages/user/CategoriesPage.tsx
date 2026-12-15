import { useState, useMemo, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import {
  FaPlus,
  FaTrashCan,
  FaChartSimple,
  FaMagnifyingGlass,
  FaFilter,
  FaEllipsisVertical,
  FaPen,
  FaCheck,
  FaLayerGroup,
  FaArrowTrendUp,
  FaArrowTrendDown,
  FaCoins,
  FaLock,
} from "react-icons/fa6";
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../../api/categories";
import api from "../../api/axios";
import CategoryIcon, { AVAILABLE_CATEGORY_ICONS } from "../../components/categories/CategoryIcon";
import CategorySelector from "../../components/categories/CategorySelector";

interface Category {
  id: number;
  name: string;
  color?: string;
  icon?: string;
  type: "expense" | "income";
  systemDefault?: boolean;
  parentId?: number | null;
  transactionCount?: number;
  totalAmount?: number;
  createdAt?: string;
  updatedAt?: string;
}

interface CategoryForm {
  name: string;
  color: string;
  icon: string;
  type: "expense" | "income";
  parentId?: number | null;
}

interface Filter {
  search: string;
  type: "all" | "income" | "expense";
  ownership: "all" | "custom" | "system";
  sortBy: "name" | "count" | "amount" | "date";
  sortOrder: "asc" | "desc";
}

const CategoriesPage = () => {
  const queryClient = useQueryClient();

  const extractErrorMessage = (err: unknown, fallback = "Lỗi") => {
    if (!err) return fallback;
    if (typeof err === "string") return err;
    const axiosLike = err as { response?: { data?: { message?: string } } };
    if (axiosLike.response?.data?.message) return axiosLike.response.data.message;
    if (err instanceof Error) return err.message;
    return fallback;
  };

  const [filters, setFilters] = useState<Filter>({
    search: "",
    type: "all",
    ownership: "all",
    sortBy: "name",
    sortOrder: "asc",
  });

  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<number[]>([]);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [showStatistics, setShowStatistics] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const [categoryName, setCategoryName] = useState("");
  const [categoryType, setCategoryType] = useState<"expense" | "income">("expense");
  const [selectedIcon, setSelectedIcon] = useState("FaUtensils");
  const [parentId, setParentId] = useState<number | null>(null);

  // Query danh mục
  const { data: rawCategories, isLoading } = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
  });

  // Query giao dịch để tính số lượng & tổng tiền theo danh mục
  const { data: transactionsList } = useQuery({
    queryKey: ["categories", "tx-summary"],
    queryFn: async () => {
      const res = await api.get("/transactions", { params: { page: 0, size: 10000 } });
      return res.data?.data?.content || [];
    },
  });

  // Ghép thống kê vào danh mục
  const categories = useMemo<Category[]>(() => {
    const base = ((rawCategories as Category[]) || []).map((c) => ({ ...c }));
    const countMap = new Map<number, { count: number; total: number }>();

    if (Array.isArray(transactionsList)) {
      transactionsList.forEach((tx: { amount?: number | string; category?: { id?: number } }) => {
        const catId = tx.category?.id;
        if (!catId) return;
        const curr = countMap.get(catId) || { count: 0, total: 0 };
        curr.count += 1;
        curr.total += Number(tx.amount || 0);
        countMap.set(catId, curr);
      });
    }

    return base.map((c) => {
      const stat = countMap.get(c.id);
      return {
        ...c,
        transactionCount: stat?.count ?? c.transactionCount ?? 0,
        totalAmount: stat?.total ?? c.totalAmount ?? 0,
      };
    });
  }, [rawCategories, transactionsList]);

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ["categories"] });
    queryClient.invalidateQueries({ queryKey: ["transactions"] });
    queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    queryClient.invalidateQueries({ queryKey: ["statistics-category"] });
  };

  const resetModalForm = () => {
    setCategoryName("");
    setSelectedIcon("FaUtensils");
    setCategoryType("expense");
    setParentId(null);
  };

  const createMutation = useMutation({
    mutationFn: createCategory,
    onSuccess: () => {
      invalidateAll();
      toast.success("Thêm danh mục thành công");
      setShowAddModal(false);
      resetModalForm();
    },
    onError: (err: unknown) => toast.error(extractErrorMessage(err, "Lỗi thêm danh mục")),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: CategoryForm }) => updateCategory(id, data),
    onSuccess: () => {
      invalidateAll();
      toast.success("Cập nhật danh mục thành công");
      setShowEditModal(false);
      setEditingCategory(null);
      resetModalForm();
    },
    onError: (err: unknown) => toast.error(extractErrorMessage(err, "Lỗi cập nhật danh mục")),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteCategory,
    onSuccess: () => {
      invalidateAll();
      toast.success("Đã xóa danh mục");
      setShowDeleteModal(false);
      setEditingCategory(null);
      setSelectedCategories([]);
    },
    onError: (err: unknown) => toast.error(extractErrorMessage(err, "Lỗi xóa danh mục")),
  });

  const deleteManyMutation = useMutation({
    mutationFn: async (ids: number[]) => {
      await Promise.all(ids.map((id) => deleteCategory(id)));
    },
    onSuccess: () => {
      toast.success("Xóa các danh mục thành công!");
      setSelectedCategories([]);
      invalidateAll();
    },
    onError: (err: unknown) => {
      toast.error(extractErrorMessage(err, "Lỗi xóa danh mục"));
    },
  });

  const processedCategories = useMemo(() => {
    let result = [...categories];

    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      result = result.filter((c) => c.name?.toLowerCase().includes(searchLower));
    }

    if (filters.type !== "all") {
      result = result.filter((c) => c.type === filters.type);
    }

    if (filters.ownership === "custom") {
      result = result.filter((c) => !c.systemDefault);
    } else if (filters.ownership === "system") {
      result = result.filter((c) => Boolean(c.systemDefault));
    }

    result.sort((a, b) => {
      let comparison = 0;
      switch (filters.sortBy) {
        case "name":
          comparison = a.name.localeCompare(b.name);
          break;
        case "count":
          comparison = (a.transactionCount || 0) - (b.transactionCount || 0);
          break;
        case "amount":
          comparison = (a.totalAmount || 0) - (b.totalAmount || 0);
          break;
        case "date":
          comparison =
            new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime();
          break;
      }
      return filters.sortOrder === "asc" ? comparison : -comparison;
    });

    return result;
  }, [categories, filters]);

  const deletableVisibleIds = useMemo(
    () => processedCategories.filter((c) => !c.systemDefault).map((c) => c.id),
    [processedCategories]
  );

  const statistics = useMemo(() => {
    const total = categories.length;
    const income = categories.filter((c) => c.type === "income").length;
    const expense = categories.filter((c) => c.type === "expense").length;
    const totalTransactions = categories.reduce((sum, c) => sum + (c.transactionCount || 0), 0);
    const totalAmount = categories.reduce((sum, c) => sum + (c.totalAmount || 0), 0);

    return { total, income, expense, totalTransactions, totalAmount };
  }, [categories]);

  const formatCurrency = useCallback((value: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    }).format(value);
  }, []);

  const handleSubmit = useCallback(() => {
    if (!categoryName.trim()) {
      toast.error("Vui lòng nhập tên danh mục");
      return;
    }

    const data: CategoryForm = {
      name: categoryName.trim(),
      type: categoryType,
      icon: selectedIcon,
      color: categoryType === "income" ? "#10B981" : "#EF4444",
      parentId: parentId,
    };

    createMutation.mutate(data);
  }, [categoryName, categoryType, selectedIcon, parentId, createMutation]);

  const handleEdit = useCallback((category: Category) => {
    setEditingCategory(category);
    setCategoryName(category.name);
    setSelectedIcon(category.icon || "FaUtensils");
    setCategoryType(category.type);
    setParentId(category.parentId ?? null);
    setShowEditModal(true);
  }, []);

  const handleUpdate = useCallback(() => {
    if (!editingCategory || !categoryName.trim()) {
      toast.error("Vui lòng nhập tên danh mục");
      return;
    }

    const data: CategoryForm = {
      name: categoryName.trim(),
      icon: selectedIcon,
      color: categoryType === "income" ? "#10B981" : "#EF4444",
      type: categoryType,
      parentId: parentId,
    };

    updateMutation.mutate({ id: editingCategory.id, data });
  }, [editingCategory, categoryName, selectedIcon, categoryType, parentId, updateMutation]);

  const handleDelete = useCallback((category: Category) => {
    if (category.systemDefault) {
      toast.error("Không thể xóa danh mục mặc định của hệ thống");
      return;
    }
    setEditingCategory(category);
    setShowDeleteModal(true);
  }, []);

  const handleConfirmDelete = useCallback(() => {
    if (editingCategory) {
      deleteMutation.mutate(editingCategory.id);
    }
  }, [editingCategory, deleteMutation]);

  const handleDeleteSelected = useCallback(() => {
    if (selectedCategories.length === 0) return;
    if (window.confirm(`Bạn có chắc muốn xóa ${selectedCategories.length} danh mục đã chọn?`)) {
      deleteManyMutation.mutate(selectedCategories);
    }
  }, [selectedCategories, deleteManyMutation]);

  const handleToggleCategory = useCallback((category: Category) => {
    if (category.systemDefault) {
      toast.error("Danh mục hệ thống không thể xóa hàng loạt");
      return;
    }
    setSelectedCategories((prev) =>
      prev.includes(category.id)
        ? prev.filter((id) => id !== category.id)
        : [...prev, category.id]
    );
  }, []);

  const handleSelectAll = useCallback(() => {
    if (deletableVisibleIds.length === 0) {
      toast("Chỉ có danh mục của riêng bạn mới có thể chọn để xóa");
      return;
    }
    if (selectedCategories.length === deletableVisibleIds.length) {
      setSelectedCategories([]);
    } else {
      setSelectedCategories(deletableVisibleIds);
    }
  }, [selectedCategories.length, deletableVisibleIds]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pt-2">
        <div>
          <h1 className="text-3xl font-bold mb-2 text-slate-800 dark:text-white tracking-tight">
            Quản lý danh mục
          </h1>

          <div className="flex items-center gap-2 group">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00C4B4] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#00C4B4]"></span>
            </span>

            <span className="text-[13px] font-medium text-slate-400">
              Tổng số danh mục hiện có:
              <span className="text-slate-600 dark:text-slate-200 font-bold ml-1 italic group-hover:text-[#00C4B4] transition-colors">
                {statistics.total > 0 ? `${statistics.total} danh mục` : "Chưa có danh mục"}
              </span>
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={() => {
              resetModalForm();
              setShowAddModal(true);
            }}
            className="btn border-none bg-[#0EA5E9] hover:bg-[#0284C7] text-white gap-2 transition-all duration-300 shadow-sm"
          >
            <FaPlus size={14} />
            <span className="font-bold">Thêm danh mục</span>
          </button>

          <button
            type="button"
            onClick={() => setShowStatistics(!showStatistics)}
            className={`btn gap-2 transition-all duration-300 ${
              showStatistics
                ? "bg-[#0EA5E9] text-white border-none hover:bg-[#0284C7]"
                : "btn-outline border-[#0EA5E9]/50 text-[#0EA5E9] hover:bg-[#0EA5E9] hover:text-white hover:border-[#0EA5E9]"
            }`}
          >
            <FaChartSimple size={14} />
            <span className="font-semibold">Thống kê</span>
          </button>
        </div>
      </div>

      {/* Statistics Panel */}
      <AnimatePresence>
        {showStatistics && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-gradient-to-r from-slate-100/80 via-blue-100/50 to-purple-100/50 dark:from-slate-800 dark:via-slate-800 dark:to-slate-900 backdrop-blur-sm border border-white/40 dark:border-slate-700 rounded-2xl shadow-sm overflow-hidden relative"
          >
            <div className="p-6 relative z-10">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl border-2 border-slate-200 dark:border-slate-700 flex items-center justify-center">
                    <FaChartSimple className="text-slate-600 dark:text-slate-300 text-lg" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-800 dark:text-white">
                      Thống kê danh mục
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Tổng quan danh mục hiện tại
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border-2 border-slate-200 dark:border-slate-700 hover:border-[#00C4B4] transition-all duration-300 group">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-[#00C4B4] uppercase tracking-wider">
                      Tổng danh mục
                    </span>
                    <div className="w-6 h-6 rounded-lg border border-[#00C4B4]/30 flex items-center justify-center">
                      <FaLayerGroup className="text-[#00C4B4] text-sm" />
                    </div>
                  </div>
                  <div className="text-2xl font-black text-slate-800 dark:text-white leading-none">
                    {statistics.total}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">Danh mục hiện có</div>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border-2 border-slate-200 dark:border-slate-700 hover:border-green-500 transition-all duration-300 group">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-green-600 uppercase tracking-wider">
                      Thu nhập
                    </span>
                    <div className="w-6 h-6 rounded-lg border border-green-500/30 flex items-center justify-center">
                      <FaArrowTrendUp className="text-green-600 text-sm" />
                    </div>
                  </div>
                  <div className="text-2xl font-black text-slate-800 dark:text-white leading-none">
                    {statistics.income}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">Danh mục thu nhập</div>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border-2 border-slate-200 dark:border-slate-700 hover:border-red-500 transition-all duration-300 group">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-red-600 uppercase tracking-wider">
                      Chi tiêu
                    </span>
                    <div className="w-6 h-6 rounded-lg border border-red-500/30 flex items-center justify-center">
                      <FaArrowTrendDown className="text-red-600 text-sm" />
                    </div>
                  </div>
                  <div className="text-2xl font-black text-slate-800 dark:text-white leading-none">
                    {statistics.expense}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">Danh mục chi tiêu</div>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border-2 border-slate-200 dark:border-slate-700 hover:border-purple-500 transition-all duration-300 group">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-purple-600 uppercase tracking-wider">
                      Tổng tiền
                    </span>
                    <div className="w-6 h-6 rounded-lg border border-purple-500/30 flex items-center justify-center">
                      <FaCoins className="text-purple-600 text-sm" />
                    </div>
                  </div>
                  <div className="text-xl font-black text-slate-800 dark:text-white leading-none truncate">
                    {formatCurrency(statistics.totalAmount)}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    {statistics.totalTransactions} giao dịch
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filters and Search */}
      <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-800 dark:text-white">
          Danh sách danh mục ({processedCategories.length})
        </h2>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <FaMagnifyingGlass
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400"
              size={14}
            />
            <input
              type="text"
              placeholder="Tìm kiếm danh mục..."
              value={filters.search}
              onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
              className="w-full sm:w-[240px] h-10 pl-9 pr-4 bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-xl focus:border-[#00C4B4] focus:outline-none transition-all duration-200 text-sm text-slate-700 dark:text-slate-200 placeholder-slate-400"
            />
          </div>

          <select
            value={`${filters.sortBy}-${filters.sortOrder}`}
            onChange={(e) => {
              const [sortBy, sortOrder] = e.target.value.split("-") as [
                Filter["sortBy"],
                Filter["sortOrder"]
              ];
              setFilters((prev) => ({ ...prev, sortBy, sortOrder }));
            }}
            className="h-10 bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-xl px-3 text-sm text-slate-700 dark:text-slate-200 focus:border-[#00C4B4] focus:outline-none"
          >
            <option value="name-asc">Tên A-Z</option>
            <option value="name-desc">Tên Z-A</option>
            <option value="count-desc">Nhiều giao dịch nhất</option>
            <option value="amount-desc">Tổng tiền lớn nhất</option>
            <option value="date-desc">Mới nhất</option>
            <option value="date-asc">Lâu nhất</option>
          </select>

          <button
            type="button"
            onClick={() => setShowFilters((prev) => !prev)}
            className={`px-4 h-10 rounded-xl border-2 font-medium text-sm transition-all duration-200 flex items-center gap-2 ${
              showFilters || filters.ownership !== "all"
                ? "border-[#0EA5E9] bg-[#0EA5E9] text-white"
                : "bg-white dark:bg-slate-800 border-[#0EA5E9]/40 text-[#0EA5E9] hover:border-[#0EA5E9] hover:bg-sky-50 dark:hover:bg-sky-950/40"
            }`}
          >
            <FaFilter size={13} />
            <span>Bộ lọc</span>
          </button>
        </div>
      </div>

      {/* Advanced Filter Bar */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 flex flex-wrap items-center justify-between gap-4 overflow-hidden"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-slate-600 dark:text-slate-300 mr-2">
                Nguồn danh mục:
              </span>
              {[
                { key: "all", label: "Tất cả" },
                { key: "custom", label: "Của tôi (có thể sửa/xóa)" },
                { key: "system", label: "Mặc định hệ thống" },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() =>
                    setFilters((prev) => ({
                      ...prev,
                      ownership: opt.key as Filter["ownership"],
                    }))
                  }
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                    filters.ownership === opt.key
                      ? "border-[#0EA5E9] bg-[#0EA5E9] text-white"
                      : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-[#0EA5E9]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() =>
                setFilters({
                  search: "",
                  type: "all",
                  ownership: "all",
                  sortBy: "name",
                  sortOrder: "asc",
                })
              }
              className="text-xs font-semibold text-rose-500 hover:underline"
            >
              Đặt lại bộ lọc
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Categories Grid */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
        <div className="p-6 border-b border-slate-200 dark:border-slate-700">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Type Filter Tabs */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setFilters((prev) => ({ ...prev, type: "all" }))}
                className={`px-4 py-2 rounded-lg border-2 font-medium text-sm transition-all duration-200 ${
                  filters.type === "all"
                    ? "border-[#0EA5E9] text-[#0EA5E9] bg-[#0EA5E9]/10"
                    : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-[#0EA5E9] bg-white dark:bg-slate-900"
                }`}
              >
                Tất cả ({statistics.total})
              </button>
              <button
                type="button"
                onClick={() => setFilters((prev) => ({ ...prev, type: "income" }))}
                className={`px-4 py-2 rounded-lg border-2 font-medium text-sm transition-all duration-200 ${
                  filters.type === "income"
                    ? "border-green-500 text-green-600 bg-green-50 dark:bg-green-950/30"
                    : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-green-500 bg-white dark:bg-slate-900"
                }`}
              >
                Thu nhập ({statistics.income})
              </button>
              <button
                type="button"
                onClick={() => setFilters((prev) => ({ ...prev, type: "expense" }))}
                className={`px-4 py-2 rounded-lg border-2 font-medium text-sm transition-all duration-200 ${
                  filters.type === "expense"
                    ? "border-red-500 text-red-600 bg-red-50 dark:bg-red-950/30"
                    : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-red-500 bg-white dark:bg-slate-900"
                }`}
              >
                Chi tiêu ({statistics.expense})
              </button>
            </div>

            {/* Select All Checkbox */}
            {deletableVisibleIds.length > 0 && (
              <div className="flex items-center gap-3 flex-wrap">
                {selectedCategories.length > 0 && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedCategories([])}
                      className="btn btn-sm border-2 border-blue-500 text-blue-600 bg-transparent hover:bg-blue-50"
                    >
                      Bỏ chọn
                    </button>
                    <button
                      type="button"
                      onClick={handleDeleteSelected}
                      className="btn btn-sm border-2 border-red-500 text-red-600 bg-transparent hover:bg-red-50"
                      disabled={deleteManyMutation.isPending}
                    >
                      Xóa ({selectedCategories.length} mục)
                    </button>
                  </div>
                )}
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={
                      deletableVisibleIds.length > 0 &&
                      selectedCategories.length === deletableVisibleIds.length
                    }
                    onChange={handleSelectAll}
                    className="checkbox checkbox-sm checkbox-primary"
                  />
                  <span className="text-sm text-slate-600 dark:text-slate-300">
                    Chọn danh mục của tôi
                  </span>
                </label>
              </div>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {isLoading ? (
            <div className="flex justify-center py-12">
              <div className="loading loading-spinner loading-lg text-[#00C4B4]"></div>
            </div>
          ) : processedCategories.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-slate-400 mb-4">Không có danh mục nào</div>
              <button
                type="button"
                onClick={() => {
                  resetModalForm();
                  setShowAddModal(true);
                }}
                className="btn btn-primary gap-2"
              >
                <FaPlus size={14} />
                Thêm danh mục đầu tiên
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {processedCategories.map((category, index) => {
                const isSelected = selectedCategories.includes(category.id);

                return (
                  <motion.div
                    key={category.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95, y: 15 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ delay: Math.min(index * 0.03, 0.3), duration: 0.25 }}
                    whileHover={{ scale: 1.02, transition: { duration: 0.15 } }}
                    className={`relative bg-white dark:bg-slate-900 rounded-xl p-4 border-2 transition-all duration-300 hover:shadow-lg ${
                      isSelected
                        ? "border-[#00C4B4] bg-[#00C4B4]/5 shadow-lg shadow-[#00C4B4]/20"
                        : "border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600"
                    }`}
                  >
                    {/* Selection Checkbox (chỉ hiện cho danh mục tự tạo) */}
                    {!category.systemDefault ? (
                      <div className="absolute top-2.5 left-2.5">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleCategory(category)}
                          className="checkbox checkbox-sm checkbox-primary"
                        />
                      </div>
                    ) : (
                      <div
                        className="absolute top-2.5 left-2.5 text-slate-300 dark:text-slate-600"
                        title="Danh mục mặc định hệ thống"
                      >
                        <FaLock size={12} />
                      </div>
                    )}

                    {/* Actions Menu */}
                    {!category.systemDefault && (
                      <div className="absolute top-2 right-2">
                        <div className="dropdown dropdown-end">
                          <div
                            tabIndex={0}
                            role="button"
                            className="btn btn-ghost btn-xs btn-circle hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            <FaEllipsisVertical size={14} />
                          </div>
                          <ul
                            tabIndex={0}
                            className="dropdown-content z-30 menu p-2 shadow-xl bg-white dark:bg-slate-800 rounded-xl w-36 border border-slate-200 dark:border-slate-700"
                          >
                            <li>
                              <button
                                type="button"
                                onClick={() => handleEdit(category)}
                                className="gap-2 hover:bg-blue-50 dark:hover:bg-blue-950/50 hover:text-blue-600"
                              >
                                <FaPen size={12} />
                                Sửa
                              </button>
                            </li>
                            <li>
                              <button
                                type="button"
                                onClick={() => handleDelete(category)}
                                className="gap-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50"
                              >
                                <FaTrashCan size={12} />
                                Xóa
                              </button>
                            </li>
                          </ul>
                        </div>
                      </div>
                    )}

                    {/* Category Content */}
                    <div className="mt-6 flex items-center gap-3">
                      <div
                        className={`flex items-center justify-center w-12 h-12 rounded-xl border-2 flex-shrink-0 transition-all duration-300 ${
                          category.type === "income"
                            ? "bg-green-50 dark:bg-green-950/40 border-green-200 dark:border-green-800 text-green-600 dark:text-green-400"
                            : "bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400"
                        }`}
                      >
                        <CategoryIcon icon={category.icon} className="w-5 h-5" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="mb-1 flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-medium ${
                              category.type === "income"
                                ? "bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300"
                                : "bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300"
                            }`}
                          >
                            {category.type === "income" ? "Thu nhập" : "Chi tiêu"}
                          </span>
                          {category.systemDefault && (
                            <span className="badge badge-xs badge-info text-[9px] text-white">
                              Hệ thống
                            </span>
                          )}
                        </div>

                        <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-sm leading-tight truncate">
                          {category.name}
                        </h3>

                        {category.parentId && (
                          <div className="text-[11px] text-slate-400 mt-0.5 truncate">
                            Thuộc:{" "}
                            {categories.find((c) => c.id === category.parentId)?.name || "..."}
                          </div>
                        )}

                        {((category.transactionCount || 0) > 0 || (category.totalAmount || 0) > 0) && (
                          <div className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                            <span>{category.transactionCount || 0} GD</span>
                            {(category.totalAmount || 0) > 0 && (
                              <span className="ml-1.5 font-semibold text-slate-700 dark:text-slate-200">
                                • {formatCurrency(category.totalAmount || 0)}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Add Category Modal */}
      {showAddModal && (
        <div className="modal modal-open z-50">
          <div className="modal-box max-w-lg bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100">
            <h3 className="font-bold text-lg mb-4 text-center">Thêm danh mục mới</h3>

            <div className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
                  Tên danh mục
                </label>
                <input
                  type="text"
                  placeholder="Nhập tên danh mục..."
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700 rounded-xl focus:border-[#00C4B4] focus:outline-none transition-all duration-200 text-slate-700 dark:text-slate-100 placeholder-slate-400"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
                  Loại danh mục
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setCategoryType("expense");
                      setParentId(null);
                    }}
                    className={`px-4 py-3 rounded-xl border-2 font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
                      categoryType === "expense"
                        ? "border-red-500 text-red-600 bg-red-50 dark:bg-red-950/40 shadow-md"
                        : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900"
                    }`}
                  >
                    Chi tiêu
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCategoryType("income");
                      setParentId(null);
                    }}
                    className={`px-4 py-3 rounded-xl border-2 font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
                      categoryType === "income"
                        ? "border-green-500 text-green-600 bg-green-50 dark:bg-green-950/40 shadow-md"
                        : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900"
                    }`}
                  >
                    Thu nhập
                  </button>
                </div>
              </div>

              {/* Danh mục cha hiển thị đúng giao diện từng danh mục + cho phép xóa */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
                  Danh mục cha (không bắt buộc)
                </label>
                <CategorySelector
                  categories={categories}
                  selectedId={parentId}
                  onSelect={(id) => setParentId(id)}
                  type={categoryType}
                  onlyParents
                  allowNone
                  noneLabel="Không có (Danh mục gốc)"
                  allowCreate={false}
                  allowDelete
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
                  Chọn biểu tượng
                </label>
                <div className="grid grid-cols-6 gap-2 max-h-48 overflow-y-auto p-3 bg-slate-50 dark:bg-slate-900 rounded-xl border-2 border-slate-200 dark:border-slate-700">
                  {AVAILABLE_CATEGORY_ICONS.map((icon) => {
                    const IconComponent = icon.component;
                    return (
                      <button
                        type="button"
                        key={icon.name}
                        onClick={() => setSelectedIcon(icon.name)}
                        className={`w-11 h-11 rounded-xl border-2 flex items-center justify-center transition-all duration-200 hover:scale-105 ${
                          selectedIcon === icon.name
                            ? "border-[#0EA5E9] bg-[#0EA5E9] text-white shadow-lg shadow-[#0EA5E9]/25"
                            : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:border-[#0EA5E9]"
                        }`}
                        title={icon.label}
                      >
                        <IconComponent size={18} />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-6 mt-4 border-t border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => {
                  setShowAddModal(false);
                  resetModalForm();
                }}
                className="px-6 py-2.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-all"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={createMutation.isPending}
                className="px-6 py-2.5 rounded-xl bg-[#0EA5E9] text-white font-medium hover:bg-[#0284C7] disabled:opacity-50 transition-all flex items-center gap-2 shadow-lg shadow-[#0EA5E9]/25"
              >
                {createMutation.isPending ? (
                  <span className="loading loading-spinner loading-xs"></span>
                ) : (
                  <FaCheck size={14} />
                )}
                Thêm danh mục
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Category Modal */}
      {showEditModal && editingCategory && (
        <div className="modal modal-open z-50">
          <div className="modal-box max-w-lg bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100">
            <h3 className="font-bold text-lg mb-4 text-center">Sửa danh mục</h3>

            <div className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
                  Tên danh mục
                </label>
                <input
                  type="text"
                  placeholder="Nhập tên danh mục..."
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700 rounded-xl focus:border-[#00C4B4] focus:outline-none transition-all text-slate-700 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
                  Loại danh mục
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <div
                    className={`px-4 py-3 rounded-xl border-2 font-medium flex items-center justify-center gap-2 ${
                      editingCategory.type === "expense"
                        ? "border-red-500 text-red-600 bg-red-50 dark:bg-red-950/40"
                        : "border-slate-200 dark:border-slate-700 text-slate-400 bg-slate-50 dark:bg-slate-900"
                    }`}
                  >
                    Chi tiêu
                  </div>
                  <div
                    className={`px-4 py-3 rounded-xl border-2 font-medium flex items-center justify-center gap-2 ${
                      editingCategory.type === "income"
                        ? "border-green-500 text-green-600 bg-green-50 dark:bg-green-950/40"
                        : "border-slate-200 dark:border-slate-700 text-slate-400 bg-slate-50 dark:bg-slate-900"
                    }`}
                  >
                    Thu nhập
                  </div>
                </div>
                <p className="text-xs text-slate-400 mt-1.5">Không thể thay đổi loại danh mục</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
                  Danh mục cha (không bắt buộc)
                </label>
                <CategorySelector
                  categories={categories}
                  selectedId={parentId}
                  onSelect={(id) => setParentId(id)}
                  type={editingCategory.type}
                  excludeIds={[editingCategory.id]}
                  onlyParents
                  allowNone
                  noneLabel="Không có (Danh mục gốc)"
                  allowCreate={false}
                  allowDelete
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
                  Chọn biểu tượng
                </label>
                <div className="grid grid-cols-6 gap-2 max-h-48 overflow-y-auto p-3 bg-slate-50 dark:bg-slate-900 rounded-xl border-2 border-slate-200 dark:border-slate-700">
                  {AVAILABLE_CATEGORY_ICONS.map((icon) => {
                    const IconComponent = icon.component;
                    return (
                      <button
                        type="button"
                        key={icon.name}
                        onClick={() => setSelectedIcon(icon.name)}
                        className={`w-11 h-11 rounded-xl border-2 flex items-center justify-center transition-all duration-200 hover:scale-105 ${
                          selectedIcon === icon.name
                            ? "border-[#0EA5E9] bg-[#0EA5E9] text-white shadow-lg shadow-[#0EA5E9]/25"
                            : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:border-[#0EA5E9]"
                        }`}
                        title={icon.label}
                      >
                        <IconComponent size={18} />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-6 mt-4 border-t border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => {
                  setShowEditModal(false);
                  setEditingCategory(null);
                  resetModalForm();
                }}
                className="px-6 py-2.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-all"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleUpdate}
                disabled={updateMutation.isPending}
                className="px-6 py-2.5 rounded-xl bg-[#0EA5E9] text-white font-medium hover:bg-[#0284C7] disabled:opacity-50 transition-all flex items-center gap-2 shadow-lg shadow-[#0EA5E9]/25"
              >
                {updateMutation.isPending ? (
                  <span className="loading loading-spinner loading-xs"></span>
                ) : (
                  <FaCheck size={14} />
                )}
                Cập nhật
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && editingCategory && (
        <div className="modal modal-open z-50">
          <div className="modal-box max-w-md border-0 shadow-2xl bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100">
            <div className="text-center">
              <div className="w-16 h-16 bg-red-100 dark:bg-red-950/60 rounded-full flex items-center justify-center mx-auto mb-4">
                <FaTrashCan className="text-red-600" size={24} />
              </div>
              <h3 className="text-xl font-bold mb-2">Xác nhận xóa</h3>
            </div>

            <div className="text-center py-4">
              <p className="text-slate-600 dark:text-slate-300 mb-2">
                Bạn có chắc chắn muốn xóa danh mục
              </p>
              <p className="text-lg font-semibold mb-3">"{editingCategory.name}"?</p>
              <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-xl p-3">
                <p className="text-sm text-red-600 dark:text-red-400">
                  ⚠️ Hành động này không thể hoàn tác và sẽ ảnh hưởng đến các giao dịch liên quan.
                </p>
              </div>
            </div>

            <div className="flex justify-center gap-3 pt-4">
              <button
                type="button"
                onClick={() => {
                  setShowDeleteModal(false);
                  setEditingCategory(null);
                }}
                className="px-6 py-2.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-medium"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleteMutation.isPending}
                className="px-6 py-2.5 rounded-xl bg-red-500 text-white font-medium hover:bg-red-600 disabled:opacity-50 flex items-center gap-2 shadow-lg shadow-red-500/25"
              >
                {deleteMutation.isPending ? (
                  <span className="loading loading-spinner loading-xs"></span>
                ) : (
                  <FaTrashCan size={14} />
                )}
                Xóa danh mục
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CategoriesPage;
