import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { FaGlobe, FaSave, FaEnvelope, FaPhone, FaMapMarkerAlt, FaClock } from "react-icons/fa";
import {
  getAdminWebsiteInfo,
  updateAdminWebsiteInfo,
  type WebsiteInfo,
} from "../../../api/systemInfo";

const EMPTY_WEBSITE: WebsiteInfo = {
  title: "",
  slogan: "",
  description: "",
  contactEmail: "",
  contactPhone: "",
  contactAddress: "",
  supportHours: "",
  facebookUrl: "",
  copyrightText: "",
  seoKeywords: "",
};

const WebsiteTab = () => {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<WebsiteInfo>(EMPTY_WEBSITE);

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "system-info", "website"],
    queryFn: getAdminWebsiteInfo,
  });

  useEffect(() => {
    if (data) setForm({ ...EMPTY_WEBSITE, ...data });
  }, [data]);

  const saveMutation = useMutation({
    mutationFn: updateAdminWebsiteInfo,
    onSuccess: (res) => {
      toast.success(res?.message || "Đã cập nhật thông tin website");
      queryClient.invalidateQueries({ queryKey: ["admin", "system-info", "website"] });
      queryClient.invalidateQueries({ queryKey: ["public", "system-info"] });
    },
    onError: () => toast.error("Không thể cập nhật thông tin website"),
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <span className="loading loading-spinner loading-lg text-sky-500" />
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        saveMutation.mutate(form);
      }}
      className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200/70 dark:border-slate-700 shadow-sm space-y-6"
    >
      <div className="flex items-center justify-between flex-wrap gap-3 border-b border-slate-100 dark:border-slate-700 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-500 text-white flex items-center justify-center">
            <FaGlobe />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">
              Quản lý thông tin Website
            </h3>
            <p className="text-xs text-slate-500">
              Thông tin hiển thị trực tiếp trên tiêu đề trình duyệt, Footer và trang công khai
            </p>
          </div>
        </div>
        <button
          type="submit"
          disabled={saveMutation.isPending}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-bold text-sm shadow-md transition-all disabled:opacity-50"
        >
          <FaSave />
          {saveMutation.isPending ? "Đang lưu..." : "Lưu thông tin website"}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            Tiêu đề Website (Title)
          </label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="MeMe - Quản Lý Chi Tiêu Cá Nhân"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            Khẩu hiệu (Slogan)
          </label>
          <input
            type="text"
            value={form.slogan}
            onChange={(e) => setForm({ ...form, slogan: e.target.value })}
            placeholder="Quản lý tài chính cá nhân thế hệ mới"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            Mô tả Website
          </label>
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            <FaEnvelope className="inline mr-1.5 text-sky-500" />
            Email liên hệ
          </label>
          <input
            type="email"
            value={form.contactEmail}
            onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            <FaPhone className="inline mr-1.5 text-sky-500" />
            Số điện thoại / Hotline
          </label>
          <input
            type="text"
            value={form.contactPhone}
            onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            <FaMapMarkerAlt className="inline mr-1.5 text-sky-500" />
            Địa chỉ
          </label>
          <input
            type="text"
            value={form.contactAddress}
            onChange={(e) => setForm({ ...form, contactAddress: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            <FaClock className="inline mr-1.5 text-sky-500" />
            Giờ làm việc / Hỗ trợ
          </label>
          <input
            type="text"
            value={form.supportHours}
            onChange={(e) => setForm({ ...form, supportHours: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            Fanpage Facebook URL
          </label>
          <input
            type="url"
            value={form.facebookUrl}
            onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
            placeholder="https://facebook.com/..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            Bản quyền (Footer Copyright)
          </label>
          <input
            type="text"
            value={form.copyrightText}
            onChange={(e) => setForm({ ...form, copyrightText: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            Từ khóa SEO (cách nhau bởi dấu phẩy)
          </label>
          <input
            type="text"
            value={form.seoKeywords}
            onChange={(e) => setForm({ ...form, seoKeywords: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
          />
        </div>
      </div>
    </form>
  );
};

export default WebsiteTab;
