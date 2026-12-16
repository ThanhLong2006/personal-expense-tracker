import { useQuery } from "@tanstack/react-query";
import { getPublicSystemInfo, type PublicSystemInfo } from "../api/systemInfo";
import { resolveMediaUrl } from "../utils/media";

export const DEFAULT_PUBLIC_SYSTEM_INFO: PublicSystemInfo = {
  appVersion: "1.0.0",
  releaseDate: "2026-12-14",
  systemName: "MeMe",
  shortName: "QLCTCN",
  logoUrl: "/image/logomeme.png",
  faviconUrl: "",
  websiteTitle: "MeMe - Quản Lý Chi Tiêu Cá Nhân",
  slogan: "Quản lý tài chính cá nhân thế hệ mới",
  description:
    "Giải pháp ghi chép chi tiêu, thiết lập ngân sách thông minh và dự báo tài chính cá nhân giúp bạn hình thành thói quen tích lũy bền vững.",
  contactEmail: "support@memefinance.vn",
  contactPhone: "1900 6868 (08:00 - 21:00)",
  contactAddress: "TP. Hồ Chí Minh & Hà Nội, Việt Nam",
  supportHours: "08:00 - 21:00 (Thứ 2 - Chủ nhật)",
  facebookUrl: "https://facebook.com",
  copyrightText: "© 2026 MeMe. Bảo lưu mọi quyền.",
  seoKeywords: "quản lý chi tiêu, tài chính cá nhân, ngân sách, tiết kiệm, MeMe",
  maintenanceMode: false,
  maintenanceMessage: "Hệ thống đang bảo trì nâng cấp định kỳ. Vui lòng quay lại sau ít phút.",
  allowRegistration: true,
  requireOtpVerification: true,
  maxUploadSizeMb: 5,
  defaultLanguage: "vi",
  defaultTheme: "light",
};

/**
 * Chuẩn hóa URL ảnh hệ thống:
 * - Ảnh tĩnh của frontend (/image/...) giữ nguyên đường dẫn tương đối
 * - Ảnh upload lên backend (/api/files/...) đi qua resolveMediaUrl
 */
export const resolveSystemAssetUrl = (
  url?: string | null,
  fallback = "/image/logomeme.png"
): string => {
  if (!url || !url.trim()) return fallback;
  const trimmed = url.trim();
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:")
  ) {
    return resolveMediaUrl(trimmed) || fallback;
  }
  if (trimmed.startsWith("/api/") || trimmed.startsWith("api/")) {
    return resolveMediaUrl(trimmed.startsWith("/") ? trimmed : `/${trimmed}`) || fallback;
  }
  if (trimmed.startsWith("/image/") || trimmed.startsWith("/")) {
    return trimmed;
  }
  return resolveMediaUrl(trimmed) || fallback;
};

export const usePublicSystemInfo = () => {
  const query = useQuery<PublicSystemInfo>({
    queryKey: ["public", "system-info"],
    queryFn: async () => {
      const data = await getPublicSystemInfo();
      return { ...DEFAULT_PUBLIC_SYSTEM_INFO, ...(data || {}) };
    },
    staleTime: 60_000,
    retry: 1,
  });

  const info = query.data || DEFAULT_PUBLIC_SYSTEM_INFO;
  return {
    ...query,
    info,
    logoSrc: resolveSystemAssetUrl(info.logoUrl, "/image/logomeme.png"),
  };
};
