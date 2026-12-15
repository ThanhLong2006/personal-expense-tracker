import { motion, AnimatePresence } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import { FaPlus, FaFileExcel, FaChartBar, FaFileCsv, FaBell } from "react-icons/fa";

const QuickActions = ({ onOpenAddModal }: { onOpenAddModal: () => void }) => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [showImportMenu, setShowImportMenu] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Đóng khi click ngoài
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setShowImportMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const actions = [
    {
      icon: <FaPlus className="text-lg sm:text-xl" />,
      label: "Thêm giao dịch",
      action: () => {
        onOpenAddModal();
        setIsOpen(false);
      },
      color: "#0EA5E9",
    },
    {
      icon: <FaFileExcel className="text-lg sm:text-xl" />,
      label: "Import Excel/CSV",
      action: () => {
        setIsOpen(false);
        setShowImportMenu(true);
      },
      color: "#0284C7",
    },
    {
      icon: <FaChartBar className="text-lg sm:text-xl" />,
      label: "Xem báo cáo",
      link: "/reports",
      color: "#3b82f6",
    },
    {
      icon: <FaBell className="text-lg sm:text-xl" />,
      label: "Thông báo & Phản hồi",
      link: "/notifications",
      color: "#2563EB",
    },
  ];

  const handleGoToImport = () => {
    setShowImportMenu(false);
    setIsOpen(false);
    navigate("/transactions?action=import");
  };

  return (
    <div ref={containerRef} className="relative">
      {/* Nút chính + (hiển thị đồng bộ trên tất cả trang User) */}
      <motion.button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Hành động nhanh"
        className="fixed bottom-24 right-4 lg:bottom-8 lg:right-8 w-14 h-14 sm:w-16 sm:h-16 bg-[#0EA5E9] text-white rounded-full shadow-2xl flex items-center justify-center z-40 hover:bg-[#0284C7] transition-all duration-300 group"
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
      >
        <motion.div
          animate={{ rotate: isOpen ? 45 : 0 }}
          transition={{ duration: 0.25 }}
        >
          <FaPlus className="text-xl sm:text-2xl" />
        </motion.div>

        {/* Tooltip khi hover */}
        <span className="hidden sm:block absolute right-20 top-1/2 -translate-y-1/2 bg-slate-800 text-white text-xs px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
          Hành động nhanh
        </span>
      </motion.button>

      {/* Các action hiện khi mở */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed bottom-40 right-4 lg:bottom-28 lg:right-8 flex flex-col items-end gap-3 z-40">
            {actions.map((action, index) => (
              <motion.div
                key={action.label}
                initial={{ opacity: 0, x: 40, scale: 0.85 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 40, scale: 0.85 }}
                transition={{ delay: index * 0.05, duration: 0.2 }}
                className="flex items-center gap-3"
              >
                <span className="bg-slate-800 dark:bg-slate-700 text-white text-xs sm:text-sm px-3.5 py-2 rounded-2xl shadow-lg whitespace-nowrap font-medium">
                  {action.label}
                </span>

                {action.link ? (
                  <Link
                    to={action.link}
                    onClick={() => setIsOpen(false)}
                    className="w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center shadow-xl text-white transition-all hover:scale-110"
                    style={{ backgroundColor: action.color }}
                  >
                    {action.icon}
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={action.action}
                    className="w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center shadow-xl text-white transition-all hover:scale-110"
                    style={{ backgroundColor: action.color }}
                  >
                    {action.icon}
                  </button>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* Modal Import */}
      <AnimatePresence>
        {showImportMenu && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-800 w-full max-w-md shadow-2xl rounded-3xl p-6 border border-slate-100 dark:border-slate-700"
            >
              <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">
                Import giao dịch từ file
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                Chọn định dạng file để mở công cụ nhập giao dịch nhanh.
              </p>
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={handleGoToImport}
                  className="flex items-center gap-3 w-full p-4 rounded-2xl border border-slate-200 dark:border-slate-700 hover:bg-green-50 dark:hover:bg-green-950/40 transition-all text-left"
                >
                  <FaFileExcel className="text-green-600 text-xl shrink-0" />
                  <div>
                    <span className="text-slate-800 dark:text-slate-100 font-semibold block">
                      Import từ Excel (.xlsx, .xls)
                    </span>
                    <span className="text-xs text-slate-400">Hỗ trợ tải file mẫu chuẩn</span>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={handleGoToImport}
                  className="flex items-center gap-3 w-full p-4 rounded-2xl border border-slate-200 dark:border-slate-700 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-all text-left"
                >
                  <FaFileCsv className="text-blue-600 text-xl shrink-0" />
                  <div>
                    <span className="text-slate-800 dark:text-slate-100 font-semibold block">
                      Import từ CSV (.csv)
                    </span>
                    <span className="text-xs text-slate-400">Nhập nhanh nhiều dòng giao dịch</span>
                  </div>
                </button>
              </div>
              <div className="flex justify-end mt-6">
                <button
                  type="button"
                  onClick={() => setShowImportMenu(false)}
                  className="px-6 py-2 text-slate-500 hover:text-slate-700 dark:text-slate-300 font-bold transition-colors"
                >
                  Đóng
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default QuickActions;
