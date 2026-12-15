import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import toast from "react-hot-toast";
import {
  FaBell,
  FaCheckDouble,
  FaCheck,
  FaTrash,
  FaPaperPlane,
  FaCommentDots,
  FaInfoCircle,
  FaExclamationTriangle,
  FaTimesCircle,
  FaCheckCircle,
  FaInbox,
  FaReply,
  FaClock,
} from "react-icons/fa";
import {
  getUserNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteUserNotification,
  submitUserFeedback,
  getUserFeedbacks,
  type NotificationItem,
  type FeedbackItem,
} from "../../api/notifications";

const FEEDBACK_CATEGORIES = [
  "Hỗ trợ kỹ thuật",
  "Góp ý tính năng mới",
  "Báo lỗi giao dịch / đồng bộ",
  "Tài khoản & Bảo mật",
  "Khác",
];

const NotificationsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get("tab") === "feedback" ? "feedback" : "notifications";
  const [activeTab, setActiveTab] = useState<"notifications" | "feedback">(initialTab);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [page, setPage] = useState(0);

  const [fbCategory, setFbCategory] = useState(FEEDBACK_CATEGORIES[0]);
  const [fbSubject, setFbSubject] = useState("");
  const [fbMessage, setFbMessage] = useState("");

  const queryClient = useQueryClient();

  const { data: notifData, isLoading: notifLoading } = useQuery({
    queryKey: ["notifications", "list", unreadOnly, page],
    queryFn: () => getUserNotifications({ unreadOnly, page, size: 20 }),
  });

  const { data: feedbackData, isLoading: feedbackLoading } = useQuery({
    queryKey: ["notifications", "my-feedbacks"],
    queryFn: () => getUserFeedbacks({ page: 0, size: 50 }),
    enabled: activeTab === "feedback",
  });

  const invalidateNotifications = () => {
    queryClient.invalidateQueries({ queryKey: ["notifications"] });
  };

  const markReadMutation = useMutation({
    mutationFn: markNotificationAsRead,
    onSuccess: () => {
      invalidateNotifications();
    },
    onError: () => toast.error("Không thể cập nhật trạng thái thông báo"),
  });

  const markAllReadMutation = useMutation({
    mutationFn: markAllNotificationsAsRead,
    onSuccess: () => {
      toast.success("Đã đánh dấu tất cả thông báo là đã đọc");
      invalidateNotifications();
    },
    onError: () => toast.error("Lỗi đánh dấu đã đọc"),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteUserNotification,
    onSuccess: () => {
      toast.success("Đã xóa thông báo");
      invalidateNotifications();
    },
    onError: () => toast.error("Không thể xóa thông báo"),
  });

  const feedbackMutation = useMutation({
    mutationFn: submitUserFeedback,
    onSuccess: () => {
      toast.success("Đã gửi phản hồi tới Quản trị viên!");
      setFbSubject("");
      setFbMessage("");
      queryClient.invalidateQueries({ queryKey: ["notifications", "my-feedbacks"] });
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Không thể gửi phản hồi";
      toast.error(msg);
    },
  });

  const notifications: NotificationItem[] = notifData?.data?.content || [];
  const totalPages: number = notifData?.data?.totalPages || 1;
  const feedbacks: FeedbackItem[] = feedbackData?.data?.content || [];

  const switchTab = (tab: "notifications" | "feedback") => {
    setActiveTab(tab);
    if (tab === "feedback") {
      setSearchParams({ tab: "feedback" }, { replace: true });
    } else {
      searchParams.delete("tab");
      setSearchParams(searchParams, { replace: true });
    }
  };

  const getTypeBadge = (type: NotificationItem["type"]) => {
    switch (type) {
      case "SUCCESS":
        return {
          icon: <FaCheckCircle className="text-emerald-500" />,
          bg: "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800",
          label: "Thành công",
        };
      case "WARNING":
        return {
          icon: <FaExclamationTriangle className="text-amber-500" />,
          bg: "bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800",
          label: "Cảnh báo",
        };
      case "ERROR":
        return {
          icon: <FaTimesCircle className="text-rose-500" />,
          bg: "bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800",
          label: "Quan trọng",
        };
      default:
        return {
          icon: <FaInfoCircle className="text-sky-500" />,
          bg: "bg-sky-50 dark:bg-sky-950/40 border-sky-200 dark:border-sky-800",
          label: "Thông tin",
        };
    }
  };

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fbSubject.trim() || !fbMessage.trim()) {
      toast.error("Vui lòng nhập đầy đủ tiêu đề và nội dung phản hồi");
      return;
    }
    feedbackMutation.mutate({
      category: fbCategory,
      subject: fbSubject.trim(),
      message: fbMessage.trim(),
    });
  };

  return (
    <div className="space-y-6 w-full min-w-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">
            Thông báo &amp; Phản hồi
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Nhận thông báo từ quản trị viên và gửi góp ý / yêu cầu hỗ trợ trực tiếp
          </p>
        </div>

        <div className="flex items-center gap-2 bg-white dark:bg-slate-800 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-700 self-start sm:self-center">
          <button
            type="button"
            onClick={() => switchTab("notifications")}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${
              activeTab === "notifications"
                ? "bg-[#0EA5E9] text-white shadow"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
            }`}
          >
            <FaBell /> Thông báo
          </button>
          <button
            type="button"
            onClick={() => switchTab("feedback")}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${
              activeTab === "feedback"
                ? "bg-[#0EA5E9] text-white shadow"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
            }`}
          >
            <FaCommentDots /> Gửi phản hồi
          </button>
        </div>
      </div>

      {activeTab === "notifications" ? (
        <div className="bg-white dark:bg-slate-800 rounded-[1.5rem] border border-slate-200/70 dark:border-slate-700 shadow-sm overflow-hidden">
          {/* Toolbar */}
          <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setUnreadOnly(false);
                  setPage(0);
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                  !unreadOnly
                    ? "bg-sky-50 dark:bg-sky-950/50 border-[#0EA5E9] text-[#0EA5E9]"
                    : "border-slate-200 dark:border-slate-700 text-slate-500"
                }`}
              >
                Tất cả
              </button>
              <button
                type="button"
                onClick={() => {
                  setUnreadOnly(true);
                  setPage(0);
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                  unreadOnly
                    ? "bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-600"
                    : "border-slate-200 dark:border-slate-700 text-slate-500"
                }`}
              >
                Chưa đọc
              </button>
            </div>

            <button
              type="button"
              onClick={() => markAllReadMutation.mutate()}
              disabled={markAllReadMutation.isPending || notifications.length === 0}
              className="btn btn-sm btn-outline border-[#0EA5E9] text-[#0EA5E9] hover:bg-[#0EA5E9] hover:text-white hover:border-[#0EA5E9] gap-1.5 self-start sm:self-center"
            >
              <FaCheckDouble />
              Đánh dấu tất cả đã đọc
            </button>
          </div>

          {/* Notification List */}
          {notifLoading ? (
            <div className="flex items-center justify-center h-64">
              <span className="loading loading-spinner loading-lg text-[#0EA5E9]"></span>
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 p-6 text-center">
              <FaInbox className="text-5xl text-slate-300 dark:text-slate-600 mb-3" />
              <h3 className="text-lg font-bold text-slate-700 dark:text-slate-200">
                {unreadOnly ? "Không có thông báo chưa đọc" : "Chưa có thông báo nào"}
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Thông báo từ quản trị viên và phản hồi yêu cầu hỗ trợ sẽ xuất hiện tại đây.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-700/70">
              {notifications.map((item) => {
                const badge = getTypeBadge(item.type);
                return (
                  <div
                    key={item.id}
                    className={`p-4 sm:p-5 transition-colors flex flex-col sm:flex-row sm:items-start justify-between gap-4 ${
                      !item.isRead
                        ? "bg-sky-50/60 dark:bg-sky-950/20"
                        : "hover:bg-slate-50/70 dark:hover:bg-slate-700/20"
                    }`}
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${badge.bg}`}
                      >
                        {badge.icon}
                      </div>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          {!item.isRead && (
                            <span
                              className="w-2.5 h-2.5 rounded-full bg-red-500 shrink-0"
                              title="Chưa đọc"
                            />
                          )}
                          <h3
                            className={`text-sm sm:text-base font-bold ${
                              !item.isRead
                                ? "text-slate-900 dark:text-white"
                                : "text-slate-700 dark:text-slate-200"
                            }`}
                          >
                            {item.title}
                          </h3>
                          {item.senderName && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                              Từ: {item.senderName}
                            </span>
                          )}
                        </div>
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                          {item.message}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {format(new Date(item.createdAt), "dd/MM/yyyy HH:mm", { locale: vi })}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-start">
                      {!item.isRead && (
                        <button
                          type="button"
                          onClick={() => markReadMutation.mutate(item.id)}
                          className="btn btn-xs bg-sky-50 dark:bg-sky-950/50 text-sky-600 border-sky-200 dark:border-sky-800 hover:bg-sky-100 gap-1"
                          title="Đánh dấu đã đọc"
                        >
                          <FaCheck size={10} /> Đã đọc
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => deleteMutation.mutate(item.id)}
                        className="btn btn-xs btn-ghost text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                        title="Xóa"
                      >
                        <FaTrash size={11} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {totalPages > 1 && (
            <div className="p-4 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between">
              <span className="text-xs text-slate-500">
                Trang {page + 1} / {totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page === 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  className="btn btn-xs btn-outline border-[#0EA5E9] text-[#0EA5E9] hover:bg-[#0EA5E9] hover:text-white hover:border-[#0EA5E9]"
                >
                  Trước
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages - 1}
                  onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                  className="btn btn-xs btn-outline border-[#0EA5E9] text-[#0EA5E9] hover:bg-[#0EA5E9] hover:text-white hover:border-[#0EA5E9]"
                >
                  Sau
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Tab 2: Gửi phản hồi cho Admin + Lịch sử phản hồi */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Form gửi phản hồi */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-800 rounded-[1.5rem] border border-slate-200/70 dark:border-slate-700 shadow-sm p-5 sm:p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-900/40 text-[#0EA5E9] flex items-center justify-center">
                <FaPaperPlane />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-800 dark:text-white">
                  Gửi thông tin cho Admin
                </h2>
                <p className="text-xs text-slate-400">
                  Admin sẽ phản hồi trực tiếp vào mục Thông báo của bạn
                </p>
              </div>
            </div>

            <form onSubmit={handleFeedbackSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Chủ đề
                </label>
                <select
                  value={fbCategory}
                  onChange={(e) => setFbCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-sm text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]"
                >
                  {FEEDBACK_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Tiêu đề *
                </label>
                <input
                  type="text"
                  value={fbSubject}
                  onChange={(e) => setFbSubject(e.target.value)}
                  placeholder="Tóm tắt vấn đề hoặc góp ý..."
                  className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-sm text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Nội dung chi tiết *
                </label>
                <textarea
                  rows={5}
                  value={fbMessage}
                  onChange={(e) => setFbMessage(e.target.value)}
                  placeholder="Mô tả chi tiết góp ý hoặc vấn đề bạn đang gặp phải..."
                  className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-sm text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0EA5E9] resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={feedbackMutation.isPending}
                className="w-full btn border-none bg-[#0EA5E9] hover:bg-[#0284C7] text-white font-bold shadow-md hover:shadow-lg gap-2"
              >
                <FaPaperPlane size={13} />
                {feedbackMutation.isPending ? "Đang gửi..." : "Gửi phản hồi tới Admin"}
              </button>
            </form>
          </div>

          {/* Lịch sử phản hồi của tôi */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-800 rounded-[1.5rem] border border-slate-200/70 dark:border-slate-700 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-800 dark:text-white">
                Phản hồi đã gửi ({feedbacks.length})
              </h2>
            </div>

            {feedbackLoading ? (
              <div className="flex items-center justify-center h-64">
                <span className="loading loading-spinner loading-lg text-[#0EA5E9]"></span>
              </div>
            ) : feedbacks.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 p-6 text-center">
                <FaCommentDots className="text-4xl text-slate-300 dark:text-slate-600 mb-3" />
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Bạn chưa gửi phản hồi nào cho quản trị viên.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-700/70 max-h-[560px] overflow-y-auto">
                {feedbacks.map((fb) => (
                  <div key={fb.id} className="p-5 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[11px] font-bold text-[#0EA5E9] uppercase">
                          {fb.category || "Hỗ trợ"}
                        </span>
                        <h3 className="font-bold text-sm sm:text-base text-slate-800 dark:text-white">
                          {fb.subject}
                        </h3>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${
                          fb.status === "REPLIED"
                            ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 border border-emerald-200 dark:border-emerald-800"
                            : "bg-amber-50 dark:bg-amber-950/50 text-amber-600 border border-amber-200 dark:border-amber-800"
                        }`}
                      >
                        {fb.status === "REPLIED" ? (
                          <>
                            <FaCheckCircle size={10} /> Đã phản hồi
                          </>
                        ) : (
                          <>
                            <FaClock size={10} /> Chờ xử lý
                          </>
                        )}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 whitespace-pre-line">
                      {fb.message}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Gửi lúc: {format(new Date(fb.createdAt), "dd/MM/yyyy HH:mm", { locale: vi })}
                    </p>

                    {fb.adminReply && (
                      <div className="mt-2 p-3.5 rounded-xl bg-sky-50/80 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800 space-y-1">
                        <div className="flex items-center justify-between text-xs font-bold text-sky-700 dark:text-sky-300">
                          <span className="flex items-center gap-1.5">
                            <FaReply /> Phản hồi từ {fb.repliedByAdminName || "Quản trị viên"}
                          </span>
                          {fb.repliedAt && (
                            <span className="text-[11px] font-normal text-slate-400">
                              {format(new Date(fb.repliedAt), "dd/MM/yyyy HH:mm", { locale: vi })}
                            </span>
                          )}
                        </div>
                        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 whitespace-pre-line">
                          {fb.adminReply}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;
