import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { FaPlus, FaFileImport, FaFileExport, FaChartSimple, FaChevronLeft, FaChevronRight } from "react-icons/fa6";
import { useTransactions } from "./transactions/useTransactions";
import TransactionStats from "./transactions/TransactionStats";
import TransactionFilter from "./transactions/TransactionFilter";
import TransactionTable from "./transactions/TransactionTable";
import TransactionModals from "./transactions/TransactionModals";
import { Transaction } from "./transactions/types";

const TransactionsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    page, setPage,
    filters, setFilters,
    quickFilter, applyQuickFilter,
    clearFilters,
    categories,
    transactionsData,
    isLoading,
    error,
    refetch,
    statistics,
    processedTransactions,
    createMutation,
    updateMutation,
    deleteMutation,
    bulkDeleteMutation,
    invalidateAllRelated,
  } = useTransactions();

  const [showFilters, setShowFilters] = useState(false);
  const [showStatistics, setShowStatistics] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [selectedTransactions, setSelectedTransactions] = useState<number[]>([]);
  const [selectAll, setSelectAll] = useState(false);

  // Xử lý query params (?action=add, ?action=import, ?edit=id, ?category=id)
  useEffect(() => {
    const action = searchParams.get("action");
    const editId = searchParams.get("edit");
    const categoryParam = searchParams.get("category");

    if (action === "add") {
      setShowAddModal(true);
      searchParams.delete("action");
      setSearchParams(searchParams, { replace: true });
    }
    if (action === "import") {
      setShowImportModal(true);
      searchParams.delete("action");
      setSearchParams(searchParams, { replace: true });
    }
    if (categoryParam) {
      setFilters((prev) => ({ ...prev, categoryId: Number(categoryParam) }));
      setShowFilters(true);
    }
    if (editId && processedTransactions.length > 0) {
      const target = processedTransactions.find((t) => String(t.id) === editId);
      if (target) {
        setEditingTransaction(target);
        setShowEditModal(true);
        searchParams.delete("edit");
        setSearchParams(searchParams, { replace: true });
      }
    }
  }, [searchParams, processedTransactions, setFilters, setSearchParams]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(value);
  };

  const activeFiltersCount = [
    filters.search,
    filters.categoryId,
    filters.startDate,
    filters.endDate,
    filters.minAmount,
    filters.maxAmount,
  ].filter((v) => v !== null && v !== "").length;

  const handleEdit = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setShowEditModal(true);
  };

  const handleDelete = (id: number) => {
    setEditingTransaction(processedTransactions.find((t) => t.id === id) || null);
    setShowDeleteModal(true);
  };

  const toggleSelectAll = () => {
    if (selectAll) {
      setSelectedTransactions([]);
      setSelectAll(false);
    } else {
      setSelectedTransactions(processedTransactions.map((t) => t.id));
      setSelectAll(true);
    }
  };

  const toggleSelectTransaction = (id: number) => {
    if (selectedTransactions.includes(id)) {
      const next = selectedTransactions.filter((sid) => sid !== id);
      setSelectedTransactions(next);
      setSelectAll(false);
    } else {
      const next = [...selectedTransactions, id];
      setSelectedTransactions(next);
      setSelectAll(next.length === processedTransactions.length);
    }
  };

  const totalPages = transactionsData?.totalPages || 1;

  if (error) {
    return (
      <div className="p-8 text-center text-error">
        <h2 className="text-2xl font-bold">Lỗi tải dữ liệu</h2>
        <p>{(error as Error).message}</p>
        <button onClick={() => refetch()} className="btn btn-outline btn-error mt-4">
          Thử lại
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn pb-20">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pt-2">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white tracking-tight">
            Quản lý giao dịch
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mt-1">
            Tổng cộng{" "}
            <span className="text-[#00C4B4] font-bold">{processedTransactions.length}</span>{" "}
            giao dịch trên trang này
            {transactionsData?.totalElements != null &&
              ` (Tổng hệ thống: ${transactionsData.totalElements})`}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="btn btn-primary gap-2 bg-[#0EA5E9] border-none hover:bg-[#0284C7] text-white"
          >
            <FaPlus /> Thêm mới
          </button>
          <button
            type="button"
            onClick={() => setShowImportModal(true)}
            className="btn btn-outline gap-2 border-[#0EA5E9] text-[#0EA5E9] hover:bg-[#0EA5E9] hover:text-white hover:border-[#0EA5E9]"
          >
            <FaFileImport /> Import
          </button>
          <button
            type="button"
            onClick={() => setShowExportModal(true)}
            className="btn btn-outline gap-2 border-[#0EA5E9] text-[#0EA5E9] hover:bg-[#0EA5E9] hover:text-white hover:border-[#0EA5E9]"
          >
            <FaFileExport /> Export
          </button>
          <button
            type="button"
            onClick={() => setShowStatistics(!showStatistics)}
            className={`btn gap-2 ${
              showStatistics
                ? "bg-[#0EA5E9] text-white border-none hover:bg-[#0284C7]"
                : "btn-outline border-[#0EA5E9]/50 text-[#0EA5E9] hover:bg-[#0EA5E9] hover:text-white hover:border-[#0EA5E9]"
            }`}
          >
            <FaChartSimple /> Thống kê
          </button>
        </div>
      </div>

      {/* Stats component */}
      <TransactionStats
        showStatistics={showStatistics}
        statistics={statistics}
        formatCurrency={formatCurrency}
      />

      {/* Filter component */}
      <TransactionFilter
        filters={filters}
        setFilters={setFilters}
        showFilters={showFilters}
        setShowFilters={setShowFilters}
        quickFilter={quickFilter}
        applyQuickFilter={applyQuickFilter}
        clearFilters={clearFilters}
        categories={categories || []}
        activeFiltersCount={activeFiltersCount}
      />

      {/* Table component */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
        <TransactionTable
          isLoading={isLoading}
          transactions={processedTransactions}
          selectedTransactions={selectedTransactions}
          setSelectedTransactions={setSelectedTransactions}
          selectAll={selectAll}
          toggleSelectAll={toggleSelectAll}
          toggleSelectTransaction={toggleSelectTransaction}
          handleEdit={handleEdit}
          handleDelete={handleDelete}
          handleBulkDelete={() => {
            if (selectedTransactions.length === 0) return;
            if (!window.confirm(`Xóa ${selectedTransactions.length} giao dịch đã chọn?`)) return;
            bulkDeleteMutation.mutate(selectedTransactions, {
              onSettled: () => {
                setSelectedTransactions([]);
                setSelectAll(false);
              },
            });
          }}
          setShowAddModal={setShowAddModal}
        />

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 dark:border-slate-700">
            <span className="text-sm text-slate-500 dark:text-slate-400">
              Trang {page + 1} / {totalPages}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="btn btn-sm btn-outline border-[#0EA5E9] text-[#0EA5E9] hover:bg-[#0EA5E9] hover:text-white hover:border-[#0EA5E9]"
              >
                <FaChevronLeft size={12} /> Trước
              </button>
              <button
                type="button"
                disabled={page + 1 >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                className="btn btn-sm btn-outline border-[#0EA5E9] text-[#0EA5E9] hover:bg-[#0EA5E9] hover:text-white hover:border-[#0EA5E9]"
              >
                Sau <FaChevronRight size={12} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modals component */}
      <TransactionModals
        showAddModal={showAddModal}
        setShowAddModal={setShowAddModal}
        showEditModal={showEditModal}
        setShowEditModal={setShowEditModal}
        showDeleteModal={showDeleteModal}
        setShowDeleteModal={setShowDeleteModal}
        showImportModal={showImportModal}
        setShowImportModal={setShowImportModal}
        showExportModal={showExportModal}
        setShowExportModal={setShowExportModal}
        editingTransaction={editingTransaction}
        createMutation={createMutation}
        updateMutation={updateMutation}
        deleteMutation={deleteMutation}
        transactions={processedTransactions}
        categories={categories || []}
        onImported={invalidateAllRelated}
      />
    </div>
  );
};

export default TransactionsPage;
