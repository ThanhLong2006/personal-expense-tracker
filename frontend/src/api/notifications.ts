import api from "./axios";

export type NotificationType = "INFO" | "WARNING" | "ERROR" | "SUCCESS";
export type FeedbackSource = "USER_APP" | "WEBSITE";
export type FeedbackStatus = "PENDING" | "REPLIED";

export interface NotificationItem {
  id: number;
  userId?: number;
  userEmail?: string;
  userFullName?: string;
  senderAdminId?: number | null;
  senderName?: string | null;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  link?: string | null;
  createdAt: string;
}

export interface FeedbackItem {
  id: number;
  userId?: number | null;
  senderName: string;
  senderEmail: string;
  category?: string;
  subject: string;
  deviceInfo?: string | null;
  message: string;
  source: FeedbackSource;
  status: FeedbackStatus;
  adminReply?: string | null;
  repliedByAdminId?: number | null;
  repliedByAdminName?: string | null;
  repliedAt?: string | null;
  emailSent: boolean;
  emailError?: string | null;
  createdAt: string;
  updatedAt: string;
}

const normalizePage = <T extends { data?: Record<string, unknown> }>(payload: T): T => {
  const raw = payload?.data;
  if (!raw || typeof raw !== "object") return payload;
  const content = Array.isArray(raw.content) ? raw.content : [];
  const meta = (raw.page && typeof raw.page === "object" ? raw.page : raw) as Record<string, unknown>;
  return {
    ...payload,
    data: {
      ...raw,
      content,
      totalPages: meta.totalPages ?? 1,
      totalElements: meta.totalElements ?? content.length,
      number: meta.number ?? 0,
      size: meta.size ?? 20,
    },
  };
};

// ==================== USER APIs ====================

export const getUserNotifications = async (params?: {
  unreadOnly?: boolean;
  page?: number;
  size?: number;
}) => {
  const res = await api.get("/notifications", { params });
  return normalizePage(res.data);
};

export const getUnreadNotificationsCount = async (): Promise<number> => {
  const res = await api.get("/notifications/unread-count");
  return Number(res.data?.data?.unreadCount ?? 0);
};

export const markNotificationAsRead = async (id: number) => {
  const res = await api.put(`/notifications/${id}/read`);
  return res.data;
};

export const markAllNotificationsAsRead = async () => {
  const res = await api.put("/notifications/read-all");
  return res.data;
};

export const deleteUserNotification = async (id: number) => {
  const res = await api.delete(`/notifications/${id}`);
  return res.data;
};

export const submitUserFeedback = async (payload: {
  category: string;
  subject: string;
  message: string;
}) => {
  const res = await api.post("/notifications/feedback", payload);
  return res.data;
};

export const getUserFeedbacks = async (params?: { page?: number; size?: number }) => {
  const res = await api.get("/notifications/feedback", { params });
  return normalizePage(res.data);
};

// ==================== PUBLIC WEBSITE API ====================

export const submitPublicFeedback = async (payload: {
  senderName: string;
  senderEmail: string;
  category?: string;
  subject?: string;
  deviceInfo?: string;
  message: string;
}) => {
  const res = await api.post("/public/feedback", payload);
  return res.data;
};

// ==================== ADMIN APIs ====================

export const sendAdminNotification = async (payload: {
  sendToAll: boolean;
  userIds?: number[];
  title: string;
  message: string;
  type: NotificationType;
  link?: string;
}) => {
  const res = await api.post("/admin/notifications/send", payload);
  return res.data;
};

export const getAdminSentNotifications = async (params?: { page?: number; size?: number }) => {
  const res = await api.get("/admin/notifications/sent", { params });
  return normalizePage(res.data);
};

export const getAdminFeedbacks = async (params?: {
  source?: FeedbackSource;
  status?: FeedbackStatus;
  keyword?: string;
  page?: number;
  size?: number;
}) => {
  const res = await api.get("/admin/notifications/feedbacks", { params });
  return normalizePage(res.data);
};

export const getAdminPendingFeedbackCount = async (): Promise<number> => {
  const res = await api.get("/admin/notifications/feedbacks/pending-count");
  return Number(res.data?.data?.pendingCount ?? 0);
};

export const replyToAdminFeedback = async (id: number, replyMessage: string) => {
  const res = await api.post(`/admin/notifications/feedbacks/${id}/reply`, { replyMessage });
  return res.data;
};
