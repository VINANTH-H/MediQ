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

  return (
    <aside className="w-64 min-h-screen border-r p-6 flex flex-col">

      <h2 className="text-2xl font-bold mb-8">
        Book-My-Doc
      </h2>

      <nav className="flex flex-col gap-3">

        <Link to="/user/chat">
          Chat
        </Link>

        <Link to="/user/doctors">
          Doctors
        </Link>

        <Link to="/user/appointments">
          My Appointments
        </Link>

        <Link to="/user/profile">
          Profile
        </Link>

      </nav>

      {/* Logout Button */}
      <div className="mt-auto pt-6 border-t mt-6">
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 text-red-500 hover:bg-red-50 rounded-lg font-medium transition"
        >
          Logout
        </button>
      </div>

    </aside>
  );
}

export default Sidebar;