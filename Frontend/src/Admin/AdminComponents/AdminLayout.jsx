import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { logout } from "../../Slices/authSlice";
import ThemeToggle from "../../Components/ThemeToggle";

const AdminLayout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  const navLinkClasses = ({ isActive }) =>
    `flex items-center gap-3.5 px-6 py-3.5 rounded-r-2xl font-medium text-sm transition-all duration-150 ${
      isActive
        ? "bg-violet-50 dark:bg-violet-950/50 text-violet-700 dark:text-violet-400 border-l-4 border-violet-700 font-semibold shadow-xs"
        : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100/60 dark:hover:bg-gray-800/60 border-l-4 border-transparent"
    }`;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 flex transition-colors duration-150">
      {/* Sidebar */}
      <aside className="w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex flex-col pt-5 pb-6 shadow-xs z-10 shrink-0 transition-colors duration-150">
        {/* Brand / Logo & Theme Toggle */}
        <div className="px-5 mb-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-700 flex items-center justify-center text-white shadow-sm font-black text-lg">
              M
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900 dark:text-white leading-tight">
                Medi<span className="text-violet-600 dark:text-violet-400">Q</span>
              </h2>
              <span className="text-[11px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                Admin Console
              </span>
            </div>
          </div>

          {/* Compact Theme Toggle */}
          <ThemeToggle />
        </div>

        {/* Navigation */}
        <nav className="flex-1 flex flex-col gap-1.5 pr-4">
          <NavLink to="/admin/dashboard" className={navLinkClasses} end>
            <span className="text-base">📊</span>
            Platform Overview
          </NavLink>

          <NavLink to="/admin/doctors" className={navLinkClasses}>
            <span className="text-base">👨‍⚕️</span>
            Doctor Registry
          </NavLink>

          <NavLink to="/admin/kb-rules" className={navLinkClasses}>
            <span className="text-base">🧠</span>
            RAG Knowledge Base
          </NavLink>
        </nav>

        {/* Footer: Logout */}
        <div className="px-5 mt-auto pt-4 border-t border-gray-100 dark:border-gray-800">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-xl text-xs font-semibold transition cursor-pointer"
          >
            <span className="text-sm">🚪</span>
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-950 min-h-screen transition-colors duration-150">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;


