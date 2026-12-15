import React, { useState, ChangeEvent, FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import {
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaStickyNote,
  FaImage,
  FaCamera,
  FaTimes,
  FaSave,
  FaArrowUp,
  FaArrowDown,
  FaMoneyBillWave,
} from "react-icons/fa";
import api from "../../api/axios";
import { getCategories as apiGetCategories } from "../../api/categories";
import CategorySelector, { CategoryOption } from "../categories/CategorySelector";
import { resolveMediaUrl } from "../../utils/media";
import { createWorker } from "tesseract.js";

interface FormDataType {
  categoryId: string;
  type: "income" | "expense";
  amount: string | number;
  currency: string;
  transactionDate: string;
  note: string;
  location: string;
  receiptImage: string | null;
}

interface TransactionMinimal {
  id?: number;
  category?: { id?: number; type?: string } | null;
  amount?: number | string;
  currency?: string;
  transactionDate?: string;
  note?: string;
  location?: string;
  receiptImage?: string | null;
}

export interface SubmittedTransaction {
  categoryId: number | null;
  type: "income" | "expense";
  amount: number;
  currency: string;
  transactionDate: string;
  note: string;
  location: string;
  receiptImage?: string | null;
}

interface TransactionFormProps {
  transaction?: TransactionMinimal;
  onSubmit: (data: SubmittedTransaction) => void;
  onCancel: () => void;
  loading?: boolean;
}

type CreateWorkerReturn = Awaited<ReturnType<typeof createWorker>>;

const parseOcrAmountString = (s: string): number => {
  if (!s) return 0;
  let cleaned = String(s)
    .replace(/\u00A0/g, " ")
    .replace(/[^0-9.,()\-\s]/g, "")
    .trim();

  const isNegative = /^\(.*\)$/.test(cleaned) || cleaned.indexOf("-") !== -1;
  cleaned = cleaned.replace(/[()-]/g, "").replace(/\s+/g, "");

  const lastDot = cleaned.lastIndexOf(".");
  const lastComma = cleaned.lastIndexOf(",");
  let normalized = cleaned;

  if (lastDot !== -1 && lastComma !== -1) {
    normalized =
      lastDot > lastComma
        ? cleaned.replace(/,/g, "")
        : cleaned.replace(/\./g, "").replace(/,/g, ".");
  } else if (lastComma !== -1) {
    const decimals = cleaned.length - lastComma - 1;
    normalized =
      decimals === 3
        ? cleaned.replace(/,/g, "")
        : cleaned.replace(/\./g, "").replace(/,/g, ".");
  } else {
    normalized = cleaned.replace(/,/g, "");
  }

  const n = parseFloat(normalized);
  if (isNaN(n)) return 0;
  return isNegative ? -n : n;
};

const TransactionForm: React.FC<TransactionFormProps> = ({
  transaction,
  onSubmit,
  onCancel,
  loading = false,
}) => {
  const [formData, setFormData] = useState<FormDataType>({
    categoryId: transaction?.category?.id ? String(transaction.category.id) : "",
    type:
      transaction?.category?.type === "income" ? "income" : "expense",
    amount: transaction?.amount || "",
    currency: transaction?.currency || "VND",
    transactionDate: transaction?.transactionDate
      ? format(new Date(transaction.transactionDate), "yyyy-MM-dd")
      : format(new Date(), "yyyy-MM-dd"),
    note: transaction?.note || "",
    location: transaction?.location || "",
    receiptImage: transaction?.receiptImage || null,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [ocrLoading, setOcrLoading] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<string | null>(
    resolveMediaUrl(transaction?.receiptImage) || null
  );

  const {
    data: categories,
    isLoading: categoriesLoading,
    error: categoriesError,
    refetch: refetchCategories,
  } = useQuery<CategoryOption[], Error>({
    queryKey: ["categories"],
    queryFn: () => apiGetCategories(),
  });

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrors({ ...errors, receiptImage: "Vui lòng chọn file ảnh" });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrors({ ...errors, receiptImage: "File quá lớn (tối đa 5MB)" });
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      setUploadedImage(ev.target?.result as string);
    };
    reader.readAsDataURL(file);

    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await api.post("/transactions/upload-receipt", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const fileUrl = res.data?.data || res.data;
      if (typeof fileUrl === "string" && fileUrl.length > 0) {
        setFormData((prev) => ({ ...prev, receiptImage: fileUrl }));
        toast.success("Đã tải ảnh hóa đơn lên");
      }
    } catch {
      toast.error("Không thể tải ảnh hóa đơn lên máy chủ");
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.categoryId) {
      newErrors.categoryId = "Vui lòng chọn danh mục";
    }

    if (!formData.amount || parseFloat(String(formData.amount)) <= 0) {
      newErrors.amount = "Vui lòng nhập số tiền hợp lệ";
    }

    if (!formData.transactionDate) {
      newErrors.transactionDate = "Vui lòng chọn ngày";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    onSubmit({
      ...formData,
      amount: parseFloat(String(formData.amount)),
      categoryId: formData.categoryId ? Number(formData.categoryId) : null,
    });
  };

  const handleOCR = async () => {
    if (!uploadedImage) return;

    setOcrLoading(true);
    let worker: CreateWorkerReturn | null = null;
    try {
      worker = await createWorker();
      await worker.load();
      await worker.reinitialize("vie+eng");
      const {
        data: { text },
      } = await worker.recognize(uploadedImage);

      const matches =
        text.match(
          /(?:\(?-?\d{1,3}(?:[.,\s]\d{3})+(?:[.,]\d{1,2})?\)?|(?:-?\d+(?:[.,]\d+)?))/g
        ) || text.match(/(\d[\d\s.,]{2,}\d)/g);

      if (matches && matches.length > 0) {
        const amounts = matches
          .map((m) => parseOcrAmountString(m))
          .filter((v) => Math.abs(v) > 0);
        if (amounts.length > 0) {
          const maxAmount = amounts.reduce((a, b) =>
            Math.abs(a) > Math.abs(b) ? a : b
          );
          const finalAmount = Math.round(Math.abs(maxAmount));
          if (finalAmount > 0) {
            setFormData((prev) => ({ ...prev, amount: String(finalAmount) }));
            toast.success(`Đã nhận diện: ${finalAmount.toLocaleString()} VNĐ`);
            return;
          }
        }
      }
      toast.error("Không tìm thấy số tiền rõ ràng trên hóa đơn");
    } catch (error) {
      console.error("OCR error:", error);
      toast.error("Lỗi nhận diện hóa đơn");
    } finally {
      try {
        if (worker) await worker.terminate();
      } catch {
        // ignore
      }
      setOcrLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Type Selector */}
      <div>
        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2.5">
          Loại giao dịch <span className="text-red-500">*</span>
        </label>
        <div className="grid grid-cols-2 gap-3">
          <motion.button
            type="button"
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            onClick={() => setFormData({ ...formData, type: "expense", categoryId: "" })}
            className={`relative p-3.5 rounded-xl border-2 transition-all duration-200 ${
              formData.type === "expense"
                ? "border-red-500 bg-red-50 dark:bg-red-950/40 shadow-md"
                : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-red-300"
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                  formData.type === "expense" ? "bg-red-500" : "bg-slate-200 dark:bg-slate-700"
                }`}
              >
                <FaArrowDown
                  className={formData.type === "expense" ? "text-white" : "text-slate-400"}
                />
              </div>
              <div className="text-left">
                <p
                  className={`font-bold ${
                    formData.type === "expense"
                      ? "text-red-600 dark:text-red-400"
                      : "text-slate-600 dark:text-slate-300"
                  }`}
                >
                  Chi tiêu
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Khoản chi</p>
              </div>
            </div>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            onClick={() => setFormData({ ...formData, type: "income", categoryId: "" })}
            className={`relative p-3.5 rounded-xl border-2 transition-all duration-200 ${
              formData.type === "income"
                ? "border-green-500 bg-green-50 dark:bg-green-950/40 shadow-md"
                : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-green-300"
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                  formData.type === "income" ? "bg-green-500" : "bg-slate-200 dark:bg-slate-700"
                }`}
              >
                <FaArrowUp
                  className={formData.type === "income" ? "text-white" : "text-slate-400"}
                />
              </div>
              <div className="text-left">
                <p
                  className={`font-bold ${
                    formData.type === "income"
                      ? "text-green-600 dark:text-green-400"
                      : "text-slate-600 dark:text-slate-300"
                  }`}
                >
                  Thu nhập
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Nguồn thu</p>
              </div>
            </div>
          </motion.button>
        </div>
      </div>

      {/* Category Select - Theo đúng giao diện từng danh mục, hỗ trợ tạo và xóa trực tiếp */}
      <div>
        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
          Danh mục <span className="text-red-500">*</span>
        </label>
        <CategorySelector
          categories={categories || []}
          selectedId={formData.categoryId}
          onSelect={(id) => {
            setFormData({ ...formData, categoryId: id ? String(id) : "" });
            if (errors.categoryId) setErrors({ ...errors, categoryId: "" });
          }}
          type={formData.type}
          allowCreate
          allowDelete
          loading={categoriesLoading}
          placeholder={`-- Chọn ${formData.type === "expense" ? "khoản chi" : "nguồn thu"} --`}
          error={errors.categoryId}
        />
        {categoriesError && (
          <div className="mt-2 flex items-center gap-2">
            <span className="text-sm text-red-500">Không tải được danh mục.</span>
            <button
              type="button"
              onClick={() => refetchCategories()}
              className="text-sm text-blue-600 hover:underline"
            >
              Thử lại
            </button>
          </div>
        )}
      </div>

      {/* Amount & Currency */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="sm:col-span-2">
          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
            Số tiền <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <FaMoneyBillWave className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 z-10" />
            <input
              type="number"
              title="Số tiền"
              aria-label="Số tiền"
              className={`w-full pl-11 pr-4 py-3 border-2 rounded-xl bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#00C4B4] focus:border-[#00C4B4] transition-all text-lg font-semibold ${
                errors.amount ? "border-red-500" : "border-slate-200 dark:border-slate-700"
              }`}
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              placeholder="0"
              min="0"
              step="1000"
            />
          </div>
          {errors.amount && <p className="mt-1 text-sm text-red-500">{errors.amount}</p>}
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
            Tiền tệ
          </label>
          <select
            title="Tiền tệ"
            aria-label="Tiền tệ"
            className="w-full px-4 py-3.5 border-2 border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#00C4B4] transition-all bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-medium"
            value={formData.currency}
            onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
          >
            <option value="VND">VND (đ)</option>
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
            <option value="JPY">JPY (¥)</option>
          </select>
        </div>
      </div>

      {/* Date & Location */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
            Ngày giao dịch <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <FaCalendarAlt className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 z-10" />
            <input
              type="date"
              title="Ngày giao dịch"
              aria-label="Ngày giao dịch"
              className={`w-full pl-11 pr-4 py-3 border-2 rounded-xl bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[#00C4B4] transition-all ${
                errors.transactionDate ? "border-red-500" : "border-slate-200 dark:border-slate-700"
              }`}
              value={formData.transactionDate}
              onChange={(e) =>
                setFormData({ ...formData, transactionDate: e.target.value })
              }
            />
          </div>
          {errors.transactionDate && (
            <p className="mt-1 text-sm text-red-500">{errors.transactionDate}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
            Địa điểm
          </label>
          <div className="relative">
            <FaMapMarkerAlt className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 z-10" />
            <input
              type="text"
              className="w-full pl-11 pr-4 py-3 border-2 border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[#00C4B4] transition-all"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="Nơi thực hiện giao dịch..."
            />
          </div>
        </div>
      </div>

      {/* Note */}
      <div>
        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
          Ghi chú
        </label>
        <div className="relative">
          <FaStickyNote className="absolute left-4 top-4 text-slate-400 z-10" />
          <textarea
            className="w-full pl-11 pr-4 py-3 border-2 border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[#00C4B4] transition-all resize-none"
            value={formData.note}
            onChange={(e) => setFormData({ ...formData, note: e.target.value })}
            placeholder="Ghi chú về giao dịch..."
            rows={2}
          />
        </div>
      </div>

      {/* Receipt Image Upload + OCR */}
      <div>
        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
          Ảnh hóa đơn
        </label>
        <div className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl p-4 hover:border-[#00C4B4] transition-colors bg-slate-50 dark:bg-slate-900/50">
          <div className="text-center">
            <FaImage className="mx-auto text-3xl text-slate-400 mb-2" />
            <label className="cursor-pointer">
              <span className="px-4 py-2 bg-[#0EA5E9] text-white rounded-lg hover:bg-[#0284C7] inline-flex items-center gap-2 text-sm font-medium transition-colors">
                <FaCamera />
                Chọn ảnh hóa đơn
              </span>
              <input
                type="file"
                title="Ảnh hóa đơn"
                aria-label="Ảnh hóa đơn"
                className="hidden"
                accept="image/*"
                onChange={handleImageUpload}
              />
            </label>
            <p className="text-xs text-slate-500 mt-1.5">PNG, JPG tối đa 5MB</p>
          </div>

          {uploadedImage && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-4"
            >
              <img
                src={uploadedImage}
                alt="Receipt"
                className="w-full h-44 object-contain rounded-lg border-2 border-slate-200 dark:border-slate-700 bg-white"
              />
              <div className="flex gap-2 mt-3">
                <button
                  type="button"
                  onClick={handleOCR}
                  disabled={ocrLoading}
                  className="flex-1 px-4 py-2 bg-[#0EA5E9] text-white rounded-lg hover:bg-[#0284C7] font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                >
                  {ocrLoading ? (
                    <>
                      <span className="loading loading-spinner loading-xs"></span>
                      Đang nhận diện...
                    </>
                  ) : (
                    <>
                      <FaCamera />
                      Nhận diện số tiền (OCR)
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUploadedImage(null);
                    setFormData({ ...formData, receiptImage: null });
                  }}
                  className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                >
                  <FaTimes />
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-2.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 transition-all"
        >
          Hủy
        </button>
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2.5 rounded-xl bg-[#0EA5E9] hover:bg-[#0284C7] text-white font-semibold flex items-center gap-2 shadow-lg shadow-[#0EA5E9]/25 disabled:opacity-50 transition-all"
        >
          {loading ? <span className="loading loading-spinner loading-xs"></span> : <FaSave />}
          {transaction ? "Cập nhật" : "Lưu giao dịch"}
        </button>
      </div>
    </form>
  );
};

export default TransactionForm;
