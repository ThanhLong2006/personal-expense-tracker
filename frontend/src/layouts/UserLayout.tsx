import { useState, useEffect, createContext, useContext } from "react";
import { Outlet } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import Sidebar from "../components/layout/Sidebar";
import UserHeader from "../components/layout/UserHeader";
import TransactionForm, { SubmittedTransaction } from "../components/transactions/TransactionForm";
import api from "../api/axios";

interface UserLayoutContextValue {
  isSidebarExpanded: boolean;
  setIsSidebarExpanded: (val: boolean) => void;
  toggleSidebar: () => void;
  openAddTransactionModal: () => void;
}

const UserLayoutContext = createContext<UserLayoutContextValue>({
  isSidebarExpanded: true,
  setIsSidebarExpanded: () => {},
  toggleSidebar: () => {},
  openAddTransactionModal: () => {},
});

export const useUserLayout = () => useContext(UserLayoutContext);

/**
 * Layout cho user dashboard
 * - Đồng bộ trạng thái thu gọn/mở rộng của Sidebar với phần nội dung & biểu đồ
 * - Hỗ trợ Dark/Light mode
 */
const UserLayout = () => {
  const queryClient = useQueryClient();
  const [isSidebarExpanded, setIsSidebarExpanded] = useState<boolean>(() => {
    const saved = localStorage.getItem("sidebar-expanded");
    return saved !== null ? saved === "true" : true;
  });
  const [showQuickAddModal, setShowQuickAddModal] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarExpanded((prev) => {
      const next = !prev;
      localStorage.setItem("sidebar-expanded", String(next));
      return next;
    });
  };

  // Trigger resize sau khi sidebar hoàn tất animation (300ms) để biểu đồ Recharts co giãn khớp khung
  useEffect(() => {
    const t1 = setTimeout(() => {
      window.dispatchEvent(new Event("resize"));
    }, 50);
    const t2 = setTimeout(() => {
      window.dispatchEvent(new Event("resize"));
    }, 320);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [isSidebarExpanded]);

  const quickCreateMutation = useMutation({
    mutationFn: async (data: SubmittedTransaction) => {
      const res = await api.post("/transactions", data);
      return res.data;
    },
    onSuccess: () => {
      toast.success("Thêm giao dịch thành công!");
      setShowQuickAddModal(false);
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["reports"] });
      queryClient.invalidateQueries({ queryKey: ["statistics-daily"] });
      queryClient.invalidateQueries({ queryKey: ["statistics-monthly"] });
      queryClient.invalidateQueries({ queryKey: ["statistics-category"] });
      queryClient.invalidateQueries({ queryKey: ["account-stats"] });
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Lỗi thêm giao dịch";
      toast.error(msg);
    },
  });

  return (
    <UserLayoutContext.Provider
      value={{
        isSidebarExpanded,
        setIsSidebarExpanded,
        toggleSidebar,
        openAddTransactionModal: () => setShowQuickAddModal(true),
      }}
    >
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 transition-colors duration-300 overflow-x-hidden">
        <Sidebar
          isExpanded={isSidebarExpanded}
          onToggleExpand={toggleSidebar}
          onOpenAddModal={() => setShowQuickAddModal(true)}
        />
        <div
          className={`${
            isSidebarExpanded ? "lg:pl-72" : "lg:pl-20"
          } pb-24 lg:pb-6 transition-all duration-300 min-w-0 flex flex-col min-h-screen`}
        >
          <UserHeader />
          <main className="p-3.5 sm:p-6 flex-1 min-w-0 w-full">
            <Outlet />
          </main>
        </div>

        {/* Modal Thêm Giao Dịch Nhanh */}
        {showQuickAddModal && (
          <div className="modal modal-open z-[100]">
            <div className="modal-box max-w-2xl bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-lg">Thêm giao dịch mới</h3>
                <button
                  type="button"
                  onClick={() => setShowQuickAddModal(false)}
                  className="btn btn-sm btn-circle btn-ghost"
                >
                  ✕
                </button>
              </div>
              <TransactionForm
                onSubmit={(data) => quickCreateMutation.mutate(data)}
                onCancel={() => setShowQuickAddModal(false)}
                loading={quickCreateMutation.isPending}
              />
            </div>
          </div>
        )}
      </div>
    </UserLayoutContext.Provider>
  );
};

export default UserLayout;
