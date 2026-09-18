import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchUserProfile, updateUserProfile, resetUpdateState } from "../../Slices/userSlice";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];
const GENDERS = ["Male", "Female", "Other"];

const UserProfile = () => {
  const dispatch = useDispatch();
  const { profile, loading, error, updateLoading, updateError, updateSuccess } = useSelector(
    (state) => state.user
  );

  const [formData, setFormData] = useState({
    name: "",
    phno: "",
    age: "",
    gender: "",
    bloodGroup: "",
    oldPassword: "",
    newPassword: "",
  });

  const [passwordError, setPasswordError] = useState("");

  useEffect(() => {
    dispatch(fetchUserProfile());
    return () => {
      dispatch(resetUpdateState());
    };
  }, [dispatch]);

  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.name || "",
        phno: profile.phno || "",
        age: profile.age || "",
        gender: profile.gender || "",
        bloodGroup: profile.bloodGroup || "",
        oldPassword: "",
        newPassword: "",
      });
    }
  }, [profile]);

  useEffect(() => {
    if (updateSuccess) {
      const timer = setTimeout(() => {
        dispatch(resetUpdateState());
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [updateSuccess, dispatch]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setPasswordError("");
    if (updateError || updateSuccess) {
      dispatch(resetUpdateState());
    }
  };

  const isFormChanged = () => {
    if (!profile) return false;
    const isProfileChanged =
      (formData.name || "").trim() !== (profile.name || "").trim() ||
      (formData.phno || "").trim() !== (profile.phno || "").trim() ||
      String(formData.age || "").trim() !== String(profile.age || "").trim() ||
      (formData.gender || "") !== (profile.gender || "") ||
      (formData.bloodGroup || "") !== (profile.bloodGroup || "");

    const isPasswordEntered =
      (formData.oldPassword && formData.oldPassword.trim().length > 0) ||
      (formData.newPassword && formData.newPassword.trim().length > 0);

    return isProfileChanged || isPasswordEntered;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setPasswordError("");

    if (formData.newPassword && formData.newPassword.trim().length > 0) {
      if (!formData.oldPassword) {
        setPasswordError("Please enter your current password to set a new one.");
        return;
      }
      if (formData.newPassword.length < 6) {
        setPasswordError("New password must be at least 6 characters.");
        return;
      }
    }

    const updateData = {
      name: formData.name,
      phno: formData.phno,
      age: formData.age ? Number(formData.age) : undefined,
      gender: formData.gender,
      bloodGroup: formData.bloodGroup,
    };

    if (formData.newPassword && formData.newPassword.trim().length > 0) {
      updateData.oldPassword = formData.oldPassword;
      updateData.newPassword = formData.newPassword;
    }

    dispatch(updateUserProfile(updateData)).then((res) => {
      if (!res.error && formData.newPassword) {
        setFormData((prev) => ({ ...prev, oldPassword: "", newPassword: "" }));
      }
    });
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="w-10 h-10 border-4 border-violet-100 border-t-violet-700 rounded-full animate-spin mb-4"></div>
        <p className="text-gray-500 font-medium text-sm">Loading your profile...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Patient Profile</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Manage your personal details, health vitals, and account password.
        </p>
      </div>

      {/* Profile Header Banner */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden shadow-xs mb-8">
        <div className="h-28 bg-gradient-to-r from-violet-700 to-purple-800"></div>
        <div className="px-6 sm:px-8 pb-6 relative">
          {/* Avatar */}
          <div className="w-24 h-24 rounded-2xl border-4 border-white dark:border-gray-900 bg-violet-100 dark:bg-violet-950/60 text-violet-700 dark:text-violet-400 text-3xl font-black flex items-center justify-center shadow-md absolute -top-12">
            {profile?.name ? profile.name.charAt(0).toUpperCase() : "U"}
          </div>

          <div className="pt-14 sm:pt-4 sm:ml-28 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                  {profile?.name || "Patient"}
                </h2>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{profile?.email}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Notifications */}
      {updateSuccess && (
        <div className="mb-6 p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 rounded-xl text-sm font-medium flex items-center justify-between shadow-xs animate-fade-in">
          <div className="flex items-center gap-2">
            <span className="text-emerald-600 dark:text-emerald-400 font-bold">✓</span>
            <span>Profile information updated successfully!</span>
          </div>
          <button
            onClick={() => dispatch(resetUpdateState())}
            className="text-emerald-700 dark:text-emerald-400 hover:text-emerald-900 dark:hover:text-emerald-200 text-xs font-bold cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {error && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded-xl text-sm font-medium flex items-center gap-2">
          <span>⚠️</span>
          <span>{error.error || error.message || "Failed to load profile"}</span>
        </div>
      )}

      {updateError && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded-xl text-sm font-medium flex items-center gap-2">
          <span>⚠️</span>
          <span>{updateError.error || updateError.message || "Failed to update profile"}</span>
        </div>
      )}

      {passwordError && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded-xl text-sm font-medium flex items-center gap-2">
          <span>⚠️</span>
          <span>{passwordError}</span>
        </div>
      )}

      {/* Unified Personal, Medical & Password Details Form */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 sm:p-8 shadow-xs">
        <div className="border-b border-gray-100 dark:border-gray-800 pb-4 mb-6">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">Personal & Medical Details</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            Update your profile details and health information.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Full Name & Email */}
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
                placeholder="John Doe"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 text-sm focus:outline-hidden focus:ring-2 focus:ring-violet-700 focus:border-transparent transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">
                Email Address <span className="text-gray-400 dark:text-gray-500 font-normal lowercase">(read-only)</span>
              </label>
              <input
                type="email"
                value={profile?.email || ""}
                disabled
                className="w-full px-4 py-2.5 rounded-xl border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 text-gray-500 dark:text-gray-400 text-sm cursor-not-allowed"
              />
            </div>
          </div>

          {/* Phone & Age */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">
                Phone Number
              </label>
              <input
                type="tel"
                name="phno"
                value={formData.phno}
                onChange={handleChange}
                required
                placeholder="9876543210"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 text-sm focus:outline-hidden focus:ring-2 focus:ring-violet-700 focus:border-transparent transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">
                Age (Years)
              </label>
              <input
                type="number"
                name="age"
                value={formData.age}
                onChange={handleChange}
                min="1"
                max="120"
                placeholder="e.g. 28"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 text-sm focus:outline-hidden focus:ring-2 focus:ring-violet-700 focus:border-transparent transition-all"
              />
            </div>
          </div>

          {/* Gender */}
          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">
              Gender
            </label>
            <div className="flex flex-wrap gap-2">
              {GENDERS.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setFormData({ ...formData, gender: g })}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    formData.gender === g
                      ? "bg-violet-700 dark:bg-violet-600 text-white shadow-xs"
                      : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          {/* Blood Group */}
          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">
              Blood Group
            </label>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
              {BLOOD_GROUPS.map((bg) => (
                <button
                  key={bg}
                  type="button"
                  onClick={() => setFormData({ ...formData, bloodGroup: bg })}
                  className={`py-2 rounded-xl text-xs font-bold transition-all text-center cursor-pointer ${
                    formData.bloodGroup === bg
                      ? "bg-red-600 dark:bg-red-600 text-white shadow-xs"
                      : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
                  }`}
                >
                  {bg}
                </button>
              ))}
            </div>
          </div>

          {/* Password Change Section */}
          <div className="pt-6 border-t border-gray-100 dark:border-gray-800">
            <div className="mb-4">
              <h4 className="text-sm font-bold text-gray-900 dark:text-white">Change Password (Optional)</h4>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Leave blank if you do not wish to change your password.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  Current Password
                </label>
                <input
                  type="password"
                  name="oldPassword"
                  value={formData.oldPassword}
                  onChange={handleChange}
                  placeholder="Enter current password"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 text-sm focus:outline-hidden focus:ring-2 focus:ring-violet-700 focus:border-transparent transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  New Password
                </label>
                <input
                  type="password"
                  name="newPassword"
                  value={formData.newPassword}
                  onChange={handleChange}
                  placeholder="Enter new password (min. 6 characters)"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 text-sm focus:outline-hidden focus:ring-2 focus:ring-violet-700 focus:border-transparent transition-all"
                />
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-4 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
            <p className="text-xs text-gray-400 dark:text-gray-500">
              {isFormChanged() ? "• Unsaved changes detected" : "All changes saved"}
            </p>

            <button
              type="submit"
              disabled={!isFormChanged() || updateLoading}
              className={`px-6 py-2.5 font-bold rounded-xl text-sm transition-all flex items-center gap-2 shadow-xs ${
                !isFormChanged() || updateLoading
                  ? "bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-500 border border-gray-200 dark:border-gray-700 cursor-not-allowed"
                  : "bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-700 text-white cursor-pointer hover:shadow-sm"
              }`}
            >
              {updateLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>Saving Changes...</span>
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
};

export default UserProfile;
