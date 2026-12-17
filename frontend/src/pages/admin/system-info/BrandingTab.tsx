import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { FaImage, FaSave, FaUpload, FaTag } from "react-icons/fa";
import {
  getAdminBrandingInfo,
  updateAdminBrandingInfo,
  uploadSystemLogo,
  type BrandingInfo,
} from "../../../api/systemInfo";
import { resolveSystemAssetUrl } from "../../../hooks/usePublicSystemInfo";

const EMPTY_BRANDING: BrandingInfo = {
  systemName: "MeMe",
  shortName: "QLCTCN",
  logoUrl: "/image/logomeme.png",
  faviconUrl: "",
};

const BrandingTab = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [form, setForm] = useState<BrandingInfo>(EMPTY_BRANDING);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "system-info", "branding"],
    queryFn: getAdminBrandingInfo,
  });

  useEffect(() => {
    if (data) setForm({ ...EMPTY_BRANDING, ...data });
  }, [data]);

  const saveMutation = useMutation({
    mutationFn: updateAdminBrandingInfo,
    onSuccess: (res) => {
      toast.success(res?.message || t("admin.brandingSaved"));
      queryClient.invalidateQueries({ queryKey: ["admin", "system-info", "branding"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "system-info", "version"] });
      queryClient.invalidateQueries({ queryKey: ["public", "system-info"] });
    },
    onError: () => toast.error(t("admin.brandingSaveFailed")),
  });

  const handleUploadLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error(t("admin.validImageRequired"));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error(t("admin.logoSizeLimit"));
      return;
    }
    setUploadingLogo(true);
    try {
      const res = await uploadSystemLogo(file);
      const updated = res?.data as BrandingInfo | undefined;
      if (updated?.logoUrl) {
        setForm((prev) => ({ ...prev, logoUrl: updated.logoUrl }));
      }
      toast.success(t("admin.logoUploaded"));
      queryClient.invalidateQueries({ queryKey: ["admin", "system-info", "branding"] });
      queryClient.invalidateQueries({ queryKey: ["public", "system-info"] });
    } catch {
      toast.error(t("admin.logoUploadFailed"));
    } finally {
      setUploadingLogo(false);
      e.target.value = "";
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <span className="loading loading-spinner loading-lg text-sky-500" />
      </div>
    );
  }

  const previewLogoSrc = resolveSystemAssetUrl(form.logoUrl, "/image/logomeme.png");

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!form.systemName.trim()) {
            toast.error(t("admin.systemNameRequired"));
            return;
          }
          saveMutation.mutate(form);
        }}
        className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200/70 dark:border-slate-700 shadow-sm space-y-5"
      >
        <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-700 pb-4">
          <div className="w-10 h-10 rounded-xl bg-teal-500 text-white flex items-center justify-center">
            <FaTag />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">
              {t("admin.brandingTab")}
            </h3>
            <p className="text-xs text-slate-500">
              {t("admin.brandingDescription")}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              {t("admin.systemName")} *
            </label>
            <input
              type="text"
              value={form.systemName}
              onChange={(e) => setForm({ ...form, systemName: e.target.value })}
              placeholder="MeMe"
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              {t("admin.shortName")}
            </label>
            <input
              type="text"
              value={form.shortName}
              onChange={(e) => setForm({ ...form, shortName: e.target.value })}
              placeholder="QLCTCN"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            {t("admin.logoPath")}
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={form.logoUrl}
              onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
              placeholder="/image/logomeme.png"
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
            <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-sky-50 dark:bg-sky-950/40 hover:bg-sky-100 dark:hover:bg-sky-900/50 text-sky-600 dark:text-sky-300 border border-sky-200 dark:border-sky-800 text-sm font-semibold cursor-pointer transition-colors">
              <FaUpload />
              <span>{uploadingLogo ? t("admin.uploading") : t("admin.uploadLogo")}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                disabled={uploadingLogo}
                onChange={handleUploadLogo}
              />
            </label>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            {t("admin.faviconOptional")}
          </label>
          <input
            type="text"
            value={form.faviconUrl}
            onChange={(e) => setForm({ ...form, faviconUrl: e.target.value })}
            placeholder={t("admin.leaveBlankForDefault")}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
          />
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saveMutation.isPending}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0EA5E9] hover:bg-[#0284C7] text-white font-bold text-sm shadow-md transition-all disabled:opacity-50"
          >
            <FaSave />
            {saveMutation.isPending ? t("admin.saving") : t("admin.saveBranding")}
          </button>
        </div>
      </form>

      {/* Live Preview */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200/70 dark:border-slate-700 shadow-sm space-y-5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
          <FaImage className="text-sky-500" />
          {t("admin.livePreview")}
        </div>

        <div className="flex flex-col items-center justify-center p-6 rounded-2xl bg-gradient-to-br from-sky-50 to-teal-50 dark:from-slate-900 dark:to-slate-900 border border-sky-100 dark:border-slate-700">
          <img
            src={previewLogoSrc}
            alt="Logo preview"
            className="w-24 h-24 rounded-2xl object-cover shadow-lg border-2 border-white dark:border-slate-700 bg-white"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = "/image/logomeme.png";
            }}
          />
          <p className="mt-4 text-xl font-black text-slate-800 dark:text-white tracking-tight">
            {form.systemName || "MeMe"}
          </p>
          <span className="text-xs font-semibold text-sky-600 dark:text-sky-400 uppercase tracking-widest mt-1">
            {form.shortName || "QLCTCN"}
          </span>
        </div>

        <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 flex items-center gap-3">
          <img
            src={previewLogoSrc}
            alt="Navbar preview"
            className="w-9 h-9 rounded-full object-cover border border-slate-200"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = "/image/logomeme.png";
            }}
          />
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-800 dark:text-white truncate">
              {form.systemName || "MeMe"}
            </p>
            <p className="text-[11px] text-slate-500 truncate">{t("admin.navbarPreview")}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BrandingTab;
