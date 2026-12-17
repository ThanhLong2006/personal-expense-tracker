import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { FaSlidersH, FaSave, FaShieldAlt, FaTools } from "react-icons/fa";
import {
  getAdminSystemConfig,
  updateAdminSystemConfig,
  type SystemConfig,
} from "../../../api/systemInfo";

const DEFAULT_CONFIG: SystemConfig = {
  maintenanceMode: false,
  maintenanceMessage: "Hệ thống đang bảo trì nâng cấp định kỳ. Vui lòng quay lại sau ít phút.",
  allowRegistration: true,
  requireOtpVerification: true,
  maxLoginAttempts: 5,
  lockoutDurationMinutes: 2,
  sessionTimeoutMinutes: 1440,
  maxUploadSizeMb: 5,
  defaultLanguage: "vi",
  defaultTheme: "light",
  autoBackupEnabled: true,
  backupRetentionDays: 30,
  emailNotificationEnabled: true,
};

const ConfigTab = () => {
  const { t, i18n } = useTranslation();
  const queryClient = useQueryClient();
  const [form, setForm] = useState<SystemConfig>(DEFAULT_CONFIG);

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "system-info", "config"],
    queryFn: getAdminSystemConfig,
  });

  useEffect(() => {
    if (data) setForm({ ...DEFAULT_CONFIG, ...data });
  }, [data]);

  const saveMutation = useMutation({
    mutationFn: updateAdminSystemConfig,
    onSuccess: (res) => {
      toast.success(res?.message || t("admin.savedConfig"));
      queryClient.invalidateQueries({ queryKey: ["admin", "system-info", "config"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "system-info", "status"] });
      queryClient.invalidateQueries({ queryKey: ["public", "system-info"] });
    },
    onError: () => toast.error(t("admin.saveConfigFailed")),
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
      className="space-y-6"
    >
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200/70 dark:border-slate-700 shadow-sm space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3 border-b border-slate-100 dark:border-slate-700 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500 text-white flex items-center justify-center">
              <FaSlidersH />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">
                {t("admin.configTitle")}
              </h3>
              <p className="text-xs text-slate-500">
                {t("admin.configDescription")}
              </p>
            </div>
          </div>

          <button
            type="submit"
            disabled={saveMutation.isPending}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-bold text-sm shadow-md transition-all disabled:opacity-50"
          >
            <FaSave />
            {saveMutation.isPending ? t("admin.saving") : t("admin.saveConfig")}
          </button>
        </div>

        {/* Maintenance & Registration */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="p-4 rounded-2xl border border-amber-200/80 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/20 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-white text-sm">
                <FaTools className="text-amber-500" />
                {t("admin.maintenanceMode")}
              </div>
              <input
                type="checkbox"
                className="toggle toggle-warning"
                checked={form.maintenanceMode}
                onChange={(e) => setForm({ ...form, maintenanceMode: e.target.checked })}
              />
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {t("admin.maintenanceDescription")}
            </p>
            <textarea
              rows={2}
              value={form.maintenanceMessage}
              onChange={(e) => setForm({ ...form, maintenanceMessage: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-amber-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              placeholder={t("admin.maintenancePlaceholder")}
            />
          </div>

          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/40 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-bold text-sm text-slate-800 dark:text-white">
                  {t("admin.allowRegistration")}
                </p>
                <p className="text-xs text-slate-500">{t("admin.registrationDescription")}</p>
              </div>
              <input
                type="checkbox"
                className="toggle toggle-info"
                checked={form.allowRegistration}
                onChange={(e) => setForm({ ...form, allowRegistration: e.target.checked })}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="font-bold text-sm text-slate-800 dark:text-white">
                  {t("admin.requireOtp")}
                </p>
                <p className="text-xs text-slate-500">{t("admin.requireOtpDescription")}</p>
              </div>
              <input
                type="checkbox"
                className="toggle toggle-info"
                checked={form.requireOtpVerification}
                onChange={(e) => setForm({ ...form, requireOtpVerification: e.target.checked })}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="font-bold text-sm text-slate-800 dark:text-white">
                  {t("admin.emailNotifications")}
                </p>
                <p className="text-xs text-slate-500">{t("admin.emailNotificationsDescription")}</p>
              </div>
              <input
                type="checkbox"
                className="toggle toggle-info"
                checked={form.emailNotificationEnabled}
                onChange={(e) => setForm({ ...form, emailNotificationEnabled: e.target.checked })}
              />
            </div>
          </div>
        </div>

        {/* Security & Operational params */}
        <div className="pt-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
            <FaShieldAlt className="text-sky-500" />
            {t("admin.securityOperations")}
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                {t("admin.maxFailedLogins")}
              </label>
              <input
                type="number"
                min={1}
                max={20}
                value={form.maxLoginAttempts}
                onChange={(e) => setForm({ ...form, maxLoginAttempts: Number(e.target.value) || 5 })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                {t("admin.baseLockout")}
              </label>
              <input
                type="number"
                min={1}
                max={1440}
                value={form.lockoutDurationMinutes}
                onChange={(e) =>
                  setForm({ ...form, lockoutDurationMinutes: Number(e.target.value) || 2 })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                {t("admin.sessionDuration")}
              </label>
              <input
                type="number"
                min={15}
                max={43200}
                value={form.sessionTimeoutMinutes}
                onChange={(e) =>
                  setForm({ ...form, sessionTimeoutMinutes: Number(e.target.value) || 1440 })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                {t("admin.maxUpload")}
              </label>
              <input
                type="number"
                min={1}
                max={50}
                value={form.maxUploadSizeMb}
                onChange={(e) => setForm({ ...form, maxUploadSizeMb: Number(e.target.value) || 5 })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                {t("admin.defaultLanguage")}
              </label>
              <select
                value={form.defaultLanguage}
                onChange={(e) => {
                  const language = e.target.value;
                  setForm({ ...form, defaultLanguage: language });
                  localStorage.setItem("admin-language", language);
                  void i18n.changeLanguage(language);
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
              >
                <option value="vi">{t("admin.vietnamese")} (vi)</option>
                <option value="en">{t("admin.english")} (en)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                {t("admin.defaultTheme")}
              </label>
              <select
                value={form.defaultTheme}
                onChange={(e) => setForm({ ...form, defaultTheme: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
              >
                <option value="light">{t("admin.light")} (Light)</option>
                <option value="dark">{t("admin.dark")} (Dark)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                {t("admin.backupRetention")}
              </label>
              <input
                type="number"
                min={1}
                max={365}
                value={form.backupRetentionDays}
                onChange={(e) =>
                  setForm({ ...form, backupRetentionDays: Number(e.target.value) || 30 })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
              />
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 sm:col-span-2">
              <div>
                <p className="font-bold text-sm text-slate-800 dark:text-white">
                  {t("admin.automaticBackup")}
                </p>
                <p className="text-xs text-slate-500">
                  {t("admin.automaticBackupDescription")}
                </p>
              </div>
              <input
                type="checkbox"
                className="toggle toggle-success"
                checked={form.autoBackupEnabled}
                onChange={(e) => setForm({ ...form, autoBackupEnabled: e.target.checked })}
              />
            </div>
          </div>
        </div>
      </div>
    </form>
  );
};

export default ConfigTab;
