import React, { useState } from "react";
import * as XLSX from "xlsx";
import toast from "react-hot-toast";
import { FaFileExcel, FaFileCsv, FaPrint, FaDownload, FaUpload } from "react-icons/fa6";
import TransactionForm, { SubmittedTransaction } from "../../../components/transactions/TransactionForm";
import api from "../../../api/axios";
import { CategoryOption } from "../../../components/categories/CategorySelector";
import { Transaction } from "./types";

interface TransactionModalsProps {
  showAddModal: boolean;
  setShowAddModal: (show: boolean) => void;
  showEditModal: boolean;
  setShowEditModal: (show: boolean) => void;
  showDeleteModal: boolean;
  setShowDeleteModal: (show: boolean) => void;
  showImportModal: boolean;
  setShowImportModal: (show: boolean) => void;
  showExportModal: boolean;
  setShowExportModal: (show: boolean) => void;
  editingTransaction: Transaction | null;
  createMutation: { mutate: (data: SubmittedTransaction, options?: { onSuccess?: () => void }) => void; isPending: boolean };
  updateMutation: { mutate: (vars: { id: number; data: Partial<SubmittedTransaction> }, options?: { onSuccess?: () => void }) => void; isPending: boolean };
  deleteMutation: { mutate: (id: number, options?: { onSuccess?: () => void }) => void; isPending: boolean };
  transactions?: Transaction[];
  categories?: CategoryOption[];
  onImported?: () => void;
}

const TransactionModals: React.FC<TransactionModalsProps> = ({
  showAddModal,
  setShowAddModal,
  showEditModal,
  setShowEditModal,
  showDeleteModal,
  setShowDeleteModal,
  showImportModal,
  setShowImportModal,
  showExportModal,
  setShowExportModal,
  editingTransaction,
  createMutation,
  updateMutation,
  deleteMutation,
  transactions = [],
  categories = [],
  onImported,
}) => {
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importing, setImporting] = useState(false);

  const handleDownloadTemplate = () => {
    const sample = [
      {
        "Ngày (YYYY-MM-DD)": new Date().toISOString().slice(0, 10),
        "Danh mục": categories[0]?.name || "Ăn uống",
        "Số tiền": 50000,
        "Tiền tệ": "VND",
        "Ghi chú": "Ăn trưa",
        "Địa điểm": "Quận 1",
      },
    ];
    const ws = XLSX.utils.json_to_sheet(sample);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "MauImport");
    XLSX.writeFile(wb, "mau-import-giao-dich.xlsx");
  };

  const handleImportSubmit = async () => {
    if (!importFile) {
      toast.error("Vui lòng chọn file Excel (.xlsx) hoặc CSV (.csv)");
      return;
    }

    setImporting(true);
    try {
      const buffer = await importFile.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(firstSheet);

      if (!rows || rows.length === 0) {
        toast.error("File không có dữ liệu giao dịch");
        setImporting(false);
        return;
      }

      let successCount = 0;
      let failCount = 0;

      for (const row of rows) {
        const rawDate =
          row["Ngày (YYYY-MM-DD)"] || row["Ngày"] || row["date"] || row["transactionDate"];
        const rawCategory = String(
          row["Danh mục"] || row["category"] || row["Category"] || ""
        ).trim();
        const rawAmount = row["Số tiền"] || row["amount"] || row["Amount"];
        const rawCurrency = String(row["Tiền tệ"] || row["currency"] || "VND").trim();
        const rawNote = String(row["Ghi chú"] || row["note"] || "").trim();
        const rawLocation = String(row["Địa điểm"] || row["location"] || "").trim();

        const amount = Number(String(rawAmount || 0).replace(/[^0-9.-]/g, ""));
        if (!amount || amount <= 0) {
          failCount++;
          continue;
        }

        const matchedCat =
          categories.find((c) => c.name?.toLowerCase() === rawCategory.toLowerCase()) ||
          categories[0];

        if (!matchedCat) {
          failCount++;
          continue;
        }

        let dateStr = new Date().toISOString().slice(0, 10);
        if (typeof rawDate === "number") {
          // Excel serial date
          const parsed = XLSX.SSF.parse_date_code(rawDate);
          if (parsed) {
            dateStr = `${parsed.y}-${String(parsed.m).padStart(2, "0")}-${String(
              parsed.d
            ).padStart(2, "0")}`;
          }
        } else if (rawDate) {
          const d = new Date(String(rawDate));
          if (!isNaN(d.getTime())) {
            dateStr = d.toISOString().slice(0, 10);
          }
        }

        try {
          await api.post("/transactions", {
            categoryId: matchedCat.id,
            type: matchedCat.type || "expense",
            amount: String(amount),
            currency: rawCurrency || "VND",
            transactionDate: dateStr,
            note: rawNote,
            location: rawLocation,
          });
          successCount++;
        } catch {
          failCount++;
        }
      }

      if (successCount > 0) {
        toast.success(
          `Đã import thành công ${successCount} giao dịch${
            failCount > 0 ? ` (${failCount} dòng bỏ qua)` : ""
          }`
        );
        onImported?.();
        setImportFile(null);
        setShowImportModal(false);
      } else {
        toast.error("Không import được giao dịch nào. Vui lòng kiểm tra định dạng file.");
      }
    } catch (err) {
      console.error("Import error:", err);
      toast.error("Lỗi đọc file Excel/CSV");
    } finally {
      setImporting(false);
    }
  };

  const handleExportExcel = () => {
    if (transactions.length === 0) {
      toast.error("Không có dữ liệu giao dịch để xuất");
      return;
    }
    const rows = transactions.map((t) => ({
      Ngày: t.transactionDate,
      "Danh mục": t.category?.name || "",
      Loại: t.category?.type === "income" ? "Thu nhập" : "Chi tiêu",
      "Số tiền": t.amount,
      "Tiền tệ": t.currency || "VND",
      "Ghi chú": t.note || "",
      "Địa điểm": t.location || "",
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "GiaoDich");
    XLSX.writeFile(wb, `giao-dich-${new Date().toISOString().slice(0, 10)}.xlsx`);
    toast.success("Đã xuất file Excel!");
    setShowExportModal(false);
  };

  const handleExportCsv = () => {
    if (transactions.length === 0) {
      toast.error("Không có dữ liệu giao dịch để xuất");
      return;
    }
    const headers = ["Ngày", "Danh mục", "Loại", "Số tiền", "Tiền tệ", "Ghi chú", "Địa điểm"];
    const csvRows = [
      headers.join(","),
      ...transactions.map((t) =>
        [
          t.transactionDate,
          `"${(t.category?.name || "").replace(/"/g, '""')}"`,
          t.category?.type === "income" ? "Thu nhập" : "Chi tiêu",
          t.amount,
          t.currency || "VND",
          `"${(t.note || "").replace(/"/g, '""')}"`,
          `"${(t.location || "").replace(/"/g, '""')}"`,
        ].join(",")
      ),
    ];
    const blob = new Blob(["\uFEFF" + csvRows.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `giao-dich-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Đã xuất file CSV!");
    setShowExportModal(false);
  };

  const handleExportPdfPrint = () => {
    if (transactions.length === 0) {
      toast.error("Không có dữ liệu giao dịch để xuất");
      return;
    }
    const printWin = window.open("", "_blank", "width=900,height=700");
    if (!printWin) {
      toast.error("Trình duyệt đang chặn popup. Vui lòng cho phép popup để in PDF.");
      return;
    }
    const rowsHtml = transactions
      .map(
        (t) => `
      <tr>
        <td>${t.transactionDate}</td>
        <td>${t.category?.name || "-"}</td>
        <td>${t.category?.type === "income" ? "Thu nhập" : "Chi tiêu"}</td>
        <td style="text-align:right;font-weight:bold;color:${
          t.category?.type === "income" ? "#16a34a" : "#dc2626"
        }">${t.category?.type === "income" ? "+" : "-"}${Number(t.amount).toLocaleString(
          "vi-VN"
        )} ${t.currency || "VND"}</td>
        <td>${t.note || "-"}</td>
        <td>${t.location || "-"}</td>
      </tr>`
      )
      .join("");

    printWin.document.write(`
      <html>
        <head>
          <title>Báo cáo giao dịch</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 24px; color: #1e293b; }
            h1 { margin-bottom: 4px; }
            p { color: #64748b; margin-top: 0; }
            table { width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 13px; }
            th, td { border: 1px solid #cbd5e1; padding: 8px 10px; text-align: left; }
            th { background: #f1f5f9; }
          </style>
        </head>
        <body>
          <h1>Danh sách giao dịch</h1>
          <p>Ngày xuất: ${new Date().toLocaleDateString("vi-VN")} • Tổng: ${transactions.length} giao dịch</p>
          <table>
            <thead>
              <tr><th>Ngày</th><th>Danh mục</th><th>Loại</th><th>Số tiền</th><th>Ghi chú</th><th>Địa điểm</th></tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
          <script>window.onload = () => { window.print(); }</script>
        </body>
      </html>
    `);
    printWin.document.close();
    setShowExportModal(false);
  };

  return (
    <>
      {/* Add Modal */}
      {showAddModal && (
        <div className="modal modal-open z-50">
          <div className="modal-box max-w-2xl bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg">Thêm giao dịch mới</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="btn btn-sm btn-circle btn-ghost"
              >
                ✕
              </button>
            </div>
            <TransactionForm
              onSubmit={(data: SubmittedTransaction) =>
                createMutation.mutate(data, {
                  onSuccess: () => setShowAddModal(false),
                })
              }
              onCancel={() => setShowAddModal(false)}
              loading={createMutation.isPending}
            />
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && editingTransaction && (
        <div className="modal modal-open z-50">
          <div className="modal-box max-w-2xl bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg">Sửa giao dịch</h3>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="btn btn-sm btn-circle btn-ghost"
              >
                ✕
              </button>
            </div>
            <TransactionForm
              transaction={{
                id: editingTransaction.id,
                amount: editingTransaction.amount,
                currency: editingTransaction.currency,
                transactionDate: editingTransaction.transactionDate,
                note: editingTransaction.note,
                location: editingTransaction.location,
                receiptImage: editingTransaction.receiptImage,
                category: editingTransaction.category,
              }}
              onSubmit={(data: SubmittedTransaction) =>
                updateMutation.mutate(
                  { id: editingTransaction.id, data },
                  {
                    onSuccess: () => setShowEditModal(false),
                  }
                )
              }
              onCancel={() => setShowEditModal(false)}
              loading={updateMutation.isPending}
            />
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && editingTransaction && (
        <div className="modal modal-open z-50">
          <div className="modal-box bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100">
            <h3 className="font-bold text-lg">Xác nhận xóa</h3>
            <p className="py-4 text-slate-600 dark:text-slate-300">
              Bạn có chắc chắn muốn xóa giao dịch{" "}
              <strong>{editingTransaction.category?.name}</strong> (
              {Number(editingTransaction.amount).toLocaleString("vi-VN")} đ) không?
            </p>
            <div className="modal-action">
              <button
                type="button"
                className="btn"
                onClick={() => setShowDeleteModal(false)}
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={deleteMutation.isPending}
                className="btn btn-error text-white"
                onClick={() =>
                  deleteMutation.mutate(editingTransaction.id, {
                    onSuccess: () => setShowDeleteModal(false),
                  })
                }
              >
                {deleteMutation.isPending ? "Đang xóa..." : "Xóa"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Import Modal */}
      {showImportModal && (
        <div className="modal modal-open z-50">
          <div className="modal-box bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100">
            <h3 className="font-bold text-lg mb-2">Import giao dịch từ Excel / CSV</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
              Hỗ trợ file .xlsx, .xls, .csv với các cột: Ngày, Danh mục, Số tiền, Tiền tệ, Ghi chú, Địa điểm.
            </p>
            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="btn btn-sm btn-outline border-[#0EA5E9] text-[#0EA5E9] hover:bg-[#0EA5E9] hover:text-white hover:border-[#0EA5E9] mb-4 gap-2"
            >
              <FaDownload size={12} /> Tải file mẫu (.xlsx)
            </button>
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={(e) => setImportFile(e.target.files?.[0] || null)}
              className="file-input file-input-bordered w-full bg-white dark:bg-slate-900"
            />
            <div className="modal-action">
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setShowImportModal(false);
                  setImportFile(null);
                }}
              >
                Đóng
              </button>
              <button
                type="button"
                disabled={importing || !importFile}
                className="btn btn-primary bg-[#0EA5E9] border-none hover:bg-[#0284C7] text-white gap-2"
                onClick={handleImportSubmit}
              >
                <FaUpload size={13} />
                {importing ? "Đang import..." : "Import ngay"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Export Modal */}
      {showExportModal && (
        <div className="modal modal-open z-50">
          <div className="modal-box bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100">
            <h3 className="font-bold text-lg mb-2">Export dữ liệu giao dịch</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
              Xuất {transactions.length} giao dịch đang hiển thị sang định dạng bạn muốn.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={handleExportExcel}
                className="btn btn-outline border-[#0EA5E9] text-[#0EA5E9] hover:bg-[#0EA5E9] hover:text-white hover:border-[#0EA5E9] gap-2"
              >
                <FaFileExcel /> Excel (.xlsx)
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                className="btn btn-outline border-blue-600 text-blue-600 hover:bg-blue-50 gap-2"
              >
                <FaFileCsv /> CSV (.csv)
              </button>
              <button
                type="button"
                onClick={handleExportPdfPrint}
                className="btn btn-outline border-[#0EA5E9] text-[#0EA5E9] hover:bg-[#0EA5E9] hover:text-white hover:border-[#0EA5E9] gap-2"
              >
                <FaPrint /> In / PDF
              </button>
            </div>
            <div className="modal-action">
              <button
                type="button"
                className="btn"
                onClick={() => setShowExportModal(false)}
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default TransactionModals;
