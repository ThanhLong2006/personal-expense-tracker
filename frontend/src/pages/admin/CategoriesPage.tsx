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
  FaFilter,
  FaPlus,
  FaEdit,
  FaTrash,
  FaTimes,
  FaFolder,
  FaShieldAlt,
  FaUser,
  FaCheckCircle,
  FaThLarge,
  FaList,
} from "react-icons/fa";
import {
  getAllCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  type Category,
} from "../../api/admin";
import CategoryIcon, { AVAILABLE_CATEGORY_ICONS } from "../../components/categories/CategoryIcon";
import CategorySelector from "../../components/categories/CategorySelector";

const AdminCategoriesPage = () => {
  const { t } = useTranslation();
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(20);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "income" | "expense">("all");
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    type: "expense" as "income" | "expense",
    icon: "FaUtensils",
    color: "#EF4444",
    description: "",
    systemDefault: true, // Admin mặc định tạo danh mục có sẵn cho toàn bộ user
    parentId: null as number | null,
  });

  const queryClient = useQueryClient();

  const {
    data: categoriesData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["admin", "categories", page, size, search, typeFilter],
    queryFn: async () => {
      const response = await getAllCategories({
        keyword: search || undefined,
        type: typeFilter !== "all" ? typeFilter : undefined,
        page,
        size,
      });
      return response.data;
    },
  });

  // Lấy toàn bộ danh mục hệ thống để chọn danh mục cha nếu cần
  const allCategories = useMemo<Category[]>(
    () => categoriesData?.content || [],
    [categoriesData]
  );

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ["admin", "categories"] });
    queryClient.invalidateQueries({ queryKey: ["categories"] });
    queryClient.invalidateQueries({ queryKey: ["public", "categories"] });
    queryClient.invalidateQueries({ queryKey: ["public", "stats"] });
  };

  const resetForm = () => {
    setFormData({
      name: "",
      type: "expense",
      icon: "FaUtensils",
      color: "#EF4444",
      description: "",
      systemDefault: true,
      parentId: null,
    });
  };

  const createMutation = useMutation({
    mutationFn: createCategory,
    onSuccess: () => {
      toast.success(t("admin.categoryCreated"));
      setShowAddModal(false);
      resetForm();
      invalidateAll();
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        t("admin.categoryCreateFailed");
      toast.error(msg);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Category> }) =>
      updateCategory(id, data),
    onSuccess: () => {
      toast.success(t("admin.categoryUpdated"));
      setShowEditModal(false);
      setEditingCategory(null);
      invalidateAll();
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        t("admin.categoryUpdateFailed");
      toast.error(msg);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteCategory,
    onSuccess: () => {
      toast.success(t("admin.categoryDeleted"));
      setShowDeleteModal(false);
      setEditingCategory(null);
      invalidateAll();
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        t("admin.categoryDeleteFailed");
      toast.error(msg);
    },
  });

  const handleAdd = () => {
    resetForm();
    setShowAddModal(true);
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      type: category.type as "income" | "expense",
      icon: category.icon || "FaUtensils",
      color: category.color || (category.type === "income" ? "#10B981" : "#EF4444"),
      description: category.description || "",
      systemDefault: category.systemDefault,
      parentId: category.parentId ?? null,
    });
    setShowEditModal(true);
  };

  const handleDelete = (category: Category) => {
    setEditingCategory(category);
    setShowDeleteModal(true);
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), "dd/MM/yyyy HH:mm", { locale: vi });
  };

  if (error) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="text-6xl mb-4">😕</div>
          <h2 className="text-2xl font-bold mb-2">{t("admin.loadDataFailed")}</h2>
          <p className="text-slate-600">{(error as Error).message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 w-full min-w-0">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pt-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-1 text-slate-800 dark:text-white tracking-tight">
            {t("admin.categoryManagement")}
          </h1>
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-500 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-500"></span>
            </span>
            <span className="text-xs sm:text-[13px] font-medium text-slate-400">
              {t("admin.categoryManagementDescription")} (
              <strong className="text-slate-600 dark:text-slate-200">
                {categoriesData?.totalElements || 0} {t("admin.categories").toLowerCase()}
              </strong>
              )
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-1">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                viewMode === "grid"
                  ? "bg-[#0EA5E9] text-white"
                  : "text-slate-600 dark:text-slate-300"
              }`}
            >
              <FaThLarge size={12} /> {t("admin.cards")}
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                viewMode === "table"
                  ? "bg-[#0EA5E9] text-white"
                  : "text-slate-600 dark:text-slate-300"
              }`}
            >
              <FaList size={12} /> {t("admin.table")}
            </button>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className="btn border-none bg-[#0EA5E9] hover:bg-[#0284C7] text-white gap-2 shadow-md"
          >
            <FaPlus size={14} />
            <span className="font-bold">{t("admin.addSystemCategory")}</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-[1.5rem] shadow-sm p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-500 flex items-center justify-center shadow">
            <FaFilter className="text-white text-sm" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-800 dark:text-white">
              {t("admin.searchFilters")}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t("admin.categoryFilterDescription")}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              {t("common.search")}
            </label>
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                className="w-full pl-10 pr-4 py-2.5 border-2 border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-teal-500 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
                placeholder={t("admin.categorySearchPlaceholder")}
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(0);
                }}
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              {t("admin.type")}
            </label>
            <select
              className="w-full px-4 py-2.5 border-2 border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-teal-500 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value as "all" | "income" | "expense");
                setPage(0);
              }}
            >
              <option value="all">{t("admin.all")}</option>
              <option value="income">{t("admin.income")}</option>
              <option value="expense">{t("admin.expense")}</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              {t("admin.itemsPerPage")}
            </label>
            <select
              className="w-full px-4 py-2.5 border-2 border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-teal-500 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
              value={size}
              onChange={(e) => {
                setSize(Number(e.target.value));
                setPage(0);
              }}
            >
              <option value="10">10</option>
              <option value="20">20</option>
              <option value="50">50</option>
              <option value="100">100</option>
            </select>
          </div>
        </div>
      </div>

      {/* Categories Display */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-[1.5rem] shadow-sm overflow-hidden p-6">
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500"></div>
          </div>
        ) : allCategories.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64">
            <FaFolder className="text-5xl text-slate-300 mb-4" />
            <h3 className="text-xl font-bold text-slate-700 dark:text-slate-200 mb-2">
              {t("admin.noCategories")}
            </h3>
            <button
              type="button"
              onClick={handleAdd}
              className="btn border-none bg-[#0EA5E9] hover:bg-[#0284C7] text-white gap-2 mt-2"
            >
              <FaPlus /> {t("admin.addFirstCategory")}
            </button>
          </div>
        ) : viewMode === "grid" ? (
          /* GIAO DIỆN THẺ ĐỒNG NHẤT 100% VỚI GIAO DIỆN USER */
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {allCategories.map((category) => (
              <div
                key={category.id}
                className="relative bg-white dark:bg-slate-900 rounded-xl p-4 border-2 border-slate-200 dark:border-slate-700 hover:border-[#00C4B4] transition-all hover:shadow-md flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      category.systemDefault
                        ? "bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300"
                        : "bg-sky-100 dark:bg-sky-900/50 text-sky-700 dark:text-sky-300"
                    }`}
                  >
                    {category.systemDefault ? (
                      <>
                        <FaShieldAlt size={9} /> {t("admin.system")}
                      </>
                    ) : (
                      <>
                        <FaUser size={9} /> User #{category.userId || "?"}
                      </>
                    )}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleEdit(category)}
                      className="w-7 h-7 rounded-lg bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 flex items-center justify-center text-blue-600 dark:text-blue-400"
                      title={t("common.edit")}
                    >
                      <FaEdit size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(category)}
                      className="w-7 h-7 rounded-lg bg-red-50 dark:bg-red-950/50 hover:bg-red-100 flex items-center justify-center text-red-600 dark:text-red-400"
                      title={t("common.delete")}
                    >
                      <FaTrash size={12} />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div
                    className={`flex items-center justify-center w-12 h-12 rounded-xl border-2 flex-shrink-0 ${
                      category.type === "income"
                        ? "bg-green-50 dark:bg-green-950/40 border-green-200 dark:border-green-800 text-green-600 dark:text-green-400"
                        : "bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400"
                    }`}
                  >
                    <CategoryIcon icon={category.icon} className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-medium mb-1 ${
                        category.type === "income"
                          ? "bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300"
                          : "bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300"
                      }`}
                    >
                      {category.type === "income" ? t("admin.income") : t("admin.expense")}
                    </span>
                    <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-sm truncate">
                      {category.name}
                    </h3>
                    {category.description && (
                      <p className="text-[11px] text-slate-400 truncate mt-0.5">
                        {category.description}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* TABLE VIEW */
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700">
                  <th className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase">
                    ID
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase">
                    {t("admin.category")}
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase">
                    {t("admin.type")}
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase">
                    {t("admin.scope")}
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase">
                    {t("admin.createdBy")}
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase">
                    {t("admin.createdDate")}
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase">
                    {t("admin.actions")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {allCategories.map((category) => (
                  <tr
                    key={category.id}
                    className="border-b border-slate-100 dark:border-slate-700/60 hover:bg-slate-50 dark:hover:bg-slate-700/30"
                  >
                    <td className="px-4 py-3 text-sm font-medium">#{category.id}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-xl border-2 flex items-center justify-center flex-shrink-0 ${
                            category.type === "income"
                              ? "bg-green-50 dark:bg-green-950/40 border-green-200 text-green-600"
                              : "bg-red-50 dark:bg-red-950/40 border-red-200 text-red-600"
                          }`}
                        >
                          <CategoryIcon icon={category.icon} className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800 dark:text-white">
                            {category.name}
                          </p>
                          {category.description && (
                            <p className="text-xs text-slate-400">{category.description}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex px-2.5 py-1 rounded-full text-xs font-bold ${
                          category.type === "income"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {category.type === "income" ? t("admin.income") : t("admin.expense")}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                          category.systemDefault
                            ? "bg-purple-100 text-purple-700"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {category.systemDefault ? (
                          <>
                            <FaShieldAlt /> {t("admin.availableForAllUsers")}
                          </>
                        ) : (
                          <>
                            <FaUser /> {t("admin.userPrivate")}
                          </>
                        )}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {category.userId ? (
                        <Link
                          to={`/admin/users/${category.userId}`}
                          className="text-teal-600 hover:underline font-medium"
                        >
                          User #{category.userId}
                        </Link>
                      ) : (
                        <span className="text-slate-400 italic">{t("admin.system")}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-500">
                      {category.createdAt ? formatDate(category.createdAt) : "-"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleEdit(category)}
                          className="w-8 h-8 rounded-lg bg-blue-100 hover:bg-blue-200 flex items-center justify-center text-blue-600"
                          title={t("common.edit")}
                        >
                          <FaEdit size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(category)}
                          className="w-8 h-8 rounded-lg bg-red-100 hover:bg-red-200 flex items-center justify-center text-red-600"
                          title={t("common.delete")}
                        >
                          <FaTrash size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {categoriesData && categoriesData.totalPages > 1 && (
          <div className="flex items-center justify-between pt-6 mt-6 border-t border-slate-200 dark:border-slate-700">
            <div className="text-sm text-slate-500">
              {t("admin.page")} {page + 1} / {categoriesData.totalPages} ({categoriesData.totalElements} {t("admin.items")})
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
                onClick={() =>
                  setPage((p) => Math.min(categoriesData.totalPages - 1, p + 1))
                }
                disabled={page >= categoriesData.totalPages - 1}
              >
                {t("admin.next")}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Modal - ĐỒNG NHẤT ICON PICKER & CATEGORY SELECTOR NHƯ USER */}
      <AnimatePresence>
        {(showAddModal || (showEditModal && editingCategory)) && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-xl shadow-2xl max-h-[90vh] overflow-y-auto text-slate-800 dark:text-slate-100"
            >
              <div className="p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold">
                      {showEditModal ? t("admin.updateCategory") : t("admin.addSystemCategory")}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {t("admin.categoryModalDescription")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddModal(false);
                      setShowEditModal(false);
                      setEditingCategory(null);
                    }}
                    className="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-center"
                  >
                    <FaTimes />
                  </button>
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1.5">
                    {t("admin.categoryName")} *
                  </label>
                  <input
                    type="text"
                    className="w-full px-4 py-3 border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-xl focus:outline-none focus:border-[#00C4B4]"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder={t("admin.categoryNamePlaceholder")}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1.5">{t("admin.categoryType")} *</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setFormData({
                          ...formData,
                          type: "expense",
                          color: "#EF4444",
                          parentId: null,
                        })
                      }
                      className={`py-3 rounded-xl border-2 font-semibold transition-all ${
                        formData.type === "expense"
                          ? "border-red-500 bg-red-50 dark:bg-red-950/40 text-red-600"
                          : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {t("admin.expense")}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData({
                          ...formData,
                          type: "income",
                          color: "#10B981",
                          parentId: null,
                        })
                      }
                      className={`py-3 rounded-xl border-2 font-semibold transition-all ${
                        formData.type === "income"
                          ? "border-green-500 bg-green-50 dark:bg-green-950/40 text-green-600"
                          : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {t("admin.income")}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1.5">
                    {t("admin.parentCategoryOptional")}
                  </label>
                  <CategorySelector
                    categories={allCategories}
                    selectedId={formData.parentId}
                    onSelect={(id) => setFormData({ ...formData, parentId: id })}
                    type={formData.type}
                    excludeIds={editingCategory ? [editingCategory.id] : []}
                    onlyParents
                    allowNone
                    noneLabel={t("admin.noParentCategory")}
                    allowCreate={false}
                    allowDelete={false}
                  />
                </div>

                {/* Bộ chọn biểu tượng đồng nhất với User */}
                <div>
                  <label className="block text-sm font-semibold mb-2">{t("admin.chooseIcon")}</label>
                  <div className="grid grid-cols-6 sm:grid-cols-8 gap-2 max-h-44 overflow-y-auto p-3 bg-slate-50 dark:bg-slate-900 rounded-xl border-2 border-slate-200 dark:border-slate-700">
                    {AVAILABLE_CATEGORY_ICONS.map((ic) => {
                      const IconComp = ic.component;
                      return (
                        <button
                          type="button"
                          key={ic.name}
                          onClick={() => setFormData({ ...formData, icon: ic.name })}
                          title={ic.label}
                          className={`h-11 rounded-xl border-2 flex items-center justify-center transition-all ${
                            formData.icon === ic.name
                              ? "border-[#0EA5E9] bg-[#0EA5E9] text-white shadow-md"
                              : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:border-[#0EA5E9]"
                          }`}
                        >
                          <IconComp size={17} />
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1.5">{t("admin.description")}</label>
                  <textarea
                    rows={2}
                    className="w-full px-4 py-2.5 border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-xl focus:outline-none focus:border-[#00C4B4] resize-none"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder={t("admin.categoryDescriptionPlaceholder")}
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-teal-50/70 dark:bg-teal-950/30 rounded-xl border border-teal-200 dark:border-teal-800">
                  <div>
                    <p className="font-semibold text-sm text-teal-800 dark:text-teal-200 flex items-center gap-1.5">
                      <FaShieldAlt /> {t("admin.visibleToAllUsers")}
                    </p>
                    <p className="text-xs text-teal-700/80 dark:text-teal-300/80 mt-0.5">
                      {t("admin.systemCategorySyncDescription")}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-teal-500 text-white shrink-0">
                    {t("admin.required")}
                  </span>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddModal(false);
                      setShowEditModal(false);
                      setEditingCategory(null);
                    }}
                    className="flex-1 px-4 py-3 border-2 border-slate-200 dark:border-slate-700 rounded-xl font-medium"
                  >
                    {t("common.cancel")}
                  </button>
                  <button
                    type="button"
                    disabled={createMutation.isPending || updateMutation.isPending}
                    onClick={() => {
                      if (!formData.name.trim()) {
                        toast.error(t("admin.categoryNameRequired"));
                        return;
                      }
                      if (showEditModal && editingCategory) {
                        updateMutation.mutate({
                          id: editingCategory.id,
                          data: formData,
                        });
                      } else {
                        createMutation.mutate(formData);
                      }
                    }}
                    className="flex-1 px-4 py-3 bg-[#0EA5E9] hover:bg-[#0284C7] text-white rounded-xl font-medium flex items-center justify-center gap-2 disabled:opacity-50 transition-colors"
                  >
                    <FaCheckCircle />
                    {showEditModal ? t("common.update") : t("admin.createCategory")}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Modal */}
      <AnimatePresence>
        {showDeleteModal && editingCategory && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-md shadow-2xl p-6 text-slate-800 dark:text-slate-100"
            >
              <h2 className="text-xl font-bold mb-2">{t("admin.confirmDeleteCategory")}</h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mb-6">
                {t("admin.confirmDeleteCategoryMessage")}{" "}
                <strong className="text-red-500">{editingCategory.name}</strong>?
              </p>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowDeleteModal(false);
                    setEditingCategory(null);
                  }}
                  className="flex-1 px-4 py-2.5 border-2 border-slate-200 dark:border-slate-700 rounded-xl font-medium"
                >
                  {t("common.cancel")}
                </button>
                <button
                  type="button"
                  disabled={deleteMutation.isPending}
                  onClick={() => deleteMutation.mutate(editingCategory.id)}
                  className="flex-1 px-4 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl font-medium"
                >
                  {deleteMutation.isPending ? t("admin.deleting") : t("common.delete")}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminCategoriesPage;
