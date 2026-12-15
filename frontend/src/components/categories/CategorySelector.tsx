import React, { useState, useMemo, useRef, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  FaChevronDown,
  FaMagnifyingGlass,
  FaPlus,
  FaTrashCan,
  FaCheck,
  FaXmark,
  FaLock,
} from "react-icons/fa6";
import CategoryIcon, { AVAILABLE_CATEGORY_ICONS } from "./CategoryIcon";
import { createCategory, deleteCategory } from "../../api/categories";

export interface CategoryOption {
  id: number;
  name: string;
  icon?: string;
  color?: string;
  type?: "expense" | "income" | string;
  systemDefault?: boolean;
  parentId?: number | null;
  parent_id?: number | null;
}

interface CategorySelectorProps {
  categories: CategoryOption[];
  selectedId: number | string | null;
  onSelect: (categoryId: number | null) => void;
  type?: "expense" | "income" | "all";
  allowNone?: boolean;
  noneLabel?: string;
  excludeIds?: number[];
  onlyParents?: boolean;
  allowCreate?: boolean;
  allowDelete?: boolean;
  placeholder?: string;
  error?: string;
  loading?: boolean;
  defaultCreateType?: "expense" | "income";
}

const CategorySelector: React.FC<CategorySelectorProps> = ({
  categories,
  selectedId,
  onSelect,
  type = "all",
  allowNone = false,
  noneLabel = "Không có (Danh mục gốc)",
  excludeIds = [],
  onlyParents = false,
  allowCreate = true,
  allowDelete = true,
  placeholder = "-- Chọn danh mục --",
  error,
  loading = false,
  defaultCreateType = "expense",
}) => {
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newType, setNewType] = useState<"expense" | "income">(
    type === "income" || type === "expense" ? type : defaultCreateType
  );
  const [newIcon, setNewIcon] = useState("FaUtensils");
  const [newParentId, setNewParentId] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (type === "income" || type === "expense") {
      setNewType(type);
    }
  }, [type]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const numericSelectedId =
    selectedId !== null && selectedId !== undefined && selectedId !== ""
      ? Number(selectedId)
      : null;

  const selectedCategory = useMemo(
    () => categories.find((c) => c.id === numericSelectedId) || null,
    [categories, numericSelectedId]
  );

  const filteredCategories = useMemo(() => {
    let list = categories.filter((c) => !excludeIds.includes(c.id));
    if (type !== "all") {
      list = list.filter((c) => (c.type || "expense") === type);
    }
    if (onlyParents) {
      list = list.filter((c) => !c.parentId && !c.parent_id);
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter((c) => c.name.toLowerCase().includes(q));
    }
    // Nhóm cha trước, con ngay dưới cha
    const roots = list.filter((c) => {
      const pId = c.parentId ?? c.parent_id;
      return !pId || !list.some((p) => p.id === pId);
    });
    const ordered: CategoryOption[] = [];
    roots.forEach((root) => {
      ordered.push(root);
      const children = list.filter((c) => (c.parentId ?? c.parent_id) === root.id);
      ordered.push(...children);
    });
    return ordered;
  }, [categories, excludeIds, type, onlyParents, search]);

  const createMutation = useMutation({
    mutationFn: (payload: {
      name: string;
      type: "expense" | "income";
      icon: string;
      color: string;
      parentId?: number | null;
    }) => createCategory(payload),
    onSuccess: (created: { id?: number } | undefined) => {
      toast.success("Đã tạo danh mục mới!");
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      if (created?.id) {
        onSelect(created.id);
      }
      setNewName("");
      setNewIcon("FaUtensils");
      setNewParentId(null);
      setShowCreateForm(false);
      setIsOpen(false);
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Lỗi tạo danh mục";
      toast.error(msg);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteCategory(id),
    onSuccess: (_res, deletedId) => {
      toast.success("Đã xóa danh mục!");
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      if (numericSelectedId === deletedId) {
        onSelect(null);
      }
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Không thể xóa danh mục này";
      toast.error(msg);
    },
  });

  const handleCreateSubmit = () => {
    if (!newName.trim() || newName.trim().length < 2) {
      toast.error("Tên danh mục phải có ít nhất 2 ký tự");
      return;
    }
    createMutation.mutate({
      name: newName.trim(),
      type: newType,
      icon: newIcon,
      color: newType === "income" ? "#10B981" : "#EF4444",
      parentId: newParentId,
    });
  };

  const handleDeleteClick = (e: React.MouseEvent, cat: CategoryOption) => {
    e.stopPropagation();
    if (cat.systemDefault) {
      toast.error("Không thể xóa danh mục mặc định của hệ thống");
      return;
    }
    if (window.confirm(`Bạn có chắc chắn muốn xóa danh mục "${cat.name}"?`)) {
      deleteMutation.mutate(cat.id);
    }
  };

  const parentCandidates = useMemo(
    () => categories.filter((c) => !(c.parentId ?? c.parent_id) && (c.type || "expense") === newType),
    [categories, newType]
  );

  return (
    <div ref={containerRef} className="relative w-full">
      {/* Trigger hiển thị đúng kiểu thẻ danh mục đang chọn */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full px-4 py-3 rounded-xl border-2 text-left flex items-center justify-between gap-3 transition-all bg-white dark:bg-slate-800 ${
          error
            ? "border-red-500"
            : isOpen
            ? "border-[#00C4B4] ring-2 ring-[#00C4B4]/20"
            : "border-slate-200 dark:border-slate-700 hover:border-[#00C4B4]"
        }`}
      >
        {selectedCategory ? (
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div
              className={`flex items-center justify-center w-10 h-10 rounded-xl border-2 flex-shrink-0 ${
                selectedCategory.type === "income"
                  ? "bg-green-50 dark:bg-green-950/40 border-green-200 dark:border-green-800 text-green-600 dark:text-green-400"
                  : "bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400"
              }`}
            >
              <CategoryIcon icon={selectedCategory.icon} className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-semibold text-slate-800 dark:text-slate-100 truncate">
                  {selectedCategory.name}
                </span>
                <span
                  className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-medium ${
                    selectedCategory.type === "income"
                      ? "bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300"
                      : "bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300"
                  }`}
                >
                  {selectedCategory.type === "income" ? "Thu nhập" : "Chi tiêu"}
                </span>
              </div>
              {(selectedCategory.parentId ?? selectedCategory.parent_id) && (
                <p className="text-[11px] text-slate-400 truncate">
                  Thuộc:{" "}
                  {categories.find(
                    (p) => p.id === (selectedCategory.parentId ?? selectedCategory.parent_id)
                  )?.name || "..."}
                </p>
              )}
            </div>
          </div>
        ) : (
          <span className="text-slate-400 dark:text-slate-400 font-medium truncate">
            {allowNone && numericSelectedId === null ? noneLabel : placeholder}
          </span>
        )}

        <FaChevronDown
          className={`text-slate-400 flex-shrink-0 transition-transform duration-200 ${
            isOpen ? "rotate-180 text-[#00C4B4]" : ""
          }`}
          size={14}
        />
      </button>

      {/* Dropdown Visual Grid đúng kiểu giao diện danh mục */}
      {isOpen && (
        <div className="mt-2 bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl p-4 space-y-3 z-50">
          {/* Thanh tìm kiếm & nút Tạo mới */}
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <FaMagnifyingGlass
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={13}
              />
              <input
                type="text"
                placeholder="Tìm danh mục..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:border-[#00C4B4] focus:outline-none text-slate-700 dark:text-slate-200"
              />
            </div>

            {allowCreate && (
              <button
                type="button"
                onClick={() => setShowCreateForm((prev) => !prev)}
                className="px-3 py-2 rounded-xl bg-[#0EA5E9] hover:bg-[#0284C7] text-white text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
              >
                {showCreateForm ? <FaXmark size={13} /> : <FaPlus size={13} />}
                <span>{showCreateForm ? "Đóng form" : "Tạo danh mục"}</span>
              </button>
            )}
          </div>

          {/* Form Tạo Danh Mục theo đúng giao diện danh mục */}
          {showCreateForm && (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/80 border-2 border-[#00C4B4]/40 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100">
                  Tạo danh mục mới
                </h4>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Tên danh mục
                </label>
                <input
                  type="text"
                  placeholder="Nhập tên danh mục..."
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-xl focus:border-[#00C4B4] focus:outline-none text-slate-700 dark:text-slate-100"
                />
              </div>

              {/* Loại danh mục */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Loại danh mục
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setNewType("expense");
                      setNewParentId(null);
                    }}
                    className={`py-2 px-3 rounded-xl border-2 text-xs font-bold transition-all ${
                      newType === "expense"
                        ? "border-red-500 text-red-600 bg-red-50 dark:bg-red-950/40"
                        : "border-slate-200 dark:border-slate-700 text-slate-500 bg-white dark:bg-slate-800"
                    }`}
                  >
                    Chi tiêu
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNewType("income");
                      setNewParentId(null);
                    }}
                    className={`py-2 px-3 rounded-xl border-2 text-xs font-bold transition-all ${
                      newType === "income"
                        ? "border-green-500 text-green-600 bg-green-50 dark:bg-green-950/40"
                        : "border-slate-200 dark:border-slate-700 text-slate-500 bg-white dark:bg-slate-800"
                    }`}
                  >
                    Thu nhập
                  </button>
                </div>
              </div>

              {/* Chọn danh mục cha theo kiểu thẻ danh mục */}
              {!onlyParents && parentCandidates.length > 0 && (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    Danh mục cha (không bắt buộc)
                  </label>
                  <div className="flex flex-wrap gap-2 max-h-28 overflow-y-auto p-2 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                    <button
                      type="button"
                      onClick={() => setNewParentId(null)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                        newParentId === null
                          ? "border-[#0EA5E9] bg-[#0EA5E9]/10 text-[#0EA5E9]"
                          : "border-slate-200 dark:border-slate-700 text-slate-500"
                      }`}
                    >
                      Danh mục gốc
                    </button>
                    {parentCandidates.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setNewParentId(p.id)}
                        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                          newParentId === p.id
                            ? "border-[#0EA5E9] bg-[#0EA5E9]/10 text-[#0EA5E9]"
                            : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                        }`}
                      >
                        <CategoryIcon icon={p.icon} className="w-3.5 h-3.5" />
                        <span>{p.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Chọn biểu tượng */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Chọn biểu tượng
                </label>
                <div className="grid grid-cols-6 sm:grid-cols-8 gap-1.5 max-h-32 overflow-y-auto p-2 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                  {AVAILABLE_CATEGORY_ICONS.map((ic) => {
                    const IconComp = ic.component;
                    return (
                      <button
                        key={ic.name}
                        type="button"
                        onClick={() => setNewIcon(ic.name)}
                        title={ic.label}
                        className={`h-9 rounded-lg border-2 flex items-center justify-center transition-all ${
                          newIcon === ic.name
                            ? "border-[#0EA5E9] bg-[#0EA5E9] text-white"
                            : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-[#0EA5E9]"
                        }`}
                      >
                        <IconComp size={15} />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-600 text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={handleCreateSubmit}
                  disabled={createMutation.isPending}
                  className="px-4 py-1.5 rounded-xl bg-[#0EA5E9] hover:bg-[#0284C7] text-white text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50"
                >
                  <FaCheck size={11} />
                  {createMutation.isPending ? "Đang lưu..." : "Lưu danh mục"}
                </button>
              </div>
            </div>
          )}

          {/* Option Không có / Danh mục gốc */}
          {allowNone && (
            <button
              type="button"
              onClick={() => {
                onSelect(null);
                setIsOpen(false);
              }}
              className={`w-full text-left px-3 py-2.5 rounded-xl border-2 text-sm font-medium transition-all ${
                numericSelectedId === null
                  ? "border-[#0EA5E9] bg-[#0EA5E9]/10 text-[#0EA5E9]"
                  : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300"
              }`}
            >
              {noneLabel}
            </button>
          )}

          {/* Danh sách thẻ danh mục đúng chuẩn giao diện CategoriesPage */}
          {loading ? (
            <div className="py-6 text-center text-sm text-slate-400">
              Đang tải danh mục...
            </div>
          ) : filteredCategories.length === 0 ? (
            <div className="py-6 text-center text-sm text-slate-400">
              Không có danh mục phù hợp
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-64 overflow-y-auto pr-1">
              {filteredCategories.map((cat) => {
                const isSelected = numericSelectedId === cat.id;
                const isChild = Boolean(cat.parentId ?? cat.parent_id);
                const parentName = isChild
                  ? categories.find((p) => p.id === (cat.parentId ?? cat.parent_id))?.name
                  : null;

                return (
                  <div
                    key={cat.id}
                    onClick={() => {
                      onSelect(cat.id);
                      setIsOpen(false);
                    }}
                    className={`group relative rounded-xl p-3 border-2 transition-all cursor-pointer flex items-center gap-3 ${
                      isSelected
                        ? "border-[#00C4B4] bg-[#00C4B4]/10 shadow-sm"
                        : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50 hover:border-[#00C4B4]/60"
                    } ${isChild ? "sm:ml-3" : ""}`}
                  >
                    <div
                      className={`flex items-center justify-center w-10 h-10 rounded-xl border-2 flex-shrink-0 ${
                        cat.type === "income"
                          ? "bg-green-50 dark:bg-green-950/40 border-green-200 dark:border-green-800 text-green-600 dark:text-green-400"
                          : "bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400"
                      }`}
                    >
                      <CategoryIcon icon={cat.icon} className="w-4 h-4" />
                    </div>

                    <div className="min-w-0 flex-1 pr-6">
                      <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                        <span
                          className={`inline-block px-1.5 py-0.5 rounded-full text-[10px] font-semibold ${
                            cat.type === "income"
                              ? "bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300"
                              : "bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300"
                          }`}
                        >
                          {cat.type === "income" ? "Thu nhập" : "Chi tiêu"}
                        </span>
                        {cat.systemDefault && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-semibold bg-sky-100 dark:bg-sky-900/50 text-sky-700 dark:text-sky-300">
                            <FaLock size={8} /> Hệ thống
                          </span>
                        )}
                      </div>
                      <p className="font-semibold text-sm text-slate-800 dark:text-slate-100 truncate">
                        {cat.name}
                      </p>
                      {parentName && (
                        <p className="text-[10px] text-slate-400 truncate">
                          Thuộc: {parentName}
                        </p>
                      )}
                    </div>

                    {/* Nút xóa danh mục trực tiếp trên form chọn */}
                    {allowDelete && !cat.systemDefault && (
                      <button
                        type="button"
                        title="Xóa danh mục này"
                        onClick={(e) => handleDeleteClick(e, cat)}
                        disabled={deleteMutation.isPending}
                        className="absolute right-2 top-2 p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors"
                      >
                        <FaTrashCan size={12} />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
    </div>
  );
};

export default CategorySelector;
