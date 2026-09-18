import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import api from "../../api/axios";
import { updateAuthUser } from "../../Slices/authSlice";

export default function DoctorProfile() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    specialization: "",
    phone: "",
    hospital: "",
    experience: "",
    fee: "",
    address: "",
    bio: "",
    languages: "",
    availableTime: "",
  });

  useEffect(() => {
    const fetchDoctorProfile = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/doctors/${user._id}`);
        const data = response.data.doctor;
        setDoctor(data);
        setFormData({
          name: data.name || "",
          email: data.email || "",
          specialization: data.specialization || "",
          phone: data.phone || "",
          hospital: data.hospital || "",
          experience: data.experience !== undefined ? String(data.experience) : "",
          fee: data.fee !== undefined ? String(data.fee) : "500",
          address: data.address || "",
          bio: data.bio || "",
          languages: Array.isArray(data.languages) ? data.languages.join(", ") : data.languages || "",
          availableTime: Array.isArray(data.availableTime) ? data.availableTime.join(", ") : data.availableTime || "",
        });
      } catch (err) {
        setError(err.response?.data?.error || "Failed to load doctor profile");
      } finally {
        setLoading(false);
      }
    };

    if (user?._id) {
      fetchDoctorProfile();
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError(null);
    setSuccessMessage("");
  };

  const isFormChanged = () => {
    if (!doctor) return false;
    const initialLanguages = Array.isArray(doctor.languages) ? doctor.languages.join(", ") : doctor.languages || "";
    const initialAvailable = Array.isArray(doctor.availableTime) ? doctor.availableTime.join(", ") : doctor.availableTime || "";

    return (
      (formData.name || "").trim() !== (doctor.name || "").trim() ||
      (formData.specialization || "").trim() !== (doctor.specialization || "").trim() ||
      (formData.phone || "").trim() !== (doctor.phone || "").trim() ||
      (formData.hospital || "").trim() !== (doctor.hospital || "").trim() ||
      String(formData.experience || "").trim() !== String(doctor.experience || "").trim() ||
      String(formData.fee || "").trim() !== String(doctor.fee || "").trim() ||
      (formData.address || "").trim() !== (doctor.address || "").trim() ||
      (formData.bio || "").trim() !== (doctor.bio || "").trim() ||
      formData.languages.trim() !== initialLanguages.trim() ||
      formData.availableTime.trim() !== initialAvailable.trim()
    );
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccessMessage("");

    try {
      const payload = {
        name: formData.name,
        specialization: formData.specialization,
        phone: formData.phone,
        hospital: formData.hospital,
        experience: formData.experience ? Number(formData.experience) : 0,
        fee: formData.fee ? Number(formData.fee) : 500,
        address: formData.address,
        bio: formData.bio,
        languages: formData.languages
          ? formData.languages.split(",").map((l) => l.trim()).filter(Boolean)
          : [],
        availableTime: formData.availableTime
          ? formData.availableTime.split(",").map((t) => t.trim()).filter(Boolean)
          : [],
      };

      const response = await api.patch("/doctors/profile", payload);
      const updatedDoctor = response.data.doctor;
      setDoctor(updatedDoctor);
      setFormData({
        name: updatedDoctor.name || "",
        email: updatedDoctor.email || "",
        specialization: updatedDoctor.specialization || "",
        phone: updatedDoctor.phone || "",
        hospital: updatedDoctor.hospital || "",
        experience: updatedDoctor.experience !== undefined ? String(updatedDoctor.experience) : "",
        fee: updatedDoctor.fee !== undefined ? String(updatedDoctor.fee) : "500",
        address: updatedDoctor.address || "",
        bio: updatedDoctor.bio || "",
        languages: Array.isArray(updatedDoctor.languages) ? updatedDoctor.languages.join(", ") : updatedDoctor.languages || "",
        availableTime: Array.isArray(updatedDoctor.availableTime) ? updatedDoctor.availableTime.join(", ") : updatedDoctor.availableTime || "",
      });

      // Sync auth state if name changed
      if (updatedDoctor.name) {
        dispatch(updateAuthUser({ name: updatedDoctor.name }));
      }

      setSuccessMessage("Doctor profile updated successfully!");
      setTimeout(() => setSuccessMessage(""), 4000);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="w-10 h-10 border-4 border-violet-100 border-t-violet-700 rounded-full animate-spin mb-4"></div>
        <p className="text-gray-500 font-medium text-sm">Loading your profile...</p>
      </div>
    );
  }

  const doctorName = doctor?.name?.startsWith("Dr.") ? doctor.name : `Dr. ${doctor?.name || "Doctor"}`;

  return (
    <div className="max-w-4xl mx-auto px-4 py-4">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Doctor Profile</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Manage your clinic information, consultation fees, and working hours.
        </p>
      </div>

      {/* Profile Header Banner */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden shadow-xs mb-8">
        <div className="h-28 bg-gradient-to-r from-violet-700 to-purple-800"></div>
        <div className="px-6 sm:px-8 pb-6 relative">
          {/* Avatar */}
          <div className="w-24 h-24 rounded-2xl border-4 border-white dark:border-gray-900 bg-violet-100 dark:bg-violet-950/70 text-violet-700 dark:text-violet-300 text-3xl font-black flex items-center justify-center shadow-md absolute -top-12">
            {doctor?.name ? doctor.name.charAt(0).toUpperCase() : "👨‍⚕️"}
          </div>

          <div className="pt-14 sm:pt-4 sm:ml-28 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">{doctorName}</h2>
                <span className="px-2.5 py-0.5 bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 text-xs font-bold rounded-full border border-violet-200 dark:border-violet-900">
                  {doctor?.specialization || "Doctor"}
                </span>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{doctor?.email}</p>
            </div>

            {/* Rating badge */}
            <div className="flex items-center gap-2">
              <div className="bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-900 px-3 py-1.5 rounded-xl flex items-center gap-1.5 shadow-xs">
                <span className="text-amber-500 font-bold">★</span>
                <span className="text-sm font-bold text-amber-800 dark:text-amber-300">{doctor?.rating || 4.5}</span>
                {doctor?.totalReviews > 0 && (
                  <span className="text-xs text-amber-600 dark:text-amber-400 font-medium">({doctor.totalReviews} reviews)</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Notifications */}
      {successMessage && (
        <div className="mb-6 p-4 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300 rounded-xl text-sm font-medium flex items-center justify-between shadow-xs animate-fade-in">
          <div className="flex items-center gap-2">
            <span className="text-emerald-600 dark:text-emerald-400 font-bold">✓</span>
            <span>{successMessage}</span>
          </div>
          <button
            onClick={() => setSuccessMessage("")}
            className="text-emerald-700 dark:text-emerald-400 hover:text-emerald-900 dark:hover:text-emerald-200 text-xs font-bold cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {error && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 rounded-xl text-sm font-medium flex items-center gap-2">
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      )}

      {/* Form Card */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 sm:p-8 shadow-xs">
        <form onSubmit={handleSave} className="space-y-6">
          {/* Section 1: Basic Information */}
          <div className="border-b border-gray-100 dark:border-gray-800 pb-6">
            <h3 className="text-base font-bold text-gray-900 dark:text-white mb-4">Doctor Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="Dr. John Doe"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-violet-700 focus:border-transparent transition-all placeholder-gray-400 dark:placeholder-gray-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">
                  Email Address <span className="text-gray-400 font-normal lowercase">(read-only)</span>
                </label>
                <input
                  type="email"
                  value={formData.email}
                  disabled
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 text-gray-500 dark:text-gray-400 text-sm cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">
                  Specialization
                </label>
                <input
                  type="text"
                  name="specialization"
                  value={formData.specialization}
                  onChange={handleChange}
                  required
                  placeholder="e.g. Cardiologist"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-violet-700 focus:border-transparent transition-all placeholder-gray-400 dark:placeholder-gray-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">
                  Contact Phone
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="9876543210"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-violet-700 focus:border-transparent transition-all placeholder-gray-400 dark:placeholder-gray-500"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Hospital & Practice Details */}
          <div className="border-b border-gray-100 dark:border-gray-800 pb-6">
            <h3 className="text-base font-bold text-gray-900 dark:text-white mb-4">Clinic & Practice Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">
                  Hospital / Clinic Name
                </label>
                <input
                  type="text"
                  name="hospital"
                  value={formData.hospital}
                  onChange={handleChange}
                  placeholder="City Health Hospital"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-violet-700 focus:border-transparent transition-all placeholder-gray-400 dark:placeholder-gray-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">
                  Experience (Years)
                </label>
                <input
                  type="number"
                  name="experience"
                  value={formData.experience}
                  onChange={handleChange}
                  min="0"
                  placeholder="10"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-violet-700 focus:border-transparent transition-all placeholder-gray-400 dark:placeholder-gray-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">
                  Consultation Fee (₹)
                </label>
                <input
                  type="number"
                  name="fee"
                  value={formData.fee}
                  onChange={handleChange}
                  min="0"
                  required
                  placeholder="500"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-violet-700 focus:border-transparent transition-all placeholder-gray-400 dark:placeholder-gray-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">
                  Clinic Address
                </label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Main Wing, Hospital Road"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-violet-700 focus:border-transparent transition-all placeholder-gray-400 dark:placeholder-gray-500"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Biography, Languages & Working Hours */}
          <div className="border-b border-gray-100 dark:border-gray-800 pb-6 space-y-5">
            <h3 className="text-base font-bold text-gray-900 dark:text-white">Bio, Languages & Availability</h3>

            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">
                About / Biography
              </label>
              <textarea
                name="bio"
                rows={3}
                value={formData.bio}
                onChange={handleChange}
                placeholder="Share your medical background, specializations, and patient care philosophy..."
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-violet-700 focus:border-transparent transition-all resize-none placeholder-gray-400 dark:placeholder-gray-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">
                  Languages Spoken <span className="text-gray-400 font-normal lowercase">(comma separated)</span>
                </label>
                <input
                  type="text"
                  name="languages"
                  value={formData.languages}
                  onChange={handleChange}
                  placeholder="English, Hindi, Kannada"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-violet-700 focus:border-transparent transition-all placeholder-gray-400 dark:placeholder-gray-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">
                  Working Hours / Slots <span className="text-gray-400 font-normal lowercase">(e.g. 09:00-12:00, 14:00-18:00)</span>
                </label>
                <input
                  type="text"
                  name="availableTime"
                  value={formData.availableTime}
                  onChange={handleChange}
                  placeholder="09:00-12:00, 14:00-18:00"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-violet-700 focus:border-transparent transition-all placeholder-gray-400 dark:placeholder-gray-500"
                />
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-2 flex items-center justify-between">
            <p className="text-xs text-gray-400 dark:text-gray-500">
              {isFormChanged() ? "• Unsaved changes detected" : "All changes saved"}
            </p>

            <button
              type="submit"
              disabled={!isFormChanged() || saving}
              className={`px-6 py-2.5 font-bold rounded-xl text-sm transition-all flex items-center gap-2 shadow-xs ${
                !isFormChanged() || saving
                  ? "bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-600 border border-gray-200 dark:border-gray-700 cursor-not-allowed"
                  : "bg-violet-700 text-white hover:bg-violet-800 cursor-pointer hover:shadow-sm"
              }`}
            >
              {saving ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"></div>
                  <span>Saving Profile...</span>
                </>
              ) : (
                <span>Save Changes</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
