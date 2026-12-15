import React, { useState } from "react";
import { motion } from "framer-motion";
import { FaInbox, FaPlus, FaPen, FaTrashCan, FaImage } from "react-icons/fa6";
import { Transaction } from "./types";
import CategoryIcon from "../../../components/categories/CategoryIcon";
import { resolveMediaUrl } from "../../../utils/media";

interface TransactionTableProps {
  isLoading: boolean;
  transactions: Transaction[];
  selectedTransactions: number[];
  setSelectedTransactions: (ids: number[]) => void;
  selectAll: boolean;
  toggleSelectAll: () => void;
  toggleSelectTransaction: (id: number) => void;
  handleEdit: (t: Transaction) => void;
  handleDelete: (id: number) => void;
  handleBulkDelete: () => void;
  setShowAddModal: (show: boolean) => void;
}

const TransactionTable: React.FC<TransactionTableProps> = ({
  isLoading,
  transactions,
  selectedTransactions,
  selectAll,
  toggleSelectAll,
  toggleSelectTransaction,
  handleEdit,
  handleDelete,
  handleBulkDelete,
  setShowAddModal,
}) => {
  const [previewReceipt, setPreviewReceipt] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <span className="loading loading-spinner loading-lg text-primary"></span>
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <FaInbox className="text-6xl text-slate-300 dark:text-slate-600 mb-4" />
        <h3 className="text-xl font-bold mb-2 text-slate-700 dark:text-slate-200">
          Chưa có giao dịch
        </h3>
        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="btn btn-primary bg-[#0EA5E9] border-none hover:bg-[#0284C7] text-white"
        >
          <FaPlus size={14} /> Thêm giao dịch đầu tiên
        </button>
      </div>
    );
  }

  return (
    <>
      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="table table-zebra w-full">
          <thead>
            <tr className="text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
              <th>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    className="checkbox checkbox-primary checkbox-sm"
                    checked={selectAll}
                    onChange={toggleSelectAll}
                  />
                  {selectedTransactions.length > 0 && (
                    <button
                      type="button"
                      onClick={handleBulkDelete}
                      className="btn btn-xs btn-error btn-outline"
                    >
                      Xóa ({selectedTransactions.length})
                    </button>
                  )}
                </div>
              </th>
              <th>Ngày</th>
              <th>Danh mục</th>
              <th>Số tiền</th>
              <th>Ghi chú</th>
              <th>Địa điểm</th>
              <th>Hóa đơn</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((t) => {
              const isIncome = t.category?.type === "income";
              const receiptUrl = resolveMediaUrl(t.receiptImage);
              return (
                <motion.tr
                  key={t.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="hover border-b border-slate-100 dark:border-slate-700/60"
                >
                  <td>
                    <input
                      type="checkbox"
                      className="checkbox checkbox-primary checkbox-sm"
                      checked={selectedTransactions.includes(t.id)}
                      onChange={() => toggleSelectTransaction(t.id)}
                    />
                  </td>
                  <td className="whitespace-nowrap text-sm text-slate-700 dark:text-slate-200">
                    {t.transactionDate
                      ? new Date(t.transactionDate).toLocaleDateString("vi-VN")
                      : "-"}
                  </td>
                  <td>
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 border ${
                          isIncome
                            ? "bg-green-50 dark:bg-green-950/40 border-green-200 dark:border-green-800 text-green-600 dark:text-green-400"
                            : "bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400"
                        }`}
                      >
                        <CategoryIcon icon={t.category?.icon} className="w-4 h-4" />
                      </div>
                      <span className="font-semibold text-sm text-slate-800 dark:text-slate-100">
                        {t.category?.name || "Không có danh mục"}
                      </span>
                    </div>
                  </td>
                  <td
                    className={`font-bold whitespace-nowrap ${
                      isIncome
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-rose-600 dark:text-rose-400"
                    }`}
                  >
                    {isIncome ? "+" : "-"}
                    {new Intl.NumberFormat("vi-VN").format(Number(t.amount || 0))}{" "}
                    {t.currency || "VND"}
                  </td>
                  <td className="max-w-[200px] truncate text-sm text-slate-600 dark:text-slate-300">
                    {t.note || "-"}
                  </td>
                  <td className="max-w-[160px] truncate text-sm text-slate-500 dark:text-slate-400">
                    {t.location || "-"}
                  </td>
                  <td>
                    {receiptUrl ? (
                      <button
                        type="button"
                        onClick={() => setPreviewReceipt(receiptUrl)}
                        className="btn btn-ghost btn-xs text-[#0EA5E9]"
                        title="Xem ảnh hóa đơn"
                      >
                        <FaImage size={15} />
                      </button>
                    ) : (
                      <span className="text-slate-300 dark:text-slate-600">-</span>
                    )}
                  </td>
                  <td>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleEdit(t)}
                        className="btn btn-ghost btn-xs text-blue-600 dark:text-blue-400"
                        title="Sửa"
                      >
                        <FaPen />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(t.id)}
                        className="btn btn-ghost btn-xs text-red-600 dark:text-red-400"
                        title="Xóa"
                      >
                        <FaTrashCan />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List */}
      <div className="md:hidden space-y-3">
        <div className="flex items-center justify-between px-1 py-1.5 border-b border-slate-100 dark:border-slate-700">
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              className="checkbox checkbox-primary checkbox-xs"
              checked={selectAll}
              onChange={toggleSelectAll}
            />
            Chọn tất cả
          </label>
          {selectedTransactions.length > 0 && (
            <button
              type="button"
              onClick={handleBulkDelete}
              className="btn btn-xs btn-error btn-outline"
            >
              Xóa ({selectedTransactions.length})
            </button>
          )}
        </div>

        {transactions.map((t) => {
          const isIncome = t.category?.type === "income";
          const receiptUrl = resolveMediaUrl(t.receiptImage);
          return (
            <div
              key={t.id}
              className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/60 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <input
                    type="checkbox"
                    className="checkbox checkbox-primary checkbox-xs shrink-0"
                    checked={selectedTransactions.includes(t.id)}
                    onChange={() => toggleSelectTransaction(t.id)}
                  />
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
                      isIncome
                        ? "bg-green-50 dark:bg-green-950/40 border-green-200 text-green-600"
                        : "bg-red-50 dark:bg-red-950/40 border-red-200 text-red-600"
                    }`}
                  >
                    <CategoryIcon icon={t.category?.icon} className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-800 dark:text-white truncate">
                      {t.category?.name || "Không có danh mục"}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {t.transactionDate
                        ? new Date(t.transactionDate).toLocaleDateString("vi-VN")
                        : "-"}
                    </p>
                  </div>
                </div>
                <span
                  className={`font-black text-sm whitespace-nowrap shrink-0 ${
                    isIncome
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-rose-600 dark:text-rose-400"
                  }`}
                >
                  {isIncome ? "+" : "-"}
                  {new Intl.NumberFormat("vi-VN").format(Number(t.amount || 0))}{" "}
                  {t.currency || "VND"}
                </span>
              </div>

              {(t.note || t.location) && (
                <p className="text-xs text-slate-500 dark:text-slate-400 pl-6 truncate">
                  {t.note || ""}
                  {t.note && t.location ? " • " : ""}
                  {t.location ? `📍 ${t.location}` : ""}
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
                {receiptUrl && (
                  <button
                    type="button"
                    onClick={() => setPreviewReceipt(receiptUrl)}
                    className="btn btn-ghost btn-xs text-[#0EA5E9]"
                  >
                    <FaImage size={13} /> Hóa đơn
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleEdit(t)}
                  className="btn btn-ghost btn-xs text-blue-600 dark:text-blue-400"
                >
                  <FaPen size={11} /> Sửa
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(t.id)}
                  className="btn btn-ghost btn-xs text-red-600 dark:text-red-400"
                >
                  <FaTrashCan size={11} /> Xóa
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Receipt Preview Modal */}
      {previewReceipt && (
        <div
          className="modal modal-open z-[100]"
          onClick={() => setPreviewReceipt(null)}
        >
          <div
            className="modal-box max-w-lg bg-white dark:bg-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-bold text-lg">Ảnh hóa đơn</h3>
              <button
                type="button"
                onClick={() => setPreviewReceipt(null)}
                className="btn btn-sm btn-circle btn-ghost"
              >
                ✕
              </button>
            </div>
            <img
              src={previewReceipt}
              alt="Hóa đơn"
              className="w-full max-h-[65vh] object-contain rounded-xl border border-slate-200 dark:border-slate-700"
            />
          </div>
        </div>
      )}
    </>
  );
};

export default TransactionTable;
