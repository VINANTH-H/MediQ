import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { registerUser } from "../Slices/authSlice";
import { useNavigate, Link } from "react-router-dom";

const UserSignupPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phno: "",
    password: "",
    confirmPassword: "",
    age: "",
    gender: "",
    bloodGroup: "",
  });

  const [passwordError, setPasswordError] = useState("");

  const { registerLoading, registerError, registerSuccess } = useSelector(
    (state) => state.auth
  );

  useEffect(() => {
    if (registerSuccess) navigate("/login");
  }, [registerSuccess, navigate]);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setPasswordError("Passwords do not match");
      return;
    }
    setPasswordError("");
    dispatch(
      registerUser({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        phno: formData.phno,
        age: formData.age,
        gender: formData.gender,
        bloodGroup: formData.bloodGroup,
      })
    );
  };

  const inputClass =
    "w-full px-4 py-2.5 border border-gray-200 rounded-lg text-gray-900 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-700 focus:border-transparent transition";

  const selectClass =
    "w-full px-4 py-2.5 border border-gray-200 rounded-lg text-gray-700 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-violet-700 focus:border-transparent transition";

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-lg">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-violet-700 flex items-center justify-center text-white text-2xl font-bold shadow-md mx-auto">
            ♥
          </div>
          <h1 className="mt-4 text-2xl font-bold text-gray-900">Create your account</h1>
          <p className="mt-1 text-gray-500 text-sm">Join MediQ to access healthcare, anytime.</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
          <form onSubmit={handleSubmit} className="space-y-4">

            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Full Name</label>
                <input type="text" name="name" placeholder="John Doe" value={formData.name} onChange={handleChange} required className={inputClass} />
              </div>

              <div className="col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email Address</label>
                <input type="email" name="email" placeholder="you@example.com" value={formData.email} onChange={handleChange} required className={inputClass} />
              </div>

              <div className="col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Phone Number</label>
                <input type="text" name="phno" placeholder="+91 9876543210" value={formData.phno} onChange={handleChange} className={inputClass} />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password</label>
                <input type="password" name="password" placeholder="Create password" value={formData.password} onChange={handleChange} required className={inputClass} />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Confirm Password</label>
                <input type="password" name="confirmPassword" placeholder="Repeat password" value={formData.confirmPassword} onChange={handleChange} required className={inputClass} />
              </div>
            </div>

            {/* Divider */}
            <div className="pt-1 pb-1">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Health Info (Optional)</p>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Age</label>
                <input type="number" name="age" placeholder="25" value={formData.age} onChange={handleChange} className={inputClass} />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Gender</label>
                <select name="gender" value={formData.gender} onChange={handleChange} className={selectClass}>
                  <option value="">Select</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Blood Group</label>
                <select name="bloodGroup" value={formData.bloodGroup} onChange={handleChange} className={selectClass}>
                  <option value="">Select</option>
                  {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map((bg) => (
                    <option key={bg} value={bg}>{bg}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Errors */}
            {passwordError && (
              <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                {passwordError}
              </div>
            )}
            {registerError && (
              <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                {registerError.error || registerError.message || registerError}
              </div>
            )}

            <button
              type="submit"
              disabled={registerLoading}
              className="w-full py-2.5 bg-violet-700 text-white rounded-lg font-semibold hover:bg-violet-800 disabled:opacity-60 transition-colors shadow-sm mt-2"
            >
              {registerLoading ? "Creating Account..." : "Create Account"}
            </button>

          </form>
        </div>

        <p className="text-center text-sm text-gray-500 mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-violet-700 font-semibold hover:underline">
            Sign in
          </Link>
        </p>

      </div>
    </div>
  );
};

export default UserSignupPage;