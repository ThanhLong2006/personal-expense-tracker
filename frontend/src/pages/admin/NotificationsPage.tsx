import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import toast from "react-hot-toast";
import {
  FaBell,
  FaPaperPlane,
  FaReply,
  FaGlobe,
  FaMobileAlt,
  FaCheckCircle,
  FaClock,
  FaSearch,
  FaEnvelope,
  FaUsers,
  FaTimes,
  FaExclamationTriangle,
  FaInbox,
} from "react-icons/fa";
import {
  getAdminFeedbacks,
  getAdminSentNotifications,
  replyToAdminFeedback,
  sendAdminNotification,
  type FeedbackItem,
  type FeedbackSource,
  type FeedbackStatus,
  type NotificationItem,
  type NotificationType,
} from "../../api/notifications";
import { getUsers, type User } from "../../api/admin";

const AdminNotificationsPage = () => {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<"feedbacks" | "send">("feedbacks");

  // Feedbacks state
  const [sourceFilter, setSourceFilter] = useState<"ALL" | FeedbackSource>("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | FeedbackStatus>("ALL");
  const [search, setSearch] = useState("");
  const [fbPage, setFbPage] = useState(0);
  const [replyTarget, setReplyTarget] = useState<FeedbackItem | null>(null);
  const [replyMessage, setReplyMessage] = useState("");

  // Send Notification state
  const [sendToAll, setSendToAll] = useState(true);
  const [selectedUserIds, setSelectedUserIds] = useState<number[]>([]);
  const [userSearch, setUserSearch] = useState("");
  const [notifType, setNotifType] = useState<NotificationType>("INFO");
  const [notifTitle, setNotifTitle] = useState("");
  const [notifMessage, setNotifMessage] = useState("");

  const { data: feedbacksData, isLoading: fbLoading } = useQuery({
    queryKey: ["admin", "feedbacks", sourceFilter, statusFilter, search, fbPage],
    queryFn: () =>
      getAdminFeedbacks({
        source: sourceFilter === "ALL" ? undefined : sourceFilter,
        status: statusFilter === "ALL" ? undefined : statusFilter,
        keyword: search || undefined,
        page: fbPage,
        size: 15,
      }),
  });

  const { data: sentData, isLoading: sentLoading } = useQuery({
    queryKey: ["admin", "sent-notifications"],
    queryFn: () => getAdminSentNotifications({ page: 0, size: 30 }),
    enabled: activeTab === "send",
  });

  const { data: usersList = [] } = useQuery<User[]>({
    queryKey: ["admin", "users", "for-notify"],
    queryFn: async () => {
      const res = await getUsers({ page: 0, size: 500 });
      return res.data?.content || [];
    },
    enabled: activeTab === "send",
  });

  const replyMutation = useMutation({
    mutationFn: ({ id, message }: { id: number; message: string }) =>
      replyToAdminFeedback(id, message),
    onSuccess: (res) => {
      const updated = res?.data as FeedbackItem | undefined;
      if (updated?.source === "WEBSITE" && !updated.emailSent) {
        toast.error(
          res?.message ||
            "Đã lưu phản hồi nhưng gửi email thất bại. Vui lòng kiểm tra cấu hình MAIL_USERNAME/MAIL_PASSWORD."
        );
      } else {
        toast.success(res?.message || "Đã gửi phản hồi thành công!");
      }
      setReplyTarget(null);
      setReplyMessage("");
      queryClient.invalidateQueries({ queryKey: ["admin", "feedbacks"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "pending-feedback-count"] });
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Không thể gửi phản hồi";
      toast.error(msg);
    },
  });

  const sendMutation = useMutation({
    mutationFn: sendAdminNotification,
    onSuccess: (res) => {
      toast.success(res?.message || "Đã gửi thông báo!");
      setNotifTitle("");
      setNotifMessage("");
      setSelectedUserIds([]);
      queryClient.invalidateQueries({ queryKey: ["admin", "sent-notifications"] });
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Lỗi gửi thông báo";
      toast.error(msg);
    },
  });

  const feedbacks: FeedbackItem[] = feedbacksData?.data?.content || [];
  const fbTotalPages: number = feedbacksData?.data?.totalPages || 1;
  const sentNotifications: NotificationItem[] = sentData?.data?.content || [];

  const filteredUsers = usersList.filter(
    (u) =>
      !userSearch.trim() ||
      u.fullName.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase())
  );

  const toggleUserSelection = (id: number) => {
    setSelectedUserIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSendNotification = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifTitle.trim() || !notifMessage.trim()) {
      toast.error("Vui lòng nhập tiêu đề và nội dung thông báo");
      return;
    }
    if (!sendToAll && selectedUserIds.length === 0) {
      toast.error("Vui lòng chọn ít nhất 1 người dùng nhận thông báo");
      return;
    }
    sendMutation.mutate({
      sendToAll,
      userIds: sendToAll ? undefined : selectedUserIds,
      title: notifTitle.trim(),
      message: notifMessage.trim(),
      type: notifType,
    });
  };

  return (
    <div className="space-y-6 w-full min-w-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">
            Trung tâm Thông báo &amp; Phản hồi
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Tiếp nhận &amp; phản hồi yêu cầu từ Người dùng (trong app) và Website (qua Gmail), đồng thời phát thông báo hệ thống
          </p>
        </div>

        <div className="flex items-center gap-2 bg-white dark:bg-slate-800 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-700 self-start sm:self-center">
          <button
            type="button"
            onClick={() => setActiveTab("feedbacks")}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${
              activeTab === "feedbacks"
                ? "bg-[#0EA5E9] text-white shadow"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
            }`}
          >
            <FaInbox /> Phản hồi đến
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("send")}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${
              activeTab === "send"
                ? "bg-[#0EA5E9] text-white shadow"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
            }`}
          >
            <FaBell /> Gửi thông báo
          </button>
        </div>
      </div>

      {activeTab === "feedbacks" ? (
        <div className="space-y-5">
          {/* Filters */}
          <div className="bg-white dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 rounded-2xl p-4 sm:p-5 shadow-sm">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Tìm kiếm
                </label>
                <div className="relative">
                  <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setFbPage(0);
                    }}
                    placeholder="Tên, email, tiêu đề..."
                    className="w-full pl-10 pr-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Nguồn gửi
                </label>
                <select
                  value={sourceFilter}
                  onChange={(e) => {
                    setSourceFilter(e.target.value as "ALL" | FeedbackSource);
                    setFbPage(0);
                  }}
                  className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-sm"
                >
                  <option value="ALL">Tất cả nguồn</option>
                  <option value="USER_APP">Từ User (trong ứng dụng)</option>
                  <option value="WEBSITE">Từ Website (/contact)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Trạng thái
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value as "ALL" | FeedbackStatus);
                    setFbPage(0);
                  }}
                  className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-sm"
                >
                  <option value="ALL">Tất cả trạng thái</option>
                  <option value="PENDING">Chờ phản hồi</option>
                  <option value="REPLIED">Đã phản hồi</option>
                </select>
              </div>
            </div>
          </div>

          {/* Feedback Cards */}
          <div className="bg-white dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 rounded-2xl shadow-sm overflow-hidden">
            {fbLoading ? (
              <div className="flex items-center justify-center h-64">
                <span className="loading loading-spinner loading-lg text-teal-500"></span>
              </div>
            ) : feedbacks.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 p-6 text-center">
                <FaInbox className="text-5xl text-slate-300 dark:text-slate-600 mb-3" />
                <h3 className="text-lg font-bold text-slate-700 dark:text-slate-200">
                  Không có phản hồi nào
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Phản hồi mới từ người dùng trong ứng dụng hoặc khách truy cập website sẽ hiển thị ở đây.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-700/70">
                {feedbacks.map((fb) => (
                  <div key={fb.id} className="p-5 space-y-3 hover:bg-slate-50/60 dark:hover:bg-slate-700/20 transition-colors">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                              fb.source === "USER_APP"
                                ? "bg-sky-50 dark:bg-sky-950/50 text-sky-600 border-sky-200 dark:border-sky-800"
                                : "bg-purple-50 dark:bg-purple-950/50 text-purple-600 border-purple-200 dark:border-purple-800"
                            }`}
                          >
                            {fb.source === "USER_APP" ? (
                              <>
                                <FaMobileAlt size={10} /> User App (Trả lời qua Thông báo)
                              </>
                            ) : (
                              <>
                                <FaGlobe size={10} /> Website (Trả lời qua Gmail)
                              </>
                            )}
                          </span>

                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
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
                                <FaClock size={10} /> Chờ phản hồi
                              </>
                            )}
                          </span>

                          {fb.category && (
                            <span className="text-[11px] font-semibold text-slate-400">
                              • {fb.category}
                            </span>
                          )}
                        </div>

                        <h3 className="text-base font-bold text-slate-800 dark:text-white">
                          {fb.subject}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Người gửi: <strong className="text-slate-700 dark:text-slate-200">{fb.senderName}</strong> ({fb.senderEmail})
                          {fb.deviceInfo ? ` • Thiết bị: ${fb.deviceInfo}` : ""} •{" "}
                          {format(new Date(fb.createdAt), "dd/MM/yyyy HH:mm", { locale: vi })}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setReplyTarget(fb);
                          setReplyMessage(fb.adminReply || "");
                        }}
                        className="btn btn-sm bg-[#0EA5E9] hover:bg-[#0284C7] text-white border-none gap-1.5 shrink-0 self-start"
                      >
                        <FaReply size={12} />
                        {fb.status === "REPLIED" ? "Phản hồi lại" : "Trả lời"}
                      </button>
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-700 text-sm text-slate-700 dark:text-slate-200 whitespace-pre-line">
                      {fb.message}
                    </div>

                    {fb.adminReply && (
                      <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                          <span>
                            Đã trả lời bởi {fb.repliedByAdminName || "Admin"}{" "}
                            {fb.source === "USER_APP"
                              ? "(đã gửi vào Thông báo User)"
                              : fb.emailSent
                              ? `(đã gửi email tới ${fb.senderEmail})`
                              : "(chưa gửi được email)"}
                          </span>
                          {fb.repliedAt && (
                            <span className="font-normal text-slate-400">
                              {format(new Date(fb.repliedAt), "dd/MM/yyyy HH:mm", { locale: vi })}
                            </span>
                          )}
                        </div>
                        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 whitespace-pre-line">
                          {fb.adminReply}
                        </p>
                        {fb.source === "WEBSITE" && !fb.emailSent && fb.emailError && (
                          <p className="text-xs text-rose-600 flex items-center gap-1 pt-1">
                            <FaExclamationTriangle /> Lỗi gửi mail: {fb.emailError}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {fbTotalPages > 1 && (
              <div className="p-4 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  Trang {fbPage + 1} / {fbTotalPages}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={fbPage === 0}
                    onClick={() => setFbPage((p) => Math.max(0, p - 1))}
                    className="btn btn-xs btn-outline border-[#0EA5E9] text-[#0EA5E9] hover:bg-[#0EA5E9] hover:text-white hover:border-[#0EA5E9]"
                  >
                    Trước
                  </button>
                  <button
                    type="button"
                    disabled={fbPage >= fbTotalPages - 1}
                    onClick={() => setFbPage((p) => Math.min(fbTotalPages - 1, p + 1))}
                    className="btn btn-xs btn-outline border-[#0EA5E9] text-[#0EA5E9] hover:bg-[#0EA5E9] hover:text-white hover:border-[#0EA5E9]"
                  >
                    Sau
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Tab 2: Gửi thông báo tới User */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 rounded-2xl p-5 sm:p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-900/40 text-teal-500 flex items-center justify-center">
                <FaPaperPlane />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-800 dark:text-white">
                  Soạn thông báo gửi User
                </h2>
                <p className="text-xs text-slate-400">
                  Thông báo sẽ hiện chấm đỏ / số chưa đọc trên mục Thông báo của User
                </p>
              </div>
            </div>

            <form onSubmit={handleSendNotification} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Đối tượng nhận
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSendToAll(true)}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 ${
                      sendToAll
                        ? "bg-sky-50 dark:bg-sky-950/40 border-sky-500 text-sky-600"
                        : "border-slate-200 dark:border-slate-700 text-slate-500"
                    }`}
                  >
                    <FaUsers /> Tất cả User
                  </button>
                  <button
                    type="button"
                    onClick={() => setSendToAll(false)}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 ${
                      !sendToAll
                        ? "bg-sky-50 dark:bg-sky-950/40 border-sky-500 text-sky-600"
                        : "border-slate-200 dark:border-slate-700 text-slate-500"
                    }`}
                  >
                    Chọn cụ thể ({selectedUserIds.length})
                  </button>
                </div>
              </div>

              {!sendToAll && (
                <div className="border border-slate-200 dark:border-slate-700 rounded-xl p-3 bg-slate-50 dark:bg-slate-900/60 space-y-2">
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Tìm tên hoặc email người dùng..."
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-xs"
                  />
                  <div className="max-h-36 overflow-y-auto space-y-1">
                    {filteredUsers.map((u) => (
                      <label
                        key={u.id}
                        className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-white dark:hover:bg-slate-800 cursor-pointer text-xs"
                      >
                        <input
                          type="checkbox"
                          className="checkbox checkbox-xs checkbox-info"
                          checked={selectedUserIds.includes(u.id)}
                          onChange={() => toggleUserSelection(u.id)}
                        />
                        <span className="font-semibold text-slate-700 dark:text-slate-200 truncate">
                          {u.fullName}
                        </span>
                        <span className="text-slate-400 truncate">({u.email})</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Loại thông báo
                </label>
                <select
                  value={notifType}
                  onChange={(e) => setNotifType(e.target.value as NotificationType)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-sm"
                >
                  <option value="INFO">Thông tin (INFO)</option>
                  <option value="SUCCESS">Chúc mừng / Thành công (SUCCESS)</option>
                  <option value="WARNING">Cảnh báo (WARNING)</option>
                  <option value="ERROR">Thông báo khẩn (ERROR)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Tiêu đề *
                </label>
                <input
                  type="text"
                  value={notifTitle}
                  onChange={(e) => setNotifTitle(e.target.value)}
                  placeholder="VD: Bảo trì hệ thống hoặc cập nhật tính năng mới"
                  className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Nội dung *
                </label>
                <textarea
                  rows={4}
                  value={notifMessage}
                  onChange={(e) => setNotifMessage(e.target.value)}
                  placeholder="Nhập nội dung thông báo gửi tới người dùng..."
                  className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-sm resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={sendMutation.isPending}
                className="w-full btn border-none bg-[#0EA5E9] hover:bg-[#0284C7] text-white font-bold shadow-md gap-2"
              >
                <FaPaperPlane size={13} />
                {sendMutation.isPending ? "Đang gửi..." : "Phát thông báo ngay"}
              </button>
            </form>
          </div>

          {/* Lịch sử thông báo đã gửi */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 rounded-2xl shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 dark:border-slate-700">
              <h2 className="text-lg font-bold text-slate-800 dark:text-white">
                Lịch sử thông báo đã gửi gần đây
              </h2>
            </div>
            {sentLoading ? (
              <div className="flex items-center justify-center h-64">
                <span className="loading loading-spinner loading-lg text-teal-500"></span>
              </div>
            ) : sentNotifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 p-6 text-center">
                <FaBell className="text-4xl text-slate-300 dark:text-slate-600 mb-3" />
                <p className="text-sm text-slate-400">Chưa có thông báo nào được gửi từ Admin.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-700/70 max-h-[560px] overflow-y-auto">
                {sentNotifications.map((n) => (
                  <div key={n.id} className="p-4 sm:p-5 space-y-1.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="font-bold text-sm text-slate-800 dark:text-white">
                        {n.title}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          n.isRead
                            ? "bg-emerald-50 text-emerald-600"
                            : "bg-amber-50 text-amber-600"
                        }`}
                      >
                        {n.isRead ? "User đã đọc" : "Chưa đọc"}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                      {n.message}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Tới: <strong>{n.userFullName || `User #${n.userId}`}</strong> ({n.userEmail}) •{" "}
                      {format(new Date(n.createdAt), "dd/MM/yyyy HH:mm", { locale: vi })}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Reply Feedback Modal */}
      <AnimatePresence>
        {replyTarget && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl border border-slate-100 dark:border-slate-700 space-y-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-800 dark:text-white">
                    Phản hồi: {replyTarget.subject}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
                    {replyTarget.source === "USER_APP" ? (
                      <>
                        <FaBell className="text-sky-500" /> Sẽ gửi thông báo vào tài khoản{" "}
                        <strong>{replyTarget.senderName}</strong>
                      </>
                    ) : (
                      <>
                        <FaEnvelope className="text-purple-500" /> Sẽ gửi email về{" "}
                        <strong>{replyTarget.senderEmail}</strong>
                      </>
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setReplyTarget(null)}
                  className="btn btn-sm btn-circle btn-ghost"
                >
                  <FaTimes />
                </button>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 max-h-28 overflow-y-auto">
                <strong>Nội dung đã gửi:</strong> {replyTarget.message}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Nội dung phản hồi *
                </label>
                <textarea
                  rows={5}
                  value={replyMessage}
                  onChange={(e) => setReplyMessage(e.target.value)}
                  placeholder="Nhập câu trả lời của Quản trị viên..."
                  className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900 text-sm resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setReplyTarget(null)}
                  className="btn btn-sm btn-ghost"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  disabled={replyMutation.isPending}
                  onClick={() => {
                    if (!replyMessage.trim()) {
                      toast.error("Vui lòng nhập nội dung phản hồi");
                      return;
                    }
                    replyMutation.mutate({
                      id: replyTarget.id,
                      message: replyMessage.trim(),
                    });
                  }}
                  className="btn btn-sm bg-[#0EA5E9] hover:bg-[#0284C7] text-white border-none gap-1.5"
                >
                  <FaPaperPlane size={12} />
                  {replyMutation.isPending
                    ? "Đang gửi..."
                    : replyTarget.source === "WEBSITE"
                    ? "Gửi về Gmail"
                    : "Gửi vào Thông báo User"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminNotificationsPage;
