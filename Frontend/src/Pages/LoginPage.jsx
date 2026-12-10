import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { loginUser } from "../Slices/authSlice";

const ADMIN_DEMO_CREDENTIALS = {
  email: "admin@bookmydoc.com",
  password: "admin123",
};

const LoginPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({ email: "", password: "" });

  const { loginLoading, loginError, isAuthenticated, role } = useSelector(
    (state) => state.auth
  );

  useEffect(() => {
    if (isAuthenticated && role === "user") navigate("/user/chat");
  }, [isAuthenticated, role, navigate]);

  useEffect(() => {
    if (isAuthenticated && role === "doctor") navigate("/doctor/dashboard");
  }, [isAuthenticated, role, navigate]);

  useEffect(() => {
    if (isAuthenticated && role === "admin") navigate("/admin/dashboard");
  }, [isAuthenticated, role, navigate]);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(loginUser({ email: formData.email, password: formData.password }));
  };

  const handleAdminLogin = () => {
    setFormData(ADMIN_DEMO_CREDENTIALS);
    dispatch(loginUser(ADMIN_DEMO_CREDENTIALS));
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-950 flex items-center justify-center px-4 transition-colors">
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-violet-700 flex items-center justify-center text-white text-2xl font-bold shadow-md mx-auto">
            ♥
          </div>
          <h1 className="mt-4 text-2xl font-bold text-gray-900 dark:text-white">Welcome back</h1>
          <p className="mt-1 text-gray-500 dark:text-gray-400 text-sm">
            Sign in to your Medi<span className="text-violet-600 dark:text-violet-400 font-bold">Q</span> account
          </p>
        </div>

        {/* Card */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-8">
          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                required
                className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-lg text-gray-900 dark:text-white text-sm placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-700 focus:border-transparent transition"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Password
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                required
                className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-lg text-gray-900 dark:text-white text-sm placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-700 focus:border-transparent transition"
              />
            </div>

            {loginError && (
              <div className="px-4 py-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-lg text-red-600 dark:text-red-400 text-sm">
                {loginError.error || loginError.message || loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full py-2.5 bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-700 text-white rounded-lg font-semibold disabled:opacity-60 transition-colors shadow-sm mt-1 cursor-pointer"
            >
              {loginLoading ? "Signing in..." : "Sign In"}
            </button>

          </form>

          {/* Admin Demo Login */}
          <div className="mt-6 pt-5 border-t border-gray-200 dark:border-gray-800">
            <button
              type="button"
              onClick={handleAdminLogin}
              disabled={loginLoading}
              className="w-full py-2.5 border border-violet-300 dark:border-violet-700 bg-violet-50 hover:bg-violet-100 dark:bg-violet-950/40 dark:hover:bg-violet-900/50 text-violet-700 dark:text-violet-300 rounded-lg font-semibold text-sm disabled:opacity-60 transition-colors cursor-pointer"
            >
              Login as Admin
            </button>

            <div className="mt-3 px-3.5 py-2.5 rounded-lg bg-gray-50 dark:bg-gray-800/70 border border-gray-200 dark:border-gray-700 text-xs text-gray-600 dark:text-gray-300 space-y-1">
              <p className="font-semibold text-gray-700 dark:text-gray-200">Admin Credentials</p>
              <p>
                Email: <span className="font-mono select-all">{ADMIN_DEMO_CREDENTIALS.email}</span>
              </p>
              <p>
                Password: <span className="font-mono select-all">{ADMIN_DEMO_CREDENTIALS.password}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Footer links */}
        <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-6">
          Don't have an account?{" "}
          <Link to="/signup" className="text-violet-700 dark:text-violet-400 font-semibold hover:underline">
            Sign up
          </Link>
        </p>

      </div>
    </div>
  );
};

export default LoginPage;