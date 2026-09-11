import { Link, Outlet } from "react-router-dom";
import { useDispatch } from "react-redux";
import { logout } from "../Slices/authSlice";

const DoctorLayout = () => {
    const dispatch = useDispatch()
  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r p-6 flex flex-col">
        {/* Logo */}
        <h1 className="text-2xl font-bold text-blue-600 mb-10">Medi-Q</h1>

        {/* Navigation */}
        <nav className="flex flex-col gap-3">
          <Link
            to="/doctor/dashboard"
            className="px-4 py-3 rounded-lg hover:bg-blue-50"
          >
            📊 Dashboard
          </Link>

          <Link
            to="/doctor/profile"
            className="px-4 py-3 rounded-lg hover:bg-blue-50"
          >
            👤 My Profile
          </Link>

          <Link
            to="/doctor/leave"
            className="px-4 py-3 rounded-lg hover:bg-red-50"
          >
            🗓️ Leave Management
          </Link>
        </nav>

        {/* Logout */}
        <button
          onClick={() => dispatch(logout())}
          className="mt-auto px-4 py-3 text-left rounded-lg hover:bg-red-50"
        >
          🚪 Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8">
        <Outlet />
      </main>
    </div>
  );
};

export default DoctorLayout;
