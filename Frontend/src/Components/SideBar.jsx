import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { logout } from '../Slices/authSlice';
import ThemeToggle from './ThemeToggle';

function Sidebar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  const navLinks = [
    { to: "/user/chat", label: "Chat", icon: "💬" },
    { to: "/user/doctors", label: "Doctors", icon: "👨‍⚕️" },
    { to: "/user/appointments", label: "My Appointments", icon: "📅" },
    { to: "/user/profile", label: "Profile", icon: "👤" },
  ];

  return (
    <aside className="w-64 min-h-screen bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex flex-col transition-colors duration-150 shrink-0">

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
        <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider px-3 mb-2">Menu</p>
        {navLinks.map(({ to, label, icon }) => {
          const isActive = location.pathname.startsWith(to);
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

      {/* Footer Area: Logout */}
      <div className="px-3 py-4 border-t border-gray-100 dark:border-gray-800">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-red-600 dark:text-red-400 font-medium text-xs hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
        >
          <span>🚪</span>
          Logout
        </button>
      </div>

    </aside>
  );
}

export default Sidebar;