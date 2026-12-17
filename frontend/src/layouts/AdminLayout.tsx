import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import AdminSidebar from '../components/layout/AdminSidebar';
import AdminHeader from '../components/layout/AdminHeader';
import { usePublicSystemInfo } from '../hooks/usePublicSystemInfo';

const ADMIN_REFRESH_INTERVAL_MS = 5_000;

/**
 * Layout cho admin panel
 * - Đồng bộ trạng thái thu gọn/mở rộng của AdminSidebar với nội dung & biểu đồ
 */
const AdminLayout = () => {
  const queryClient = useQueryClient();
  const { i18n } = useTranslation();
  const { info } = usePublicSystemInfo();
  const [isExpanded, setIsExpanded] = useState<boolean>(() => {
    const saved = localStorage.getItem('admin-sidebar-expanded');
    return saved !== null ? saved === 'true' : true;
  });

  const toggleSidebar = () => {
    setIsExpanded((prev) => {
      const next = !prev;
      localStorage.setItem('admin-sidebar-expanded', String(next));
      return next;
    });
  };

  useEffect(() => {
    const savedLanguage = localStorage.getItem('admin-language');
    const language = savedLanguage || (info.defaultLanguage === 'en' ? 'en' : 'vi');
    if (i18n.language !== language) {
      void i18n.changeLanguage(language);
    }
  }, [i18n, info.defaultLanguage]);

  useEffect(() => {
    const t1 = setTimeout(() => window.dispatchEvent(new Event('resize')), 50);
    const t2 = setTimeout(() => window.dispatchEvent(new Event('resize')), 320);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [isExpanded]);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      const activeElement = document.activeElement;
      const isEditing = activeElement instanceof HTMLElement &&
        activeElement.matches('input, textarea, select, [contenteditable="true"]');

      if (
        document.visibilityState !== 'visible' ||
        isEditing ||
        queryClient.isMutating() > 0
      ) {
        return;
      }

      void queryClient.refetchQueries(
        {
          queryKey: ['admin'],
          type: 'active',
          predicate: (query) =>
            !(query.queryKey[1] === 'system-info' && query.queryKey[2] === 'status'),
        },
        { cancelRefetch: false }
      );
    }, ADMIN_REFRESH_INTERVAL_MS);

    return () => window.clearInterval(intervalId);
  }, [queryClient]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 transition-colors duration-300 overflow-x-hidden">
      <AdminSidebar isExpanded={isExpanded} onToggleExpand={toggleSidebar} />
      <div
        className={`${
          isExpanded ? 'lg:pl-72' : 'lg:pl-20'
        } pb-24 lg:pb-6 transition-all duration-300 min-w-0 flex flex-col min-h-screen`}
      >
        <AdminHeader />
        <main className="p-3.5 sm:p-6 flex-1 min-w-0 w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
