import { Link, Outlet, useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import { logout } from "../Slices/authSlice";
import ThemeToggle from "../Components/ThemeToggle";

const DoctorLayout = () => {
  const dispatch = useDispatch();
  const location = useLocation();

  const navLinks = [
    { to: "/doctor/dashboard", label: "Dashboard", icon: "📊" },
    { to: "/doctor/profile", label: "My Profile", icon: "👤" },
    { to: "/doctor/leave", label: "Leave Management", icon: "🗓️" },
  ];

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors duration-150">

      {/* Sidebar */}
      <aside className="w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex flex-col fixed h-full transition-colors duration-150 shrink-0">

        {/* Logo & Theme Toggle Header */}
        <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-violet-700 flex items-center justify-center text-white text-base font-bold shadow-sm">
              ♥
            </div>
            <span className="text-lg font-bold text-gray-900 dark:text-white">
              Medi<span className="text-violet-600 dark:text-violet-400">Q</span>
            </span>
          </div>

          {/* Compact Theme Toggle next to logo */}
          <ThemeToggle />
        </div>

        {/* Navigation */}
        <nav className="flex flex-col gap-1 px-3 py-4 flex-1">
          <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider px-3 mb-2">Doctor Panel</p>
          {navLinks.map(({ to, label, icon }) => {
            const isActive = location.pathname === to;
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-violet-50 dark:bg-violet-950/50 text-violet-700 dark:text-violet-400 font-semibold"
                    : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                <span className="text-base">{icon}</span>
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Footer: Logout */}
        <div className="px-3 py-4 border-t border-gray-100 dark:border-gray-800">
          <button
            onClick={() => dispatch(logout())}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-red-600 dark:text-red-400 font-medium text-xs hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
          >
            <span>🚪</span>
            Logout
          </button>
        </div>

      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 p-8 min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors duration-150">
        <Outlet />
      </main>

    </div>
  );
};

export default DoctorLayout;

