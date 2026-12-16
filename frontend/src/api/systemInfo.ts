import api from "./axios";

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

// ==================== TYPES ====================

export interface VersionInfo {
  appName: string;
  appVersion: string;
  buildVersion: string;
  releaseDate: string;
  releaseNotes: string;
  environment: string;
  javaVersion: string;
  javaVendor: string;
  springBootVersion: string;
  osName: string;
  osVersion: string;
  osArch: string;
  databaseProduct: string;
  databaseVersion: string;
  serverStartedAt: string;
  uptimeSeconds: number;
  uptimeFormatted: string;
}

export interface WebsiteInfo {
  title: string;
  slogan: string;
  description: string;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  supportHours: string;
  facebookUrl: string;
  copyrightText: string;
  seoKeywords: string;
}

export interface BrandingInfo {
  systemName: string;
  shortName: string;
  logoUrl: string;
  faviconUrl: string;
}

export interface SystemConfig {
  maintenanceMode: boolean;
  maintenanceMessage: string;
  allowRegistration: boolean;
  requireOtpVerification: boolean;
  maxLoginAttempts: number;
  lockoutDurationMinutes: number;
  sessionTimeoutMinutes: number;
  maxUploadSizeMb: number;
  defaultLanguage: "vi" | "en" | string;
  defaultTheme: "light" | "dark" | string;
  autoBackupEnabled: boolean;
  backupRetentionDays: number;
  emailNotificationEnabled: boolean;
}

export interface SystemStatus {
  overallStatus: "HEALTHY" | "DEGRADED" | "DOWN";
  maintenanceMode: boolean;
  checkedAt: string;
  uptimeSeconds: number;
  uptimeFormatted: string;
  database: {
    status: string;
    latencyMs: number;
    product: string;
    version: string;
  };
  redis: {
    status: string;
    latencyMs: number;
    host: string;
  };
  jvm: {
    heapUsedMb: number;
    heapCommittedMb: number;
    heapMaxMb: number;
    heapUsagePercent: number;
    activeThreads: number;
    availableProcessors: number;
    cpuLoadPercent: number;
  };
  disk: {
    totalGb: number;
    usedGb: number;
    freeGb: number;
    usagePercent: number;
  };
  metrics: {
    totalUsers: number;
    activeUsers: number;
    lockedUsers: number;
    totalTransactions: number;
    publishedNews: number;
    draftNews: number;
    loginsToday: number;
    failedLoginsToday: number;
    totalBackups: number;
  };
}

export type ArticleStatus = "DRAFT" | "PUBLISHED";

export interface NewsArticle {
  id: number;
  slug: string;
  title: string;
  summary: string;
  content: string;
  category: string;
  thumbnailUrl?: string | null;
  seoTitle?: string | null;
  metaDescription?: string | null;
  focusKeyword?: string | null;
  thumbnailAlt?: string | null;
  authorName?: string | null;
  readTime?: string | null;
  tags?: string | null;
  featured: boolean;
  status: ArticleStatus;
  viewsCount: number;
  createdByAdminId?: number | null;
  publishedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface NewsArticlePayload {
  title: string;
  slug?: string;
  summary?: string;
  content: string;
  category: string;
  thumbnailUrl?: string;
  seoTitle?: string;
  metaDescription?: string;
  focusKeyword?: string;
  thumbnailAlt?: string;
  authorName?: string;
  readTime?: string;
  tags?: string;
  featured?: boolean;
  status?: ArticleStatus;
}

export type LoginStatus = "SUCCESS" | "FAILED" | "LOCKED" | "BLOCKED";

export interface LoginHistoryItem {
  id: number;
  userId?: number | null;
  email: string;
  fullName?: string | null;
  role?: string | null;
  status: LoginStatus;
  failureReason?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  deviceInfo?: string | null;
  createdAt: string;
}

export interface LoginHistorySummary {
  total: number;
  success: number;
  failed: number;
  lockedOrBlocked: number;
  todayTotal: number;
  todaySuccess: number;
  todayFailed: number;
}

export interface PublicSystemInfo {
  appVersion: string;
  releaseDate: string;
  systemName: string;
  shortName: string;
  logoUrl: string;
  faviconUrl: string;
  websiteTitle: string;
  slogan: string;
  description: string;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  supportHours: string;
  facebookUrl: string;
  copyrightText: string;
  seoKeywords: string;
  maintenanceMode: boolean;
  maintenanceMessage: string;
  allowRegistration: boolean;
  requireOtpVerification: boolean;
  maxUploadSizeMb: number;
  defaultLanguage: string;
  defaultTheme: string;
}

// ==================== PUBLIC APIs ====================

export const getPublicSystemInfo = async (): Promise<PublicSystemInfo> => {
  const res = await api.get("/public/system-info");
  return res.data?.data;
};

export const getPublicNews = async (params?: {
  category?: string;
  keyword?: string;
  page?: number;
  size?: number;
}) => {
  const res = await api.get("/public/news", { params });
  return normalizePage(res.data);
};

export const getPublicNewsDetail = async (slugOrId: string): Promise<NewsArticle> => {
  const res = await api.get(`/public/news/${encodeURIComponent(slugOrId)}`);
  return res.data?.data;
};

// ==================== ADMIN APIs ====================

export const getAdminVersionInfo = async (): Promise<VersionInfo> => {
  const res = await api.get("/admin/system-info/version");
  return res.data?.data;
};

export const updateAdminVersionInfo = async (payload: {
  appVersion?: string;
  releaseDate?: string;
  releaseNotes?: string;
}) => {
  const res = await api.put("/admin/system-info/version", payload);
  return res.data;
};

export const getAdminWebsiteInfo = async (): Promise<WebsiteInfo> => {
  const res = await api.get("/admin/system-info/website");
  return res.data?.data;
};

export const updateAdminWebsiteInfo = async (payload: WebsiteInfo) => {
  const res = await api.put("/admin/system-info/website", payload);
  return res.data;
};

export const getAdminBrandingInfo = async (): Promise<BrandingInfo> => {
  const res = await api.get("/admin/system-info/branding");
  return res.data?.data;
};

export const updateAdminBrandingInfo = async (payload: BrandingInfo) => {
  const res = await api.put("/admin/system-info/branding", payload);
  return res.data;
};

export const uploadSystemLogo = async (file: File) => {
  const formData = new FormData();
  formData.append("file", file);
  const res = await api.post("/admin/system-info/logo", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};

export const uploadSystemImage = async (file: File): Promise<string> => {
  const formData = new FormData();
  formData.append("file", file);
  const res = await api.post("/admin/system-info/upload-image", formData);
  const url = res.data?.data?.url;
  if (typeof url !== "string" || !url) {
    throw new Error("Máy chủ không trả về đường dẫn ảnh tải lên");
  }
  return url;
};

export const getAdminSystemConfig = async (): Promise<SystemConfig> => {
  const res = await api.get("/admin/system-info/config");
  return res.data?.data;
};

export const updateAdminSystemConfig = async (payload: SystemConfig) => {
  const res = await api.put("/admin/system-info/config", payload);
  return res.data;
};

export const getAdminSystemStatus = async (): Promise<SystemStatus> => {
  const res = await api.get("/admin/system-info/status");
  return res.data?.data;
};

export const getAdminNewsList = async (params?: {
  status?: ArticleStatus;
  category?: string;
  keyword?: string;
  page?: number;
  size?: number;
}) => {
  const res = await api.get("/admin/system-info/news", { params });
  return normalizePage(res.data);
};

export const createAdminNews = async (payload: NewsArticlePayload) => {
  const res = await api.post("/admin/system-info/news", payload);
  return res.data;
};

export const updateAdminNews = async (id: number, payload: NewsArticlePayload) => {
  const res = await api.put(`/admin/system-info/news/${id}`, payload);
  return res.data;
};

export const toggleAdminNewsStatus = async (id: number) => {
  const res = await api.patch(`/admin/system-info/news/${id}/toggle-status`);
  return res.data;
};

export const deleteAdminNews = async (id: number) => {
  const res = await api.delete(`/admin/system-info/news/${id}`);
  return res.data;
};

export const getAdminLoginHistory = async (params?: {
  status?: LoginStatus;
  role?: string;
  keyword?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  size?: number;
}) => {
  const res = await api.get("/admin/system-info/login-history", { params });
  return normalizePage(res.data);
};

export const getAdminLoginHistorySummary = async (): Promise<LoginHistorySummary> => {
  const res = await api.get("/admin/system-info/login-history/summary");
  return res.data?.data;
};
