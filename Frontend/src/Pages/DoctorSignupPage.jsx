import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { registerDoctor } from "../Slices/authSlice";

const SPECIALIZATIONS = [
  "Orthopedic",
  "Cardiologist",
  "Dermatologist",
  "Pediatrician",
  "Neurologist",
  "ENT Specialist",
  "General Physician",
];

const DoctorSignupPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    specialization: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    hospital: "",
    experience: "",
    availableTime: "",
    address: "",
    fee: "",
    bio: "",
    languages: "",
  });

  const [passwordError, setPasswordError] = useState("");

  const { registerDoctorLoading, registerDoctorError, registerDoctorSuccess } =
    useSelector((state) => state.auth);

  useEffect(() => {
    if (registerDoctorSuccess) navigate("/login");
  }, [registerDoctorSuccess, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (e.target.name === "password" || e.target.name === "confirmPassword") {
      setPasswordError("");
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setPasswordError("");
    if (formData.password !== formData.confirmPassword) {
      setPasswordError("Passwords do not match");
      return;
    }
    dispatch(
      registerDoctor({
        name: formData.name,
        specialization: formData.specialization,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
        hospital: formData.hospital,
        experience: Number(formData.experience),
        availableTime: formData.availableTime
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        address: formData.address,
        fee: Number(formData.fee),
        bio: formData.bio,
        languages: formData.languages
          .split(",")
          .map((l) => l.trim())
          .filter(Boolean),
      })
    );
  };

  const inputClass =
    "w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-lg text-gray-900 dark:text-white text-sm placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-700 focus:border-transparent transition";

  const selectClass =
    "w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-lg text-gray-700 dark:text-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-700 focus:border-transparent transition";

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-950 flex items-center justify-center px-4 py-10 transition-colors">
      <div className="w-full max-w-2xl">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-violet-700 flex items-center justify-center text-white text-2xl font-bold shadow-md mx-auto">
            ♥
          </div>
          <h1 className="mt-4 text-2xl font-bold text-gray-900 dark:text-white">Doctor Registration</h1>
          <p className="mt-1 text-gray-500 dark:text-gray-400 text-sm">
            Submit your details. Join Medi<span className="text-violet-600 dark:text-violet-400 font-bold">Q</span> network upon admin approval.
          </p>
        </div>

        {/* Card */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-8">
          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Section: Account Info */}
            <div>
              <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-4">
                Account Information
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Full Name</label>
                  <input type="text" name="name" placeholder="Dr. John Doe" value={formData.name} onChange={handleChange} required className={inputClass} />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Email Address</label>
                  <input type="email" name="email" placeholder="doctor@example.com" value={formData.email} onChange={handleChange} required className={inputClass} />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Phone Number</label>
                  <input type="text" name="phone" placeholder="+91 9876543210" value={formData.phone} onChange={handleChange} className={inputClass} />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Password</label>
                  <input type="password" name="password" placeholder="Create password" value={formData.password} onChange={handleChange} required className={inputClass} />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Confirm Password</label>
                  <input type="password" name="confirmPassword" placeholder="Repeat password" value={formData.confirmPassword} onChange={handleChange} required className={inputClass} />
                </div>
              </div>
            </div>

            {/* Section: Professional Info */}
            <div>
              <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-4">
                Professional Details
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Specialization</label>
                  <select name="specialization" value={formData.specialization} onChange={handleChange} required className={selectClass}>
                    <option value="" disabled>Select Specialization</option>
                    {SPECIALIZATIONS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Experience (years)</label>
                  <input type="number" name="experience" placeholder="e.g. 5" value={formData.experience} onChange={handleChange} className={inputClass} />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Hospital / Clinic</label>
                  <input type="text" name="hospital" placeholder="Apollo Hospital" value={formData.hospital} onChange={handleChange} className={inputClass} />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Consultation Fee (₹)</label>
                  <input type="number" name="fee" placeholder="e.g. 500" value={formData.fee} onChange={handleChange} className={inputClass} />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Address</label>
                  <input type="text" name="address" placeholder="Clinic address" value={formData.address} onChange={handleChange} className={inputClass} />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Available Time Slots
                    <span className="ml-1 font-normal text-gray-400 dark:text-gray-500">(comma-separated, e.g. 09:00-13:00, 14:00-17:00)</span>
                  </label>
                  <input type="text" name="availableTime" placeholder="09:00-13:00, 14:00-17:00" value={formData.availableTime} onChange={handleChange} className={inputClass} />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Languages Spoken
                    <span className="ml-1 font-normal text-gray-400 dark:text-gray-500">(comma-separated)</span>
                  </label>
                  <input type="text" name="languages" placeholder="English, Hindi, Kannada" value={formData.languages} onChange={handleChange} className={inputClass} />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">About / Bio</label>
                  <textarea
                    name="bio"
                    placeholder="Tell patients about your expertise, approach, and experience..."
                    value={formData.bio}
                    onChange={handleChange}
                    rows={4}
                    className={`${inputClass} resize-none`}
                  />
                </div>
              </div>
            </div>

            {/* Errors */}
            {passwordError && (
              <div className="px-4 py-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-lg text-red-600 dark:text-red-400 text-sm">
                {passwordError}
              </div>
            )}
            {registerDoctorError && (
              <div className="px-4 py-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-lg text-red-600 dark:text-red-400 text-sm">
                {registerDoctorError.error || registerDoctorError.message || registerDoctorError}
              </div>
            )}

            {/* Info note */}
            <div className="px-4 py-3 bg-violet-50 dark:bg-violet-950/50 border border-violet-200 dark:border-violet-900 rounded-lg text-violet-700 dark:text-violet-300 text-sm flex items-start gap-2">
              <span>ℹ️</span>
              <span>Your registration will be reviewed by our admin team before approval. You'll be notified once approved.</span>
            </div>

            <button
              type="submit"
              disabled={registerDoctorLoading}
              className="w-full py-2.5 bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-700 text-white rounded-lg font-semibold disabled:opacity-60 transition-colors shadow-sm cursor-pointer"
            >
              {registerDoctorLoading ? "Submitting..." : "Submit Registration"}
            </button>

          </form>
        </div>

        <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-6">
          Already registered?{" "}
          <Link to="/login" className="text-violet-700 dark:text-violet-400 font-semibold hover:underline">
            Sign in
          </Link>
        </p>

      </div>
    </div>
  );
};

export default DoctorSignupPage;