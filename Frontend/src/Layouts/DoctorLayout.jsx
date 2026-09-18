import { Link, Outlet, useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import { logout } from "../Slices/authSlice";

const DoctorLayout = () => {
  const dispatch = useDispatch();
  const location = useLocation();

  const navLinks = [
    { to: "/doctor/dashboard", label: "Dashboard", icon: "📊" },
    { to: "/doctor/profile", label: "My Profile", icon: "👤" },
    { to: "/doctor/leave", label: "Leave Management", icon: "🗓️" },
  ];

  return (
    <div className="flex min-h-screen bg-gray-50">

      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col fixed h-full">

        {/* Logo */}
        <div className="px-6 py-5 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-violet-700 flex items-center justify-center text-white text-lg shadow-sm">
              ♥
            </div>
            <span className="text-lg font-bold text-gray-900">
              Medi<span className="text-violet-700">Q</span>
            </span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex flex-col gap-1 px-3 py-4 flex-1">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 mb-2">Doctor Panel</p>
          {navLinks.map(({ to, label, icon }) => {
            const isActive = location.pathname === to;
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium text-sm transition-colors ${
                  isActive
                    ? "bg-violet-50 text-violet-700 font-semibold"
                    : "text-gray-700 hover:bg-violet-50 hover:text-violet-700"
                }`}
              >
                <span className="text-base">{icon}</span>
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="px-3 py-4 border-t border-gray-100">
          <button
            onClick={() => dispatch(logout())}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-red-500 font-medium text-sm hover:bg-red-50 transition-colors"
          >
            <span>🚪</span>
            Logout
          </button>
        </div>

      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 p-8 min-h-screen">
        <Outlet />
      </main>

    </div>
  );
};

export default DoctorLayout;
