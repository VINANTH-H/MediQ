import { useNavigate, Link } from "react-router-dom";

const SignupPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-violet-700 flex items-center justify-center text-white text-2xl font-bold shadow-md mx-auto">
            ♥
          </div>
          <h1 className="mt-4 text-2xl font-bold text-gray-900">Create an Account</h1>
          <p className="mt-1 text-gray-500 text-sm">Choose how you'd like to join MediQ</p>
        </div>

        {/* Role Selection Cards */}
        <div className="space-y-4">

          {/* Patient Card */}
          <button
            onClick={() => navigate("/user/signup")}
            className="w-full bg-white border border-gray-200 rounded-2xl p-6 text-left hover:border-violet-400 hover:shadow-md transition-all group"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-violet-50 flex items-center justify-center text-2xl group-hover:bg-violet-100 transition-colors">
                🧑‍💼
              </div>
              <div>
                <p className="font-semibold text-gray-900 text-base">Register as Patient</p>
                <p className="text-sm text-gray-500 mt-0.5">Book appointments & consult doctors</p>
              </div>
              <span className="ml-auto text-gray-400 group-hover:text-violet-700 transition-colors text-lg">→</span>
            </div>
          </button>

          {/* Doctor Card */}
          <button
            onClick={() => navigate("/doctor/signup")}
            className="w-full bg-white border border-gray-200 rounded-2xl p-6 text-left hover:border-violet-400 hover:shadow-md transition-all group"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-violet-50 flex items-center justify-center text-2xl group-hover:bg-violet-100 transition-colors">
                👨‍⚕️
              </div>
              <div>
                <p className="font-semibold text-gray-900 text-base">Register as Doctor</p>
                <p className="text-sm text-gray-500 mt-0.5">Join our network and manage patients</p>
              </div>
              <span className="ml-auto text-gray-400 group-hover:text-violet-700 transition-colors text-lg">→</span>
            </div>
          </button>

        </div>

        <p className="text-center text-sm text-gray-500 mt-8">
          Already have an account?{" "}
          <Link to="/login" className="text-violet-700 font-semibold hover:underline">
            Sign in
          </Link>
        </p>

      </div>
    </div>
  );
};

export default SignupPage;