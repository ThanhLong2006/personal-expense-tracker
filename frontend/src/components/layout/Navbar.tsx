import { Link, NavLink, useLocation } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import { usePublicSystemInfo } from "../../hooks/usePublicSystemInfo";

/**
 * Navbar cho các trang public - liên kết trực tiếp tới User Panel & Admin Panel
 */
const Navbar = () => {
  const { isAuthenticated, isAdmin } = useAuthStore();
  const { info: systemInfo, logoSrc } = usePublicSystemInfo();
  const location = useLocation();
  const adminUser = isAuthenticated && isAdmin();

  return (
    <nav className="navbar fixed top-0 left-0 right-0 z-50 h-[68px] min-h-[68px] px-3 sm:px-6 backdrop-blur-xl bg-white/85 supports-backdrop-blur:bg-white/75 border-b border-slate-200/70 shadow-sm transition-all duration-300">
      {/* Mobile menu */}
      <div className="navbar-start">
        <div className="dropdown lg:hidden">
          <label tabIndex={0} className="btn btn-ghost btn-circle">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </label>
          <ul
            tabIndex={0}
            className="menu menu-sm dropdown-content mt-3 p-4 shadow-lg bg-base-100 rounded-box w-64 gap-2 z-50"
          >
            <li>
              <Link to="/about">Về chúng tôi</Link>
            </li>
            <li>
              <Link to="/features">Tính năng</Link>
            </li>
            <li>
              <Link to="/blog">Blog</Link>
            </li>
            <li>
              <Link to="/contact">Liên hệ</Link>
            </li>
            <li className="mt-4 gap-2">
              {isAuthenticated ? (
                <>
                  <Link
                    to="/dashboard"
                    className="btn text-white font-bold shadow-md rounded-full px-5 bg-gradient-to-r from-blue-500 to-cyan-500 border-none"
                  >
                    User Dashboard
                  </Link>
                  {adminUser && (
                    <Link
                      to="/admin"
                      className="btn text-white font-bold shadow-md rounded-full px-5 bg-gradient-to-r from-blue-500 to-cyan-500 border-none"
                    >
                      Admin Panel
                    </Link>
                  )}
                </>
              ) : (
                <>
                  <Link to="/login" className="btn btn-ghost w-full mb-2">
                    Đăng nhập
                  </Link>
                  <Link
                    to="/register"
                    className="btn text-white font-bold shadow-xl rounded-full px-5 bg-gradient-to-r from-blue-500 to-cyan-500 border-none"
                  >
                    Đăng ký miễn phí
                  </Link>
                </>
              )}
            </li>
          </ul>
        </div>

        <Link to="/" className="flex items-center gap-3 ml-3 lg:ml-0 border-none">
          <div className="relative border-none flex items-center gap-2.5">
            <img
              src={logoSrc}
              alt={systemInfo.systemName}
              className="h-12 w-12 rounded-full object-cover border-none"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = "/image/logomeme.png";
              }}
            />
            <span className="hidden sm:inline font-extrabold text-lg text-slate-800 tracking-tight">
              {systemInfo.systemName}
            </span>
          </div>
        </Link>
      </div>

      {/* Desktop Menu */}
      <div className="navbar-center hidden lg:flex">
        <ul className="menu menu-horizontal px-1 gap-8 text-base font-medium">
          {[
            { to: "/about", label: "Về chúng tôi" },
            { to: "/features", label: "Tính năng" },
            { to: "/blog", label: "Blog" },
            { to: "/contact", label: "Liên hệ" },
          ].map((item) => (
            <li key={item.to} className="group relative">
              <NavLink
                to={item.to}
                className="relative px-4 py-2 text-gray-700 hover:text-teal-600 transition-all duration-300"
              >
                {item.label}
                <span className="absolute left-0 -bottom-1 h-[2px] w-full bg-teal-400 rounded-full scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
                {location.pathname === item.to && (
                  <span className="absolute left-0 -bottom-1 h-[2px] w-full bg-teal-500 rounded-full"></span>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>

      {/* Right CTA */}
      <div className="navbar-end hidden lg:flex gap-3 pr-4">
        {isAuthenticated ? (
          <>
            <Link
              to="/dashboard"
              className="btn text-white font-bold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 rounded-full px-5 bg-gradient-to-r from-blue-400 to-cyan-400 hover:from-blue-500 hover:to-cyan-400 border-none"
            >
              Dashboard
            </Link>
            {adminUser && (
              <Link
                to="/admin"
                className="btn text-white font-bold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 rounded-full px-5 bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 border-none"
              >
                Admin Panel
              </Link>
            )}
          </>
        ) : (
          <>
            <Link
              to="/login"
              className="btn text-white font-bold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 rounded-full px-5 bg-gradient-to-r from-blue-400 to-cyan-400 hover:from-blue-500 hover:to-cyan-400 border-none"
            >
              Đăng nhập
            </Link>
            <Link
              to="/register"
              className="btn text-white font-bold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 rounded-full px-5 bg-cyan-500 hover:to-cyan-600 border-none"
            >
              Đăng ký miễn phí
            </Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
