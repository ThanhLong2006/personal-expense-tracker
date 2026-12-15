import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import {
  FaCodeBranch,
  FaJava,
  FaDatabase,
  FaServer,
  FaClock,
  FaSave,
  FaDesktop,
  FaCheckCircle,
} from "react-icons/fa";
import {
  getAdminVersionInfo,
  updateAdminVersionInfo,
} from "../../../api/systemInfo";

const VersionTab = () => {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    appVersion: "",
    releaseDate: "",
    releaseNotes: "",
  });

  const { data: version, isLoading } = useQuery({
    queryKey: ["admin", "system-info", "version"],
    queryFn: getAdminVersionInfo,
  });

  useEffect(() => {
    if (version) {
      setForm({
        appVersion: version.appVersion || "",
        releaseDate: version.releaseDate || "",
        releaseNotes: version.releaseNotes || "",
      });
    }
  }, [version]);

  const updateMutation = useMutation({
    mutationFn: updateAdminVersionInfo,
    onSuccess: (res) => {
      toast.success(res?.message || "Cập nhật thông tin phiên bản thành công");
      queryClient.invalidateQueries({ queryKey: ["admin", "system-info", "version"] });
      queryClient.invalidateQueries({ queryKey: ["public", "system-info"] });
    },
    onError: () => toast.error("Không thể cập nhật thông tin phiên bản"),
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <span className="loading loading-spinner loading-lg text-sky-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Highlight cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200/70 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Phiên bản phần mềm
            </span>
            <div className="w-9 h-9 rounded-xl bg-sky-50 dark:bg-sky-900/40 text-sky-500 flex items-center justify-center">
              <FaCodeBranch />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-800 dark:text-white mt-2">
            v{version?.appVersion || "1.0.0"}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Build artifact: {version?.buildVersion || "1.0.0"}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200/70 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Nền tảng Backend
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-900/40 text-emerald-500 flex items-center justify-center">
              <FaJava />
            </div>
          </div>
          <p className="text-xl font-black text-slate-800 dark:text-white mt-2">
            Java {version?.javaVersion}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Spring Boot {version?.springBootVersion}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200/70 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Cơ sở dữ liệu
            </span>
            <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-900/40 text-indigo-500 flex items-center justify-center">
              <FaDatabase />
            </div>
          </div>
          <p className="text-xl font-black text-slate-800 dark:text-white mt-2 truncate">
            {version?.databaseProduct || "MySQL"}
          </p>
          <p className="text-xs text-slate-500 mt-1 truncate">
            {version?.databaseVersion || "-"}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200/70 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Thời gian hoạt động
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-900/40 text-amber-500 flex items-center justify-center">
              <FaClock />
            </div>
          </div>
          <p className="text-xl font-black text-slate-800 dark:text-white mt-2">
            {version?.uptimeFormatted || "00:00:00"}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Môi trường: {version?.environment || "default"}
          </p>
        </div>
      </div>

      {/* Technical details & Editable release info */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200/70 dark:border-slate-700 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-500 text-white flex items-center justify-center">
              <FaServer />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">
                Chi tiết môi trường phần mềm
              </h3>
              <p className="text-xs text-slate-500">Thông số kỹ thuật thu thập trực tiếp từ máy chủ</p>
            </div>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-700 text-sm">
            <div className="py-2.5 flex justify-between gap-4">
              <span className="text-slate-500">Tên ứng dụng</span>
              <span className="font-semibold text-slate-800 dark:text-white">{version?.appName}</span>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <span className="text-slate-500">Phiên bản phát hành</span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-600">
                <FaCheckCircle size={12} /> v{version?.appVersion}
              </span>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <span className="text-slate-500">Ngày phát hành</span>
              <span className="font-semibold text-slate-800 dark:text-white">{version?.releaseDate}</span>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <span className="text-slate-500">Hệ điều hành</span>
              <span className="font-semibold text-slate-800 dark:text-white inline-flex items-center gap-1.5">
                <FaDesktop className="text-slate-400" />
                {version?.osName} ({version?.osArch})
              </span>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <span className="text-slate-500">Java Runtime</span>
              <span className="font-semibold text-slate-800 dark:text-white text-right">
                {version?.javaVersion} ({version?.javaVendor})
              </span>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <span className="text-slate-500">Khởi động máy chủ lúc</span>
              <span className="font-semibold text-slate-800 dark:text-white">
                {version?.serverStartedAt
                  ? format(new Date(version.serverStartedAt), "dd/MM/yyyy HH:mm:ss", { locale: vi })
                  : "-"}
              </span>
            </div>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateMutation.mutate(form);
          }}
          className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200/70 dark:border-slate-700 shadow-sm space-y-4"
        >
          <div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">
              Cập nhật thông tin phát hành
            </h3>
            <p className="text-xs text-slate-500">
              Cập nhật số phiên bản hiển thị và ghi chú phát hành phần mềm
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Số phiên bản *
              </label>
              <input
                type="text"
                value={form.appVersion}
                onChange={(e) => setForm({ ...form, appVersion: e.target.value })}
                placeholder="1.0.0"
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Ngày phát hành
              </label>
              <input
                type="date"
                value={form.releaseDate}
                onChange={(e) => setForm({ ...form, releaseDate: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Ghi chú phát hành (Changelog)
            </label>
            <textarea
              rows={5}
              value={form.releaseNotes}
              onChange={(e) => setForm({ ...form, releaseNotes: e.target.value })}
              placeholder="Mô tả các tính năng mới, cải tiến trong phiên bản..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={updateMutation.isPending}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-bold text-sm shadow-md transition-all disabled:opacity-50"
            >
              <FaSave />
              {updateMutation.isPending ? "Đang lưu..." : "Lưu thông tin phiên bản"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default VersionTab;
