import { Link, useLocation } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import QuickActions from "../dashboard/QuickActions";
import { uploadAvatar } from "../../api/user";
import { getUnreadNotificationsCount } from "../../api/notifications";
import { resolveMediaUrl } from "../../utils/media";
import {
  FaThLarge,
  FaExchangeAlt,
  FaFolderOpen,
  FaChartPie,
  FaFileAlt,
  FaCog,
  FaSignOutAlt,
  FaCamera,
  FaChevronRight,
  FaBars,
  FaTimes,
  FaRedo,
  FaBell,
} from "react-icons/fa";
import { motion } from "framer-motion";

interface SidebarProps {
  isExpanded: boolean;
  onToggleExpand: () => void;
  onOpenAddModal: () => void;
}

const Sidebar = ({ isExpanded, onToggleExpand, onOpenAddModal }: SidebarProps) => {
  const location = useLocation();
  const { user, logout, updateUser } = useAuthStore();
  const queryClient = useQueryClient();
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const { data: unreadCount = 0 } = useQuery({
    queryKey: ["notifications", "unread-count"],
    queryFn: getUnreadNotificationsCount,
    refetchInterval: 15000,
    staleTime: 5000,
  });

  const menuItems = [
    { path: "/dashboard", label: "Dashboard", icon: <FaThLarge /> },
    { path: "/transactions", label: "Giao dịch", icon: <FaExchangeAlt /> },
    { path: "/recurring-transactions", label: "Định kỳ", icon: <FaRedo /> },
    { path: "/categories", label: "Danh mục", icon: <FaFolderOpen /> },
    { path: "/statistics", label: "Thống kê", icon: <FaChartPie /> },
    { path: "/reports", label: "Báo cáo", icon: <FaFileAlt /> },
    { path: "/notifications", label: "Thông báo", icon: <FaBell />, badge: unreadCount },
    { path: "/settings", label: "Cài đặt", icon: <FaCog /> },
  ];

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Vui lòng chọn file hình ảnh!");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Kích thước ảnh tối đa 5MB!");
      return;
    }

    const localUrl = URL.createObjectURL(file);
    setPreviewImage(localUrl);
    setUploadingAvatar(true);

    try {
      const response = await uploadAvatar(file);
      const savedUrl = response.data?.avatarUrl || response.data?.avatar || "";
      if (savedUrl) {
        updateUser({ avatarUrl: savedUrl, avatar: savedUrl });
      }
      queryClient.invalidateQueries({ queryKey: ["user", "profile"] });
      toast.success("Cập nhật ảnh đại diện thành công!");
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Lỗi tải ảnh đại diện";
      toast.error(msg);
      setPreviewImage(null);
    } finally {
      setUploadingAvatar(false);
    }
  };

  const avatarSrc = previewImage || resolveMediaUrl(user?.avatarUrl || user?.avatar);

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block fixed left-0 top-0 h-full bg-gradient-to-b from-slate-50 to-white dark:from-slate-900 dark:to-slate-950 shadow-xl z-40 border-r border-slate-200 dark:border-slate-800 transition-all duration-300 ${
          isExpanded ? "w-72" : "w-20"
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header với Logo và Toggle */}
          <div className="p-6 border-b border-slate-200 dark:border-slate-800 relative">
            {isExpanded ? (
              <div className="flex items-center gap-3">
                
                
              </div>
            ) : (
              <div className="flex justify-center">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0EA5E9] to-[#0284C7] flex items-center justify-center shadow-lg">
                  <FaThLarge className="text-white text-lg" />
                </div>
              </div>
            )}

            {/* Toggle Button */}
            <button
              type="button"
              onClick={onToggleExpand}
              className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-gradient-to-br from-[#0EA5E9] to-[#0284C7] text-white flex items-center justify-center shadow-lg hover:scale-110 transition-transform duration-300 z-50"
              title={isExpanded ? "Thu gọn thanh bên" : "Mở rộng thanh bên"}
            >
              {isExpanded ? (
                <FaTimes className="text-xs" />
              ) : (
                <FaBars className="text-xs" />
              )}
            </button>
          </div>

          {/* Avatar Section */}
          {isExpanded ? (
            <div className="p-6 border-b border-slate-200 dark:border-slate-800">
              <div className="flex flex-col items-center group/avatar">
                <div className="relative mb-4">
                  <Link to="/settings?tab=Hồ sơ cá nhân">
                    <div className="w-24 h-24 rounded-2xl overflow-hidden bg-gradient-to-br from-[#0EA5E9]/20 to-[#0284C7]/20 border-4 border-white dark:border-slate-700 shadow-xl group-hover/avatar:scale-105 transition-transform duration-300">
                      {avatarSrc ? (
                        <img
                          src={avatarSrc}
                          alt="Avatar"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center font-black text-4xl text-[#0EA5E9]">
                          {user?.fullName?.charAt(0)?.toUpperCase() || "U"}
                        </div>
                      )}
                    </div>
                  </Link>
                  {/* Camera hover */}
                  <label
                    title="Đổi ảnh đại diện"
                    className={`absolute bottom-0 right-0 bg-gradient-to-br from-[#0EA5E9] to-[#0284C7] p-2 rounded-xl shadow-lg transition-opacity cursor-pointer ${
                      uploadingAvatar ? "opacity-100" : "opacity-0 group-hover/avatar:opacity-100"
                    }`}
                  >
                    {uploadingAvatar ? (
                      <span className="loading loading-spinner loading-xs text-white" />
                    ) : (
                      <FaCamera className="text-white text-sm" />
                    )}
                    <input
                      type="file"
                      className="hidden"
                      accept="image/*"
                      disabled={uploadingAvatar}
                      onChange={handleFileChange}
                    />
                  </label>
                  {/* Online dot */}
                  <div className="absolute top-0 right-0">
                    <span className="relative flex h-4 w-4">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-4 w-4 bg-green-500 border-2 border-white dark:border-slate-800"></span>
                    </span>
                  </div>
                </div>
                <Link to="/settings?tab=Hồ sơ cá nhân" className="text-center">
                  <p className="font-bold text-slate-800 dark:text-slate-100 text-lg mb-1 group-hover/avatar:text-[#0EA5E9] transition-colors">
                    {user?.fullName || "User"}
                  </p>
                  <div className="flex items-center justify-center gap-2">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                    </span>
                    <p className="text-xs text-green-600 dark:text-green-400 font-semibold uppercase tracking-wider">
                      Trực tuyến
                    </p>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{user?.email}</p>
                </Link>
              </div>
            </div>
          ) : (
            <div className="p-4 border-b border-slate-200 dark:border-slate-800">
              <Link
                to="/settings?tab=Hồ sơ cá nhân"
                className="flex flex-col items-center group/avatar"
              >
                <div className="relative">
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-gradient-to-br from-[#0EA5E9]/20 to-[#0284C7]/20 border-2 border-white dark:border-slate-700 shadow-lg group-hover/avatar:scale-105 transition-transform duration-300">
                    {avatarSrc ? (
                      <img
                        src={avatarSrc}
                        alt="Avatar"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center font-bold text-xl text-[#0EA5E9]">
                        {user?.fullName?.charAt(0)?.toUpperCase() || "U"}
                      </div>
                    )}
                  </div>
                  <div className="absolute top-0 right-0">
                    <span className="relative flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500 border-2 border-white dark:border-slate-800"></span>
                    </span>
                  </div>
                </div>
              </Link>
            </div>
          )}

          {/* Navigation Menu */}
          <nav className="flex-1 p-4 overflow-y-auto">
            <div className="space-y-2">
              {menuItems.map((item, index) => {
                const isActive = location.pathname === item.path;
                return (
                  <motion.div
                    key={item.path}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Link
                      to={item.path}
                      className={`
                        group flex items-center ${
                          isExpanded ? "justify-between" : "justify-center"
                        } p-3.5 rounded-xl transition-all duration-300 relative overflow-hidden
                        ${
                          isActive
                            ? "bg-[#0EA5E9] text-white shadow-lg shadow-[#0EA5E9]/30"
                            : "hover:bg-[#0EA5E9]/10 text-slate-700 dark:text-slate-300 hover:text-[#0EA5E9] dark:hover:text-[#38BDF8]"
                        }
                      `}
                      title={!isExpanded ? item.label : ""}
                    >
                      {!isActive && (
                        <div className="absolute inset-0 bg-[#0EA5E9]/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      )}
                      <div
                        className={`flex items-center ${
                          isExpanded ? "gap-3" : "justify-center"
                        } relative z-10`}
                      >
                        <span
                          className={`relative text-xl transition-transform duration-300 ${
                            isActive
                              ? "scale-110"
                              : "group-hover:scale-110 group-hover:rotate-12"
                          }`}
                        >
                          {item.icon}
                          {!isExpanded && item.badge && item.badge > 0 ? (
                            <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center shadow">
                              {item.badge > 99 ? "99+" : item.badge}
                            </span>
                          ) : null}
                        </span>
                        {isExpanded && (
                          <span className="font-medium flex items-center gap-2">
                            {item.label}
                            {item.badge && item.badge > 0 ? (
                              <span
                                className={`min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold flex items-center justify-center ${
                                  isActive
                                    ? "bg-white text-red-600"
                                    : "bg-red-500 text-white"
                                }`}
                              >
                                {item.badge > 99 ? "99+" : item.badge}
                              </span>
                            ) : null}
                          </span>
                        )}
                      </div>
                      {isExpanded && (
                        <FaChevronRight
                          className={`text-sm transition-all duration-300 ${
                            isActive
                              ? "opacity-100 translate-x-0"
                              : "opacity-0 -translate-x-2 group-hover:opacity-50 group-hover:translate-x-0"
                          }`}
                        />
                      )}
                      {isActive && (
                        <motion.div
                          layoutId="activeTab"
                          className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-white rounded-r-full"
                          transition={{
                            type: "spring",
                            bounce: 0.2,
                            duration: 0.6,
                          }}
                        />
                      )}
                      {!isExpanded && (
                        <div className="absolute left-full ml-2 px-3 py-2 bg-slate-800 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap z-50">
                          {item.label}
                        </div>
                      )}
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </nav>

          {/* Logout */}
          <div className="p-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={logout}
              className={`w-full flex items-center ${
                isExpanded ? "justify-center gap-2" : "justify-center"
              } p-3 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/50 transition-all duration-300 font-medium group relative`}
              title={!isExpanded ? "Đăng xuất" : ""}
            >
              <FaSignOutAlt className="text-lg group-hover:rotate-12 transition-transform duration-300" />
              {isExpanded && <span>Đăng xuất</span>}
              {!isExpanded && (
                <div className="absolute left-full ml-2 px-3 py-2 bg-slate-800 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap z-50">
                  Đăng xuất
                </div>
              )}
            </button>
          </div>
        </div>
      </aside>

      {/* QuickActions Floating Action Button đồng bộ trên TẤT CẢ trang User */}
      <QuickActions onOpenAddModal={onOpenAddModal} />

      {/* Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 shadow-2xl z-40">
        <div className="flex items-center overflow-x-auto no-scrollbar">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex-1 min-w-[54px] flex flex-col items-center justify-center py-2.5 transition-all duration-300 relative ${
                  isActive ? "text-[#0EA5E9]" : "text-slate-500 dark:text-slate-400 active:scale-95"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="mobileActiveTab"
                    className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-1 bg-[#0EA5E9] rounded-b-full"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
                <span
                  className={`relative text-lg mb-0.5 transition-transform duration-300 ${
                    isActive ? "scale-110" : ""
                  }`}
                >
                  {item.icon}
                  {item.badge && item.badge > 0 ? (
                    <span className="absolute -top-1.5 -right-2 min-w-[15px] h-[15px] px-1 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center">
                      {item.badge > 9 ? "9+" : item.badge}
                    </span>
                  ) : null}
                </span>
                <span
                  className={`text-[9px] font-medium truncate max-w-full px-0.5 ${
                    isActive ? "font-bold" : ""
                  }`}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
};

export default Sidebar;
