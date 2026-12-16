import { API_BASE_URL, API_ORIGIN } from '../config/api';

/**
 * Chuẩn hóa URL file từ backend (/api/files/...) để hiển thị được cả ở Vite dev và production
 */
export const resolveMediaUrl = (url?: string | null): string | null => {
  if (!url?.trim()) return null;
  const trimmedUrl = url.trim();

  if (
    trimmedUrl.startsWith('data:') ||
    trimmedUrl.startsWith('blob:')
  ) {
    return trimmedUrl;
  }

  if (trimmedUrl.startsWith('http://') || trimmedUrl.startsWith('https://')) {
    try {
      const parsedUrl = new URL(trimmedUrl);
      if (/^\/api\/files\//.test(parsedUrl.pathname)) {
        return `${API_ORIGIN}${parsedUrl.pathname}${parsedUrl.search}${parsedUrl.hash}`;
      }
    } catch {
      return trimmedUrl;
    }
    return trimmedUrl;
  }

  const path = trimmedUrl.startsWith('/') ? trimmedUrl : `/${trimmedUrl}`;
  if (path.startsWith('/api/')) {
    return `${API_ORIGIN}${path}`;
  }
  return `${API_BASE_URL}${path}`;
};
