import { useState, useRef, useEffect } from "react";
import { useAuthStore } from "../../store/authStore";
import { useThemeStore, ThemeMode } from "../../store/themeStore";
import { useLocation } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import * as XLSX from "xlsx";
import Toggle from "../../components/ui/Toggle";
import toast from "react-hot-toast";
import {
  updateProfile,
  changePassword,
  uploadAvatar,
  getCurrentUser,
  setupTwoFactor,
  enableTwoFactor,
  disableTwoFactor,
  deleteAccount,
  type UpdateProfileRequest,
  type ChangePasswordRequest,
} from "../../api/user";
import api from "../../api/axios";
import { resolveMediaUrl } from "../../utils/media";
import {
  FaEdit,
  FaCamera,
  FaSave,
  FaTimes,
  FaUser,
  FaLock,
  FaUsers,
  FaUserFriends,
  FaBell,
  FaDownload,
  FaCog,
  FaTrash,
  FaExclamationTriangle,
  FaEye,
  FaEyeSlash,
  FaPlus,
  FaFileExcel,
  FaFileCsv,
  FaFileCode,
  FaShieldAlt,
  FaGlobe,
} from "react-icons/fa";

interface ExpenseGroup {
  id: string;
  name: string;
  description: string;
  budget: number;
  createdAt: string;
}

interface GroupMember {
  id: string;
  groupId: string;
  name: string;
  email: string;
  role: "ADMIN" | "MEMBER" | "VIEWER";
  joinedAt: string;
}

const PREFS_STORAGE_KEY = "user-settings-prefs";

const SettingsPage = () => {
  const { user, logout, updateUser } = useAuthStore();
  const { theme, setTheme } = useThemeStore();
  const { i18n } = useTranslation();
  const location = useLocation();
  const queryClient = useQueryClient();

  const searchParams = new URLSearchParams(location.search);
  const tabFromUrl = searchParams.get("tab");

  const [activeTab, setActiveTab] = useState(tabFromUrl || "Cài đặt chung");
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  // Preferences state
  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem(PREFS_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return {
      desktopNotification: true,
      unreadBadge: true,
      communicationEmails: true,
      announcementsUpdates: false,
      language: i18n.language || "vi",
    };
  });

  // Query profile
  const { data: userProfile } = useQuery({
    queryKey: ["user", "profile"],
    queryFn: async () => {
      const response = await getCurrentUser();
      return response.data;
    },
  });

  // Query account stats
  const { data: accountStats, isLoading: accountStatsLoading } = useQuery({
    queryKey: ["account-stats"],
    queryFn: async () => {
      try {
        const [transRes, catsRes, firstTransRes] = await Promise.all([
          api.get("/transactions", { params: { size: 1 } }),
          api.get("/categories"),
          api.get("/transactions", { params: { size: 1, sort: "transactionDate,asc" } }),
        ]);

        const totalTransactions = transRes.data?.data?.totalElements || 0;
        const totalCategories = Array.isArray(catsRes.data?.data) ? catsRes.data.data.length : 0;

        let daysMember = 0;
        if (firstTransRes.data?.data?.content?.[0]?.transactionDate) {
          const firstDate = new Date(firstTransRes.data.data.content[0].transactionDate);
          const diffTime = Math.abs(Date.now() - firstDate.getTime());
          daysMember = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
        }
        return { totalTransactions, totalCategories, daysMember };
      } catch {
        return { totalTransactions: 0, totalCategories: 0, daysMember: 0 };
      }
    },
  });

  // Profile form
  const [profileForm, setProfileForm] = useState({
    fullName: userProfile?.fullName || user?.fullName || "",
    email: userProfile?.email || user?.email || "",
    phone: userProfile?.phone || user?.phone || "",
    avatar: userProfile?.avatarUrl || userProfile?.avatar || user?.avatarUrl || "",
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (userProfile) {
      const av = userProfile.avatarUrl || userProfile.avatar || "";
      setProfileForm({
        fullName: userProfile.fullName || "",
        email: userProfile.email || "",
        phone: userProfile.phone || "",
        avatar: av,
      });
      if (av) setPreviewImage(resolveMediaUrl(av));
      updateUser({
        fullName: userProfile.fullName,
        phone: userProfile.phone,
        avatarUrl: av,
        avatar: av,
        twoFactorEnabled: userProfile.twoFactorEnabled,
      });
    }
  }, [userProfile, updateUser]);

  useEffect(() => {
    const sp = new URLSearchParams(location.search);
    const t = sp.get("tab");
    if (t) setActiveTab(t);
  }, [location.search]);

  // Security states
  const [securityForm, setSecurityForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    next: false,
    confirm: false,
  });
  const [twoFaModalOpen, setTwoFaModalOpen] = useState(false);
  const [twoFaData, setTwoFaData] = useState<{ secret: string; qrCode: string } | null>(null);
  const [twoFaCode, setTwoFaCode] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");

  // Groups & Members states (persisted per user)
  const groupStorageKey = `qlcn_groups_${user?.id || "default"}`;
  const memberStorageKey = `qlcn_members_${user?.id || "default"}`;

  const [groups, setGroups] = useState<ExpenseGroup[]>(() => {
    try {
      const raw = localStorage.getItem(groupStorageKey);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return [
      {
        id: "grp-1",
        name: "Chi tiêu gia đình",
        description: "Theo dõi sinh hoạt chung hàng tháng",
        budget: 15000000,
        createdAt: new Date().toISOString().slice(0, 10),
      },
    ];
  });

  const [members, setMembers] = useState<GroupMember[]>(() => {
    try {
      const raw = localStorage.getItem(memberStorageKey);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return [
      {
        id: "mem-1",
        groupId: "grp-1",
        name: user?.fullName || "Chủ tài khoản",
        email: user?.email || "owner@example.com",
        role: "ADMIN",
        joinedAt: new Date().toISOString().slice(0, 10),
      },
    ];
  });

  useEffect(() => {
    localStorage.setItem(groupStorageKey, JSON.stringify(groups));
  }, [groups, groupStorageKey]);

  useEffect(() => {
    localStorage.setItem(memberStorageKey, JSON.stringify(members));
  }, [members, memberStorageKey]);

  const [newGroup, setNewGroup] = useState({ name: "", description: "", budget: "" });
  const [selectedGroupId, setSelectedGroupId] = useState<string>(groups[0]?.id || "");
  const [newMember, setNewMember] = useState({
    name: "",
    email: "",
    role: "MEMBER" as GroupMember["role"],
  });

  // Export states
  const [exportRange, setExportRange] = useState<"all" | "month" | "year">("all");
  const [exporting, setExporting] = useState(false);

  const extractErr = (err: unknown, fallback: string) =>
    (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
    (err instanceof Error ? err.message : fallback);

  // Mutations
  const updateProfileMutation = useMutation({
    mutationFn: (data: UpdateProfileRequest) => updateProfile(data),
    onSuccess: (res) => {
      const updated = res?.data;
      if (updated) {
        updateUser({
          fullName: updated.fullName,
          phone: updated.phone,
          avatarUrl: updated.avatarUrl || updated.avatar,
          avatar: updated.avatar || updated.avatarUrl,
        });
      }
      toast.success("Cập nhật hồ sơ thành công!");
      queryClient.invalidateQueries({ queryKey: ["user", "profile"] });
      setIsEditingProfile(false);
    },
    onError: (err) => toast.error(extractErr(err, "Lỗi cập nhật hồ sơ")),
  });

  const changePasswordMutation = useMutation({
    mutationFn: (data: ChangePasswordRequest) => changePassword(data),
    onSuccess: () => {
      toast.success("Đổi mật khẩu thành công!");
      setSecurityForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    },
    onError: (err) => toast.error(extractErr(err, "Lỗi đổi mật khẩu")),
  });

  const deleteAccountMutation = useMutation({
    mutationFn: deleteAccount,
    onSuccess: () => {
      toast.success("Tài khoản đã được vô hiệu hóa");
      logout();
      window.location.href = "/login";
    },
    onError: (err) => toast.error(extractErr(err, "Không thể xóa tài khoản")),
  });

  const handleSaveGeneralSettings = async () => {
    localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(settings));
    try {
      await updateProfile({ theme, language: settings.language as "vi" | "en" });
    } catch {
      // local prefs still saved
    }
    toast.success("Đã lưu cài đặt chung!");
  };

  const handleThemeChange = async (newTheme: ThemeMode) => {
    setTheme(newTheme);
    toast.success(`Đã chuyển sang chế độ ${newTheme === "dark" ? "tối" : "sáng"}`);
    try {
      await updateProfile({ theme: newTheme });
    } catch {
      // ignore offline
    }
  };

  const handleLanguageChange = (lang: "vi" | "en") => {
    setSettings((prev: typeof settings) => ({ ...prev, language: lang }));
    i18n.changeLanguage(lang);
    localStorage.setItem("language", lang);
    toast.success(lang === "vi" ? "Đã chuyển sang Tiếng Việt" : "Switched to English");
  };

  const handleSaveProfile = () => {
    if (!profileForm.fullName.trim()) {
      toast.error("Vui lòng nhập họ và tên");
      return;
    }
    updateProfileMutation.mutate({
      fullName: profileForm.fullName.trim(),
      phone: profileForm.phone.trim(),
    });
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Vui lòng chọn file hình ảnh!");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Kích thước file không được vượt quá 5MB!");
      return;
    }

    setIsUploading(true);
    const localPreview = URL.createObjectURL(file);
    setPreviewImage(localPreview);

    try {
      const response = await uploadAvatar(file);
      const savedUrl = response.data?.avatarUrl || response.data?.avatar || "";
      setProfileForm((prev) => ({ ...prev, avatar: savedUrl }));
      if (savedUrl) {
        updateUser({ avatarUrl: savedUrl, avatar: savedUrl });
      }
      toast.success("Cập nhật ảnh đại diện thành công!");
      queryClient.invalidateQueries({ queryKey: ["user", "profile"] });
    } catch (err) {
      toast.error(extractErr(err, "Lỗi upload ảnh đại diện"));
      setPreviewImage(resolveMediaUrl(profileForm.avatar));
    } finally {
      setIsUploading(false);
    }
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!securityForm.currentPassword || !securityForm.newPassword || !securityForm.confirmPassword) {
      toast.error("Vui lòng điền đầy đủ thông tin!");
      return;
    }
    if (securityForm.newPassword !== securityForm.confirmPassword) {
      toast.error("Mật khẩu mới và xác nhận mật khẩu không khớp!");
      return;
    }
    if (securityForm.newPassword.length < 6) {
      toast.error("Mật khẩu phải có ít nhất 6 ký tự!");
      return;
    }
    changePasswordMutation.mutate({
      currentPassword: securityForm.currentPassword,
      newPassword: securityForm.newPassword,
    });
  };

  const handleToggleTwoFactor = async (enable: boolean) => {
    if (enable) {
      try {
        const res = await setupTwoFactor();
        setTwoFaData(res.data);
        setTwoFaCode("");
        setTwoFaModalOpen(true);
      } catch (err) {
        toast.error(extractErr(err, "Không thể khởi tạo 2FA"));
      }
    } else {
      if (!window.confirm("Bạn có chắc muốn tắt xác thực 2 bước?")) return;
      try {
        await disableTwoFactor();
        updateUser({ twoFactorEnabled: false });
        queryClient.invalidateQueries({ queryKey: ["user", "profile"] });
        toast.success("Đã tắt xác thực 2 bước");
      } catch (err) {
        toast.error(extractErr(err, "Lỗi tắt 2FA"));
      }
    }
  };

  const handleConfirmEnable2FA = async () => {
    if (!twoFaData?.secret || twoFaCode.trim().length < 6) {
      toast.error("Vui lòng nhập đủ 6 chữ số xác thực");
      return;
    }
    try {
      await enableTwoFactor(twoFaData.secret, twoFaCode.trim());
      updateUser({ twoFactorEnabled: true });
      queryClient.invalidateQueries({ queryKey: ["user", "profile"] });
      setTwoFaModalOpen(false);
      toast.success("Đã bật xác thực 2 bước thành công!");
    } catch (err) {
      toast.error(extractErr(err, "Mã OTP không đúng"));
    }
  };

  const handleAddGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroup.name.trim()) {
      toast.error("Vui lòng nhập tên nhóm");
      return;
    }
    const grp: ExpenseGroup = {
      id: `grp-${Date.now()}`,
      name: newGroup.name.trim(),
      description: newGroup.description.trim() || "Nhóm quản lý chi tiêu",
      budget: Number(newGroup.budget || 0),
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setGroups((prev) => [...prev, grp]);
    setMembers((prev) => [
      ...prev,
      {
        id: `mem-${Date.now()}`,
        groupId: grp.id,
        name: user?.fullName || "Chủ nhóm",
        email: user?.email || "",
        role: "ADMIN",
        joinedAt: new Date().toISOString().slice(0, 10),
      },
    ]);
    setSelectedGroupId(grp.id);
    setNewGroup({ name: "", description: "", budget: "" });
    toast.success("Đã tạo nhóm mới!");
  };

  const handleDeleteGroup = (id: string) => {
    if (!window.confirm("Xóa nhóm này và toàn bộ danh sách thành viên trong nhóm?")) return;
    const remaining = groups.filter((g) => g.id !== id);
    setGroups(remaining);
    setMembers((prev) => prev.filter((m) => m.groupId !== id));
    if (selectedGroupId === id) setSelectedGroupId(remaining[0]?.id || "");
    toast.success("Đã xóa nhóm");
  };

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGroupId) {
      toast.error("Vui lòng tạo hoặc chọn một nhóm trước");
      return;
    }
    if (!newMember.name.trim() || !newMember.email.trim()) {
      toast.error("Vui lòng nhập đầy đủ tên và email thành viên");
      return;
    }
    const mem: GroupMember = {
      id: `mem-${Date.now()}`,
      groupId: selectedGroupId,
      name: newMember.name.trim(),
      email: newMember.email.trim(),
      role: newMember.role,
      joinedAt: new Date().toISOString().slice(0, 10),
    };
    setMembers((prev) => [...prev, mem]);
    setNewMember({ name: "", email: "", role: "MEMBER" });
    toast.success("Đã thêm thành viên vào nhóm!");
  };

  const handleExportData = async (formatType: "xlsx" | "csv" | "json") => {
    setExporting(true);
    try {
      const now = new Date();
      const params: Record<string, unknown> = { page: 0, size: 10000 };
      if (exportRange === "month") {
        params.startDate = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
        params.endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0)
          .toISOString()
          .slice(0, 10);
      } else if (exportRange === "year") {
        params.startDate = `${now.getFullYear()}-01-01`;
        params.endDate = `${now.getFullYear()}-12-31`;
      }

      const [txRes, catRes, recRes] = await Promise.all([
        api.get("/transactions", { params }),
        api.get("/categories"),
        api.get("/recurring-transactions"),
      ]);

      const txs = txRes.data?.data?.content || [];
      const cats = catRes.data?.data || [];
      const recs = recRes.data?.data || [];

      if (formatType === "json") {
        const backup = {
          exportedAt: new Date().toISOString(),
          user: { email: user?.email, fullName: user?.fullName },
          categories: cats,
          transactions: txs,
          recurringTransactions: recs,
        };
        const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `backup-taichinh-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
      } else if (formatType === "xlsx") {
        const wb = XLSX.utils.book_new();
        const txRows = (txs as Array<{ transactionDate?: string; category?: { name?: string; type?: string }; amount?: number; currency?: string; note?: string; location?: string }>).map((t) => ({
          Ngày: t.transactionDate,
          "Danh mục": t.category?.name || "",
          Loại: t.category?.type === "income" ? "Thu nhập" : "Chi tiêu",
          "Số tiền": t.amount,
          "Tiền tệ": t.currency || "VND",
          "Ghi chú": t.note || "",
          "Địa điểm": t.location || "",
        }));
        const catRows = (cats as Array<{ name?: string; type?: string; systemDefault?: boolean }>).map((c) => ({
          Tên: c.name,
          Loại: c.type === "income" ? "Thu nhập" : "Chi tiêu",
          "Mặc định": c.systemDefault ? "Hệ thống" : "Cá nhân",
        }));
        XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(txRows), "GiaoDich");
        XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(catRows), "DanhMuc");
        XLSX.writeFile(wb, `sao-luu-tai-chinh-${new Date().toISOString().slice(0, 10)}.xlsx`);
      } else {
        const headers = ["Ngày", "Danh mục", "Loại", "Số tiền", "Tiền tệ", "Ghi chú", "Địa điểm"];
        const csv = [
          headers.join(","),
          ...(txs as Array<{ transactionDate?: string; category?: { name?: string; type?: string }; amount?: number; currency?: string; note?: string; location?: string }>).map((t) =>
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
        ].join("\n");
        const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `giao-dich-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
      }

      toast.success(`Đã xuất dữ liệu định dạng ${formatType.toUpperCase()}!`);
    } catch (err) {
      toast.error(extractErr(err, "Lỗi khi xuất dữ liệu"));
    } finally {
      setExporting(false);
    }
  };

  const menuItems = [
    {
      key: "Cài đặt chung",
      label: "Cài đặt chung",
      icon: <FaCog />,
      description: "Giao diện sáng/tối, ngôn ngữ, thông báo",
    },
    {
      key: "Hồ sơ cá nhân",
      label: "Hồ sơ cá nhân",
      icon: <FaUser />,
      description: "Thông tin cá nhân & ảnh đại diện",
    },
    {
      key: "Bảo mật",
      label: "Bảo mật",
      icon: <FaLock />,
      description: "Đổi mật khẩu, 2FA, xóa tài khoản",
    },
    {
      key: "Nhóm",
      label: "Nhóm",
      icon: <FaUsers />,
      description: "Quản lý nhóm chi tiêu",
    },
    {
      key: "Thành viên nhóm",
      label: "Thành viên nhóm",
      icon: <FaUserFriends />,
      description: "Quản lý thành viên & phân quyền",
    },
    {
      key: "Xuất dữ liệu",
      label: "Xuất dữ liệu",
      icon: <FaDownload />,
      description: "Xuất Excel, CSV & sao lưu JSON",
    },
  ];

  const currentAvatarSrc = previewImage || resolveMediaUrl(profileForm.avatar || user?.avatarUrl);
  const currentGroupMembers = members.filter((m) => m.groupId === selectedGroupId);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-1">Cài đặt</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          Quản lý thông tin tài khoản, giao diện sáng/tối, bảo mật và dữ liệu
        </p>
      </div>

      {/* Main Content */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="flex flex-col lg:flex-row">
          {/* Sidebar Tabs */}
          <div className="w-full lg:w-80 bg-slate-50 dark:bg-slate-900/60 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-700 p-4 sm:p-6">
            <h2 className="text-base font-bold text-slate-800 dark:text-slate-200 mb-4">
              Danh mục cài đặt
            </h2>
            <nav className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-2">
              {menuItems.map((item) => (
                <button
                  type="button"
                  key={item.key}
                  onClick={() => setActiveTab(item.key)}
                  className={`w-full text-left p-3.5 rounded-xl transition-all duration-200 flex items-center gap-3 ${
                    activeTab === item.key
                      ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-md border border-slate-200 dark:border-slate-700"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/70 dark:hover:bg-slate-800/50"
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center text-white flex-shrink-0 ${
                      activeTab === item.key ? "bg-[#0EA5E9]" : "bg-slate-400 dark:bg-slate-700"
                    }`}
                  >
                    {item.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm truncate">{item.label}</div>
                    <div className="text-[11px] text-slate-400 truncate hidden lg:block">
                      {item.description}
                    </div>
                  </div>
                </button>
              ))}
            </nav>
          </div>

          {/* Content Panel */}
          <div className="flex-1 min-w-0">
            {/* Content Header */}
            <div className="border-b border-slate-200 dark:border-slate-700 p-6 flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-[#00C4B4]/10 text-[#00C4B4] rounded-lg flex items-center justify-center">
                  {menuItems.find((item) => item.key === activeTab)?.icon}
                </div>
                <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">
                  {activeTab}
                </h2>
              </div>

              {activeTab === "Cài đặt chung" && (
                <button
                  type="button"
                  onClick={handleSaveGeneralSettings}
                  className="px-5 py-2 bg-[#0EA5E9] hover:bg-[#0284C7] text-white rounded-xl font-medium transition-colors flex items-center gap-2"
                >
                  <FaSave size={13} /> Lưu cài đặt
                </button>
              )}
            </div>

            <div className="p-6 space-y-6">
              {/* TAB 1: CÀI ĐẶT CHUNG */}
              {activeTab === "Cài đặt chung" && (
                <div className="space-y-6">
                  {/* Theme */}
                  <div className="bg-slate-50 dark:bg-slate-900/60 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
                    <div className="flex items-center gap-3 mb-5">
                      <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/50 rounded-lg flex items-center justify-center">
                        <FaCog className="text-purple-600 dark:text-purple-400" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                          Chủ đề giao diện (Sáng / Tối)
                        </h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          Áp dụng ngay lập tức cho toàn bộ trang người dùng
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {/* Light */}
                      <button
                        type="button"
                        onClick={() => handleThemeChange("light")}
                        className={`p-5 rounded-2xl border-2 text-left transition-all ${
                          theme === "light"
                            ? "border-[#0EA5E9] bg-sky-50/70 dark:bg-sky-950/30"
                            : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                        }`}
                      >
                        <div className="mb-4 bg-white rounded-lg border border-slate-200 p-3 shadow-sm">
                          <div className="h-2 bg-slate-200 rounded w-3/4 mb-2"></div>
                          <div className="h-2 bg-slate-100 rounded w-1/2"></div>
                        </div>
                        <h4 className="font-bold text-slate-900 dark:text-white">
                          Light Mode (Sáng)
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Giao diện sáng, rõ nét vào ban ngày
                        </p>
                      </button>

                      {/* Dark */}
                      <button
                        type="button"
                        onClick={() => handleThemeChange("dark")}
                        className={`p-5 rounded-2xl border-2 text-left transition-all ${
                          theme === "dark"
                            ? "border-[#0EA5E9] bg-slate-900 text-white"
                            : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                        }`}
                      >
                        <div className="mb-4 bg-slate-800 rounded-lg border border-slate-700 p-3 shadow-sm">
                          <div className="h-2 bg-slate-600 rounded w-3/4 mb-2"></div>
                          <div className="h-2 bg-slate-700 rounded w-1/2"></div>
                        </div>
                        <h4
                          className={`font-bold ${
                            theme === "dark" ? "text-white" : "text-slate-900 dark:text-white"
                          }`}
                        >
                          Dark Mode (Tối)
                        </h4>
                        <p className="text-xs text-slate-400">
                          Giao diện tối, dịu mắt vào ban đêm
                        </p>
                      </button>
                    </div>
                  </div>

                  {/* Language */}
                  <div className="bg-slate-50 dark:bg-slate-900/60 rounded-xl p-6 border border-slate-200 dark:border-slate-700 flex items-center justify-between flex-wrap gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-sky-100 dark:bg-sky-900/50 rounded-lg flex items-center justify-center">
                        <FaGlobe className="text-sky-600 dark:text-sky-400" />
                      </div>
                      <div>
                        <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                          Ngôn ngữ hiển thị
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Chọn ngôn ngữ ưu tiên của bạn
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleLanguageChange("vi")}
                        className={`px-4 py-2 rounded-xl text-sm font-semibold border ${
                          settings.language === "vi"
                            ? "border-[#0EA5E9] bg-[#0EA5E9] text-white"
                            : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                        }`}
                      >
                        Tiếng Việt
                      </button>
                      <button
                        type="button"
                        onClick={() => handleLanguageChange("en")}
                        className={`px-4 py-2 rounded-xl text-sm font-semibold border ${
                          settings.language === "en"
                            ? "border-[#0EA5E9] bg-[#0EA5E9] text-white"
                            : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                        }`}
                      >
                        English
                      </button>
                    </div>
                  </div>

                  {/* Notifications */}
                  <div className="bg-slate-50 dark:bg-slate-900/60 rounded-xl p-6 border border-slate-200 dark:border-slate-700 space-y-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900/50 rounded-lg flex items-center justify-center">
                        <FaBell className="text-orange-600 dark:text-orange-400" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                          Thông báo
                        </h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          Quản lý cách nhận thông báo tài chính
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-slate-900 dark:text-white">
                          Bật thông báo trên trình duyệt
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Nhận cảnh báo vượt hạn mức và lịch định kỳ
                        </p>
                      </div>
                      <Toggle
                        checked={settings.desktopNotification}
                        onChange={(checked) =>
                          setSettings((p: typeof settings) => ({
                            ...p,
                            desktopNotification: checked,
                          }))
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-slate-900 dark:text-white">
                          Email tổng kết hàng tuần
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Nhận báo cáo thu chi định kỳ qua email
                        </p>
                      </div>
                      <Toggle
                        checked={settings.communicationEmails}
                        onChange={(checked) =>
                          setSettings((p: typeof settings) => ({
                            ...p,
                            communicationEmails: checked,
                          }))
                        }
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: HỒ SƠ CÁ NHÂN */}
              {activeTab === "Hồ sơ cá nhân" && (
                <div className="space-y-6">
                  <div className="bg-slate-50 dark:bg-slate-900/60 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
                    <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/50 rounded-lg flex items-center justify-center">
                          <FaUser className="text-blue-600 dark:text-blue-400" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                            Thông tin cá nhân & Ảnh đại diện
                          </h3>
                          <p className="text-sm text-slate-500 dark:text-slate-400">
                            Cập nhật tên hiển thị, số điện thoại và ảnh đại diện của bạn
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsEditingProfile((prev) => !prev)}
                        className="flex items-center gap-2 px-4 py-2 text-[#0EA5E9] hover:bg-[#0EA5E9]/10 rounded-xl font-semibold transition-colors"
                      >
                        <FaEdit className="text-xs" />
                        {isEditingProfile ? "Đóng chỉnh sửa" : "Chỉnh sửa thông tin"}
                      </button>
                    </div>

                    <div className="flex flex-col sm:flex-row items-start gap-6">
                      {/* Avatar luôn cho phép đổi ảnh trực tiếp */}
                      <div className="flex flex-col items-center gap-2">
                        <div className="relative">
                          <div className="w-24 h-24 rounded-full overflow-hidden bg-slate-200 dark:bg-slate-700 border-4 border-white dark:border-slate-600 shadow-lg">
                            {currentAvatarSrc ? (
                              <img
                                src={currentAvatarSrc}
                                alt="Avatar"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-3xl font-bold text-[#0EA5E9]">
                                {profileForm.fullName?.charAt(0)?.toUpperCase() || "U"}
                              </div>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isUploading}
                            title="Đổi ảnh đại diện"
                            className="absolute -bottom-1 -right-1 w-8 h-8 bg-[#0EA5E9] hover:bg-[#0284C7] disabled:bg-slate-400 text-white rounded-full flex items-center justify-center shadow-lg transition-colors"
                          >
                            {isUploading ? (
                              <span className="loading loading-spinner loading-xs" />
                            ) : (
                              <FaCamera className="text-xs" />
                            )}
                          </button>
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleFileUpload}
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={isUploading}
                          className="text-xs font-semibold text-[#0EA5E9] hover:underline"
                        >
                          {isUploading ? "Đang tải lên..." : "Đổi ảnh đại diện"}
                        </button>
                      </div>

                      <div className="flex-1 w-full space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                              Họ và tên
                            </label>
                            {isEditingProfile ? (
                              <input
                                type="text"
                                value={profileForm.fullName}
                                onChange={(e) =>
                                  setProfileForm((p) => ({ ...p, fullName: e.target.value }))
                                }
                                className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl focus:outline-none focus:border-[#00C4B4]"
                                placeholder="Nhập họ và tên"
                              />
                            ) : (
                              <p className="text-slate-900 dark:text-white font-medium py-2">
                                {profileForm.fullName || "Chưa cập nhật"}
                              </p>
                            )}
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                              Email (định danh đăng nhập)
                            </label>
                            <p className="text-slate-600 dark:text-slate-300 py-2">
                              {profileForm.email || user?.email}
                            </p>
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                              Số điện thoại
                            </label>
                            {isEditingProfile ? (
                              <input
                                type="tel"
                                value={profileForm.phone}
                                onChange={(e) =>
                                  setProfileForm((p) => ({ ...p, phone: e.target.value }))
                                }
                                className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl focus:outline-none focus:border-[#00C4B4]"
                                placeholder="Nhập số điện thoại"
                              />
                            ) : (
                              <p className="text-slate-900 dark:text-white font-medium py-2">
                                {profileForm.phone || "Chưa cập nhật"}
                              </p>
                            )}
                          </div>
                        </div>

                        {isEditingProfile && (
                          <div className="flex items-center gap-3 pt-2">
                            <button
                              type="button"
                              onClick={handleSaveProfile}
                              disabled={updateProfileMutation.isPending}
                              className="px-5 py-2 bg-[#0EA5E9] hover:bg-[#0284C7] text-white rounded-xl font-medium flex items-center gap-2 disabled:opacity-50"
                            >
                              <FaSave className="text-xs" />
                              {updateProfileMutation.isPending ? "Đang lưu..." : "Lưu thay đổi"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setIsEditingProfile(false)}
                              className="px-4 py-2 bg-slate-500 hover:bg-slate-600 text-white rounded-xl font-medium flex items-center gap-2"
                            >
                              <FaTimes className="text-xs" /> Hủy
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Account Stats */}
                  <div className="bg-slate-50 dark:bg-slate-900/60 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
                      Thống kê tài khoản
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="text-center p-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                        <div className="text-2xl font-black text-blue-600">
                          {accountStatsLoading ? "..." : accountStats?.totalTransactions || 0}
                        </div>
                        <div className="text-xs text-slate-500 mt-1">Giao dịch</div>
                      </div>
                      <div className="text-center p-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                        <div className="text-2xl font-black text-green-600">
                          {accountStatsLoading ? "..." : accountStats?.totalCategories || 0}
                        </div>
                        <div className="text-xs text-slate-500 mt-1">Danh mục</div>
                      </div>
                      <div className="text-center p-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                        <div className="text-2xl font-black text-purple-600">
                          {accountStatsLoading ? "..." : `${accountStats?.daysMember || 0} ngày`}
                        </div>
                        <div className="text-xs text-slate-500 mt-1">Thời gian sử dụng</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: BẢO MẬT */}
              {activeTab === "Bảo mật" && (
                <div className="space-y-6">
                  {/* Đổi mật khẩu */}
                  <form
                    onSubmit={handleChangePassword}
                    className="bg-slate-50 dark:bg-slate-900/60 rounded-xl p-6 border border-slate-200 dark:border-slate-700 space-y-4"
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/50 rounded-lg flex items-center justify-center">
                        <FaLock className="text-blue-600 dark:text-blue-400" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                          Đổi mật khẩu
                        </h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          Cập nhật mật khẩu mới (tối thiểu 6 ký tự)
                        </p>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                        Mật khẩu hiện tại
                      </label>
                      <div className="relative">
                        <input
                          type={showPasswords.current ? "text" : "password"}
                          value={securityForm.currentPassword}
                          onChange={(e) =>
                            setSecurityForm((p) => ({ ...p, currentPassword: e.target.value }))
                          }
                          placeholder="Nhập mật khẩu hiện tại"
                          className="w-full px-4 py-3 pr-10 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl focus:outline-none focus:border-[#00C4B4]"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setShowPasswords((p) => ({ ...p, current: !p.current }))
                          }
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                        >
                          {showPasswords.current ? <FaEyeSlash /> : <FaEye />}
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                          Mật khẩu mới
                        </label>
                        <div className="relative">
                          <input
                            type={showPasswords.next ? "text" : "password"}
                            value={securityForm.newPassword}
                            onChange={(e) =>
                              setSecurityForm((p) => ({ ...p, newPassword: e.target.value }))
                            }
                            placeholder="Nhập mật khẩu mới"
                            className="w-full px-4 py-3 pr-10 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl focus:outline-none focus:border-[#00C4B4]"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPasswords((p) => ({ ...p, next: !p.next }))}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                          >
                            {showPasswords.next ? <FaEyeSlash /> : <FaEye />}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                          Xác nhận mật khẩu mới
                        </label>
                        <div className="relative">
                          <input
                            type={showPasswords.confirm ? "text" : "password"}
                            value={securityForm.confirmPassword}
                            onChange={(e) =>
                              setSecurityForm((p) => ({
                                ...p,
                                confirmPassword: e.target.value,
                              }))
                            }
                            placeholder="Nhập lại mật khẩu mới"
                            className="w-full px-4 py-3 pr-10 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl focus:outline-none focus:border-[#00C4B4]"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setShowPasswords((p) => ({ ...p, confirm: !p.confirm }))
                            }
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                          >
                            {showPasswords.confirm ? <FaEyeSlash /> : <FaEye />}
                          </button>
                        </div>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={changePasswordMutation.isPending}
                      className="px-6 py-2.5 bg-[#0EA5E9] hover:bg-[#0284C7] disabled:opacity-50 text-white rounded-xl font-medium transition-colors"
                    >
                      {changePasswordMutation.isPending ? "Đang cập nhật..." : "Cập nhật mật khẩu"}
                    </button>
                  </form>

                  {/* 2FA */}
                  <div className="bg-slate-50 dark:bg-slate-900/60 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
                    <div className="flex items-center justify-between flex-wrap gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-green-100 dark:bg-green-900/50 rounded-lg flex items-center justify-center">
                          <FaShieldAlt className="text-green-600 dark:text-green-400" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                            Xác thực 2 bước (Google Authenticator)
                          </h3>
                          <p className="text-sm text-slate-500 dark:text-slate-400">
                            Trạng thái:{" "}
                            <span
                              className={
                                user?.twoFactorEnabled
                                  ? "text-emerald-600 font-bold"
                                  : "text-slate-500 font-semibold"
                              }
                            >
                              {user?.twoFactorEnabled ? "Đang bật" : "Chưa bật"}
                            </span>
                          </p>
                        </div>
                      </div>
                      <Toggle
                        checked={Boolean(user?.twoFactorEnabled)}
                        onChange={handleToggleTwoFactor}
                      />
                    </div>
                  </div>

                  {/* Xóa tài khoản */}
                  <div className="bg-red-50 dark:bg-red-950/30 rounded-xl p-6 border border-red-200 dark:border-red-900">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 bg-red-100 dark:bg-red-900/50 rounded-lg flex items-center justify-center">
                        <FaExclamationTriangle className="text-red-600" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-red-900 dark:text-red-300">
                          Vô hiệu hóa / Xóa tài khoản
                        </h3>
                        <p className="text-sm text-red-600 dark:text-red-400">
                          Tài khoản sẽ bị vô hiệu hóa và đăng xuất khỏi hệ thống
                        </p>
                      </div>
                    </div>

                    {!showDeleteConfirm ? (
                      <button
                        type="button"
                        onClick={() => setShowDeleteConfirm(true)}
                        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-medium"
                      >
                        Xóa tài khoản
                      </button>
                    ) : (
                      <div className="space-y-3 bg-white dark:bg-slate-800 p-4 rounded-xl border border-red-200 dark:border-red-800">
                        <label className="block text-sm font-medium">
                          Nhập chính xác <strong>XÓA TÀI KHOẢN</strong> để xác nhận:
                        </label>
                        <input
                          type="text"
                          value={deleteConfirmText}
                          onChange={(e) => setDeleteConfirmText(e.target.value)}
                          placeholder="XÓA TÀI KHOẢN"
                          className="w-full px-3 py-2 border-2 border-red-300 dark:border-red-700 bg-white dark:bg-slate-900 rounded-xl"
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            disabled={
                              deleteConfirmText !== "XÓA TÀI KHOẢN" ||
                              deleteAccountMutation.isPending
                            }
                            onClick={() => deleteAccountMutation.mutate()}
                            className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-slate-400 text-white rounded-xl font-medium flex items-center gap-2"
                          >
                            <FaTrash className="text-xs" /> Xác nhận xóa
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setShowDeleteConfirm(false);
                              setDeleteConfirmText("");
                            }}
                            className="px-4 py-2 bg-slate-500 text-white rounded-xl font-medium"
                          >
                            Hủy
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 4: NHÓM CHI TIÊU */}
              {activeTab === "Nhóm" && (
                <div className="space-y-6">
                  <form
                    onSubmit={handleAddGroup}
                    className="bg-slate-50 dark:bg-slate-900/60 rounded-xl p-5 border border-slate-200 dark:border-slate-700 space-y-4"
                  >
                    <h3 className="font-bold text-slate-800 dark:text-white">
                      Tạo nhóm chi tiêu mới
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <input
                        type="text"
                        placeholder="Tên nhóm (VD: Gia đình, Du lịch...)"
                        value={newGroup.name}
                        onChange={(e) => setNewGroup((p) => ({ ...p, name: e.target.value }))}
                        className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Mô tả ngắn"
                        value={newGroup.description}
                        onChange={(e) =>
                          setNewGroup((p) => ({ ...p, description: e.target.value }))
                        }
                        className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                      />
                      <input
                        type="number"
                        placeholder="Ngân sách tháng (VNĐ)"
                        value={newGroup.budget}
                        onChange={(e) => setNewGroup((p) => ({ ...p, budget: e.target.value }))}
                        className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                      />
                    </div>
                    <button
                      type="submit"
                      className="btn btn-sm bg-[#0EA5E9] hover:bg-[#0284C7] border-none text-white gap-2"
                    >
                      <FaPlus /> Tạo nhóm
                    </button>
                  </form>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {groups.map((grp) => {
                      const count = members.filter((m) => m.groupId === grp.id).length;
                      return (
                        <div
                          key={grp.id}
                          className={`p-5 rounded-xl border-2 transition-all bg-white dark:bg-slate-900 ${
                            selectedGroupId === grp.id
                              ? "border-[#00C4B4]"
                              : "border-slate-200 dark:border-slate-700"
                          }`}
                        >
                          <div className="flex justify-between items-start gap-2">
                            <div>
                              <h4 className="font-bold text-lg text-slate-800 dark:text-white">
                                {grp.name}
                              </h4>
                              <p className="text-xs text-slate-500 mt-0.5">{grp.description}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleDeleteGroup(grp.id)}
                              className="btn btn-ghost btn-xs text-red-500"
                              title="Xóa nhóm"
                            >
                              <FaTrash />
                            </button>
                          </div>
                          <div className="mt-4 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                            <span>
                              Ngân sách:{" "}
                              <strong className="text-[#00C4B4]">
                                {grp.budget.toLocaleString("vi-VN")} đ
                              </strong>
                            </span>
                            <span>{count} thành viên</span>
                          </div>
                          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
                            <span className="text-[11px] text-slate-400">Tạo: {grp.createdAt}</span>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedGroupId(grp.id);
                                setActiveTab("Thành viên nhóm");
                              }}
                              className="text-xs font-semibold text-[#0EA5E9] hover:underline"
                            >
                              Quản lý thành viên →
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 5: THÀNH VIÊN NHÓM */}
              {activeTab === "Thành viên nhóm" && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                        Chọn nhóm:
                      </label>
                      <select
                        value={selectedGroupId}
                        onChange={(e) => setSelectedGroupId(e.target.value)}
                        className="select select-sm bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700"
                      >
                        {groups.map((g) => (
                          <option key={g.id} value={g.id}>
                            {g.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <form
                    onSubmit={handleAddMember}
                    className="bg-slate-50 dark:bg-slate-900/60 rounded-xl p-5 border border-slate-200 dark:border-slate-700 space-y-4"
                  >
                    <h3 className="font-bold text-slate-800 dark:text-white">
                      Mời thành viên mới
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <input
                        type="text"
                        placeholder="Họ và tên"
                        value={newMember.name}
                        onChange={(e) => setNewMember((p) => ({ ...p, name: e.target.value }))}
                        className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                      />
                      <input
                        type="email"
                        placeholder="Email thành viên"
                        value={newMember.email}
                        onChange={(e) => setNewMember((p) => ({ ...p, email: e.target.value }))}
                        className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                      />
                      <select
                        value={newMember.role}
                        onChange={(e) =>
                          setNewMember((p) => ({
                            ...p,
                            role: e.target.value as GroupMember["role"],
                          }))
                        }
                        className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                      >
                        <option value="MEMBER">Thành viên (Thêm/Sửa)</option>
                        <option value="ADMIN">Quản trị nhóm</option>
                        <option value="VIEWER">Chỉ xem</option>
                      </select>
                    </div>
                    <button
                      type="submit"
                      className="btn btn-sm bg-[#0EA5E9] hover:bg-[#0284C7] border-none text-white gap-2"
                    >
                      <FaPlus /> Thêm thành viên
                    </button>
                  </form>

                  <div className="overflow-x-auto bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700">
                    <table className="table w-full">
                      <thead>
                        <tr>
                          <th>Thành viên</th>
                          <th>Email</th>
                          <th>Vai trò</th>
                          <th>Ngày tham gia</th>
                          <th></th>
                        </tr>
                      </thead>
                      <tbody>
                        {currentGroupMembers.map((mem) => (
                          <tr key={mem.id}>
                            <td className="font-semibold">{mem.name}</td>
                            <td className="text-sm text-slate-500">{mem.email}</td>
                            <td>
                              <select
                                value={mem.role}
                                onChange={(e) => {
                                  const nextRole = e.target.value as GroupMember["role"];
                                  setMembers((prev) =>
                                    prev.map((m) =>
                                      m.id === mem.id ? { ...m, role: nextRole } : m
                                    )
                                  );
                                  toast.success("Đã cập nhật vai trò");
                                }}
                                className="select select-xs bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                              >
                                <option value="ADMIN">Quản trị nhóm</option>
                                <option value="MEMBER">Thành viên</option>
                                <option value="VIEWER">Chỉ xem</option>
                              </select>
                            </td>
                            <td className="text-xs text-slate-400">{mem.joinedAt}</td>
                            <td>
                              <button
                                type="button"
                                onClick={() => {
                                  setMembers((prev) => prev.filter((m) => m.id !== mem.id));
                                  toast.success("Đã xóa thành viên khỏi nhóm");
                                }}
                                className="btn btn-ghost btn-xs text-red-500"
                              >
                                <FaTrash />
                              </button>
                            </td>
                          </tr>
                        ))}
                        {currentGroupMembers.length === 0 && (
                          <tr>
                            <td colSpan={5} className="text-center py-8 text-slate-400">
                              Chưa có thành viên nào trong nhóm này
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 6: XUẤT DỮ LIỆU */}
              {activeTab === "Xuất dữ liệu" && (
                <div className="space-y-6">
                  <div className="bg-slate-50 dark:bg-slate-900/60 rounded-xl p-6 border border-slate-200 dark:border-slate-700 space-y-5">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                        Sao lưu & Xuất dữ liệu tài chính
                      </h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        Tải xuống toàn bộ giao dịch, danh mục và cấu hình định kỳ của bạn
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium text-slate-600 dark:text-slate-300 mr-2">
                        Phạm vi dữ liệu:
                      </span>
                      {(
                        [
                          { id: "all", label: "Tất cả thời gian" },
                          { id: "month", label: "Tháng hiện tại" },
                          { id: "year", label: "Năm hiện tại" },
                        ] as const
                      ).map((r) => (
                        <button
                          type="button"
                          key={r.id}
                          onClick={() => setExportRange(r.id)}
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                            exportRange === r.id
                              ? "border-[#0EA5E9] bg-[#0EA5E9] text-white"
                              : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                          }`}
                        >
                          {r.label}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <button
                        type="button"
                        disabled={exporting}
                        onClick={() => handleExportData("xlsx")}
                        className="p-5 rounded-2xl bg-white dark:bg-slate-800 border-2 border-emerald-200 dark:border-emerald-800 hover:border-emerald-500 text-left transition-all group"
                      >
                        <FaFileExcel className="text-3xl text-emerald-600 mb-3 group-hover:scale-110 transition-transform" />
                        <h4 className="font-bold text-slate-800 dark:text-white">
                          Xuất Excel (.xlsx)
                        </h4>
                        <p className="text-xs text-slate-500 mt-1">
                          Gồm sheet Giao dịch và sheet Danh mục
                        </p>
                      </button>

                      <button
                        type="button"
                        disabled={exporting}
                        onClick={() => handleExportData("csv")}
                        className="p-5 rounded-2xl bg-white dark:bg-slate-800 border-2 border-blue-200 dark:border-blue-800 hover:border-blue-500 text-left transition-all group"
                      >
                        <FaFileCsv className="text-3xl text-blue-600 mb-3 group-hover:scale-110 transition-transform" />
                        <h4 className="font-bold text-slate-800 dark:text-white">Xuất CSV (.csv)</h4>
                        <p className="text-xs text-slate-500 mt-1">
                          Tương thích Google Sheets & Excel
                        </p>
                      </button>

                      <button
                        type="button"
                        disabled={exporting}
                        onClick={() => handleExportData("json")}
                        className="p-5 rounded-2xl bg-white dark:bg-slate-800 border-2 border-purple-200 dark:border-purple-800 hover:border-purple-500 text-left transition-all group"
                      >
                        <FaFileCode className="text-3xl text-purple-600 mb-3 group-hover:scale-110 transition-transform" />
                        <h4 className="font-bold text-slate-800 dark:text-white">
                          Sao lưu JSON (.json)
                        </h4>
                        <p className="text-xs text-slate-500 mt-1">
                          Toàn bộ dữ liệu giao dịch, danh mục & định kỳ
                        </p>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal 2FA QR Code */}
      {twoFaModalOpen && twoFaData && (
        <div className="modal modal-open z-50">
          <div className="modal-box max-w-md bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100">
            <h3 className="font-bold text-lg mb-2">Kích hoạt xác thực 2 bước (2FA)</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
              Quét mã QR bằng Google Authenticator hoặc Authy, sau đó nhập mã 6 số để xác nhận.
            </p>
            <div className="flex justify-center mb-4">
              <img
                src={twoFaData.qrCode}
                alt="2FA QR Code"
                className="w-48 h-48 rounded-xl border border-slate-200 bg-white p-2"
              />
            </div>
            <p className="text-xs text-center text-slate-500 mb-4">
              Mã bí mật: <code className="font-bold select-all">{twoFaData.secret}</code>
            </p>
            <input
              type="text"
              maxLength={6}
              placeholder="Nhập mã 6 chữ số (VD: 123456)"
              value={twoFaCode}
              onChange={(e) => setTwoFaCode(e.target.value)}
              className="w-full px-4 py-3 text-center text-lg font-bold tracking-widest rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:border-[#00C4B4] focus:outline-none"
            />
            <div className="modal-action">
              <button
                type="button"
                onClick={() => setTwoFaModalOpen(false)}
                className="btn"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleConfirmEnable2FA}
                className="btn bg-[#0EA5E9] hover:bg-[#0284C7] border-none text-white"
              >
                Xác nhận bật 2FA
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SettingsPage;
