import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchAllDoctors, createNewDoctor, deleteAdminDoctor } from "../../Slices/adminSlice";

const AdminDoctors = () => {
  const dispatch = useDispatch();
  const { allDoctors, loading, error } = useSelector((state) => state.admin);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    specialization: "",
    hospital: "",
    experience: "",
    slots: "",
  });

  useEffect(() => {
    dispatch(fetchAllDoctors());
  }, [dispatch]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Parse slots into an array
    const slotsArray = formData.slots
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s !== "");

    const doctorData = {
      name: formData.name,
      email: formData.email,
      password: formData.password,
      specialization: formData.specialization,
      hospital: formData.hospital,
      experience: Number(formData.experience),
      availableTime: slotsArray,
      status: "approved", // Force approved since admin is creating
    };

    const result = await dispatch(createNewDoctor(doctorData));
    if (!result.error) {
      setIsModalOpen(false);
      setFormData({
        name: "",
        email: "",
        password: "",
        specialization: "",
        hospital: "",
        experience: "",
        slots: "",
      });
    }
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to completely remove this doctor?")) {
      dispatch(deleteAdminDoctor(id));
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">
      {/* Header Area */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Doctor Registry Control</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            View, add, and manage verified healthcare practitioners across all clinical specialties.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-violet-700 hover:bg-violet-800 text-white px-5 py-2.5 rounded-xl font-semibold text-sm shadow-xs transition flex items-center justify-center gap-2 self-start sm:self-auto"
        >
          <span>👩‍⚕️</span> Add Doctor Profile
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 p-4 rounded-xl border border-red-200 dark:border-red-900 text-sm">
          {error.error || error.message || "An error occurred"}
        </div>
      )}

      {/* Main Table Card */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-xs overflow-hidden">
        {/* Table Header Info */}
        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-bold text-gray-900 dark:text-white">Verified Doctors</h2>
            <span className="bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 border border-violet-100 dark:border-violet-900 text-xs font-bold px-2.5 py-0.5 rounded-full">
              {allDoctors.length} Registered
            </span>
          </div>
        </div>

        {loading && allDoctors.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="w-10 h-10 border-4 border-violet-100 border-t-violet-700 rounded-full animate-spin mb-4"></div>
            <p className="text-gray-500 dark:text-gray-400 font-medium text-sm">Loading doctors registry...</p>
          </div>
        ) : allDoctors.length === 0 ? (
          <div className="text-center py-16 px-4">
            <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-400 flex items-center justify-center mx-auto mb-3 text-xl">
              👨‍⚕️
            </div>
            <h3 className="text-sm font-bold text-gray-900 dark:text-white">No doctors registered</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 max-w-sm mx-auto">
              Get started by adding a new doctor profile using the button above.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/70 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800 text-[11px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                  <th className="py-3.5 px-6">Doctor</th>
                  <th className="py-3.5 px-6">Specialty</th>
                  <th className="py-3.5 px-6">Hospital / Clinic</th>
                  <th className="py-3.5 px-6">Experience</th>
                  <th className="py-3.5 px-6">Consultation Slots</th>
                  <th className="py-3.5 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {allDoctors.map((doc) => (
                  <tr key={doc._id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/40 transition">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-violet-100 dark:bg-violet-950/70 text-violet-700 dark:text-violet-300 font-bold flex items-center justify-center text-sm">
                          {doc.name?.charAt(0) || "D"}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900 dark:text-white">{doc.name}</p>
                          <p className="text-xs text-gray-400 dark:text-gray-500">{doc.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 border border-violet-100 dark:border-violet-900">
                        {doc.specialization}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-600 dark:text-gray-300">
                      {doc.hospital || "N/A"}
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-600 dark:text-gray-300 font-medium">
                      {doc.experience ? `${doc.experience} Yrs` : "N/A"}
                    </td>
                    <td className="py-4 px-6">
                      {doc.availableTime && doc.availableTime.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5 max-w-xs">
                          {doc.availableTime.map((slot, idx) => (
                            <span
                              key={idx}
                              className="font-mono text-[11px] text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 px-2 py-0.5 rounded-md"
                            >
                              {slot}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400 dark:text-gray-500">None</span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => handleDelete(doc._id)}
                        className="text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/50 hover:bg-red-100 dark:hover:bg-red-900/60 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-800 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 sm:p-8">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">Add Doctor Profile</h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    Create a verified practitioner account with schedule slots.
                  </p>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="w-8 h-8 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center transition"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    placeholder="e.g. Dr. Jane Smith"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50/50 dark:bg-gray-800 focus:bg-white dark:focus:bg-gray-800 focus:ring-2 focus:ring-violet-600 focus:border-violet-600 outline-none transition text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      name="email"
                      placeholder="doctor@hospital.com"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50/50 dark:bg-gray-800 focus:bg-white dark:focus:bg-gray-800 focus:ring-2 focus:ring-violet-600 focus:border-violet-600 outline-none transition text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                      Password
                    </label>
                    <input
                      type="password"
                      name="password"
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50/50 dark:bg-gray-800 focus:bg-white dark:focus:bg-gray-800 focus:ring-2 focus:ring-violet-600 focus:border-violet-600 outline-none transition text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                      Specialization
                    </label>
                    <select
                      name="specialization"
                      value={formData.specialization}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50/50 dark:bg-gray-800 focus:bg-white dark:focus:bg-gray-800 focus:ring-2 focus:ring-violet-600 focus:border-violet-600 outline-none transition text-sm text-gray-900 dark:text-white"
                    >
                      <option value="" disabled>Select Specialty</option>
                      <option value="Orthopedic">Orthopedic</option>
                      <option value="Cardiologist">Cardiologist</option>
                      <option value="Dermatologist">Dermatologist</option>
                      <option value="Pediatrician">Pediatrician</option>
                      <option value="Neurologist">Neurologist</option>
                      <option value="ENT Specialist">ENT Specialist</option>
                      <option value="General Physician">General Physician</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                      Experience (Years)
                    </label>
                    <input
                      type="number"
                      name="experience"
                      placeholder="e.g. 8"
                      value={formData.experience}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50/50 dark:bg-gray-800 focus:bg-white dark:focus:bg-gray-800 focus:ring-2 focus:ring-violet-600 focus:border-violet-600 outline-none transition text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                    Hospital / Medical Clinic
                  </label>
                  <input
                    type="text"
                    name="hospital"
                    placeholder="e.g. City Care Hospital, NY"
                    value={formData.hospital}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50/50 dark:bg-gray-800 focus:bg-white dark:focus:bg-gray-800 focus:ring-2 focus:ring-violet-600 focus:border-violet-600 outline-none transition text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                    Consultation Slots (Comma separated)
                  </label>
                  <input
                    type="text"
                    name="slots"
                    placeholder="09:00 AM, 11:30 AM, 04:00 PM"
                    value={formData.slots}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50/50 dark:bg-gray-800 focus:bg-white dark:focus:bg-gray-800 focus:ring-2 focus:ring-violet-600 focus:border-violet-600 outline-none transition text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 py-3 border border-gray-200 dark:border-gray-700 rounded-xl font-bold text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-violet-700 hover:bg-violet-800 text-white py-3 rounded-xl font-bold text-sm shadow-xs transition disabled:opacity-70 flex justify-center items-center"
                  >
                    {loading ? "Saving..." : "Save Doctor"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDoctors;


