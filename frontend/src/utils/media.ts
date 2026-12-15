const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8085/api';
const backendOrigin = apiBaseUrl.replace(/\/api\/?$/, '');

/**
 * Chuẩn hóa URL file từ backend (/api/files/...) để hiển thị được cả ở Vite dev và production
 */
export const resolveMediaUrl = (url?: string | null): string | null => {
  if (!url) return null;
  if (
    url.startsWith('http://') ||
    url.startsWith('https://') ||
    url.startsWith('data:') ||
    url.startsWith('blob:')
  ) {
    return url;
  }
  if (url.startsWith('/')) {
    return `${backendOrigin}${url}`;
  }
  return `${backendOrigin}/${url}`;
};
