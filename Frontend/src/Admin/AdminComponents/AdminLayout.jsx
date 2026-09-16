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
    `flex items-center gap-3 px-6 py-4 rounded-r-3xl font-medium transition ${
      isActive
        ? "bg-[#f4eaea] text-[#a55b41] border-l-4 border-[#a55b41]"
        : "text-gray-600 hover:bg-gray-50 border-l-4 border-transparent"
    }`;

  return (
    <div className="min-h-screen bg-[#f9f5f0] flex">
      {/* Sidebar */}
      <aside className="w-64 bg-[#fdfaf7] border-r border-gray-200 flex flex-col pt-8 pb-6 shadow-sm z-10">
        <div className="px-8 mb-8">
          <h2 className="text-xs font-bold text-gray-400 tracking-widest uppercase">
            System Admin
          </h2>
        </div>

        <nav className="flex-1 flex flex-col gap-2 pr-6">
          <NavLink to="/admin/dashboard" className={navLinkClasses} end>
            <span>📊</span>
            Overview Stats
          </NavLink>

          <NavLink to="/admin/doctors" className={navLinkClasses}>
            <span>👨‍⚕️</span>
            Doctor Profiles
          </NavLink>

          <NavLink to="/admin/kb-rules" className={navLinkClasses}>
            <span>🧠</span>
            Knowledge Base
          </NavLink>
        </nav>

        {/* Logout */}
        <div className="px-6 mt-auto">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 text-red-500 hover:bg-red-50 rounded-xl font-medium transition"
          >
            <span>🚪</span>
            Logout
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
