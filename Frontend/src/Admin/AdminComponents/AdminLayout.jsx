import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { logout } from "../../Slices/authSlice";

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
        ? "bg-violet-50 text-violet-700 border-l-4 border-violet-700 font-semibold shadow-xs"
        : "text-gray-600 hover:text-gray-900 hover:bg-gray-100/60 border-l-4 border-transparent"
    }`;

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col pt-7 pb-6 shadow-xs z-10 shrink-0">
        {/* Brand / Logo */}
        <div className="px-6 mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-700 flex items-center justify-center text-white shadow-sm font-black text-lg">
              M
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900 leading-tight">
                Medi<span className="text-violet-700">Q</span>
              </h2>
              <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                Admin Console
              </span>
            </div>
          </div>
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

        {/* Logout */}
        <div className="px-5 mt-auto pt-4 border-t border-gray-100">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 hover:text-red-700 rounded-xl text-sm font-semibold transition"
          >
            <span className="text-base">🚪</span>
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;

