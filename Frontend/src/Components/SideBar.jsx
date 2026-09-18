import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { logout } from '../Slices/authSlice';

function Sidebar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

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
    <aside className="w-64 min-h-screen bg-white border-r border-gray-200 flex flex-col">

      {/* Logo */}
      <div className="px-6 py-5 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-violet-700 flex items-center justify-center text-white text-lg font-bold shadow-sm">
            ♥
          </div>
          <span className="text-lg font-bold text-gray-900">
            Medi<span className="text-violet-700">Q</span>
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-1 px-3 py-4 flex-1">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 mb-2">Menu</p>
        {navLinks.map(({ to, label, icon }) => (
          <Link
            key={to}
            to={to}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-700 font-medium text-sm hover:bg-violet-50 hover:text-violet-700 transition-colors"
          >
            <span className="text-base">{icon}</span>
            {label}
          </Link>
        ))}
      </nav>

      {/* Logout */}
      <div className="px-3 py-4 border-t border-gray-100">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-red-500 font-medium text-sm hover:bg-red-50 transition-colors"
        >
          <span>🚪</span>
          Logout
        </button>
      </div>

    </aside>
  );
}

export default Sidebar;