import { useNavigate, Link } from "react-router-dom";

const SignupPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-950 flex items-center justify-center px-4 transition-colors">
      <div className="w-full max-w-sm">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-violet-700 flex items-center justify-center text-white text-2xl font-bold shadow-md mx-auto">
            ♥
          </div>
          <h1 className="mt-4 text-2xl font-bold text-gray-900 dark:text-white">Create an Account</h1>
          <p className="mt-1 text-gray-500 dark:text-gray-400 text-sm">
            Choose how you'd like to join Medi<span className="text-violet-600 dark:text-violet-400 font-bold">Q</span>
          </p>
        </div>

        {/* Role Selection Cards */}
        <div className="space-y-4">

          {/* Patient Card */}
          <button
            onClick={() => navigate("/user/signup")}
            className="w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 text-left hover:border-violet-400 dark:hover:border-violet-500 hover:shadow-md transition-all group cursor-pointer"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-violet-50 dark:bg-violet-950/50 flex items-center justify-center text-2xl group-hover:bg-violet-100 dark:group-hover:bg-violet-900/50 transition-colors">
                🧑‍💼
              </div>
              <div>
                <p className="font-semibold text-gray-900 dark:text-white text-base">Register as Patient</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Book appointments & consult doctors</p>
              </div>
              <span className="ml-auto text-gray-400 group-hover:text-violet-700 dark:group-hover:text-violet-400 transition-colors text-lg">→</span>
            </div>
          </button>

          {/* Doctor Card */}
          <button
            onClick={() => navigate("/doctor/signup")}
            className="w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 text-left hover:border-violet-400 dark:hover:border-violet-500 hover:shadow-md transition-all group cursor-pointer"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-violet-50 dark:bg-violet-950/50 flex items-center justify-center text-2xl group-hover:bg-violet-100 dark:group-hover:bg-violet-900/50 transition-colors">
                👨‍⚕️
              </div>
              <div>
                <p className="font-semibold text-gray-900 dark:text-white text-base">Register as Doctor</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Join our network and manage patients</p>
              </div>
              <span className="ml-auto text-gray-400 group-hover:text-violet-700 dark:group-hover:text-violet-400 transition-colors text-lg">→</span>
            </div>
          </button>

        </div>

        <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-8">
          Already have an account?{" "}
          <Link to="/login" className="text-violet-700 dark:text-violet-400 font-semibold hover:underline">
            Sign in
          </Link>
        </p>

      </div>
    </div>
  );
};

export default SignupPage;