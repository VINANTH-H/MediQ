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
      status: "approved" // Force approved since admin is creating
    };

    const result = await dispatch(createNewDoctor(doctorData));
    if (!result.error) {
      setIsModalOpen(false);
      setFormData({
        name: "", email: "", password: "", specialization: "", hospital: "", experience: "", slots: ""
      });
    }
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to completely remove this doctor?")) {
      dispatch(deleteAdminDoctor(id));
    }
  };

  return (
    <div className="p-8 font-sans text-gray-800">
      {/* Header Area */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-serif font-bold text-[#1a2b3c] tracking-tight">
            Doctor Registry Control
          </h1>
          <p className="text-gray-500 mt-2 text-lg">
            Add or edit verified healthcare practitioners in the internal database[cite: 1].
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-[#a55b41] hover:bg-[#8e4c35] text-white px-6 py-3 rounded-lg font-medium shadow-md transition flex items-center gap-2"
        >
          <span className="text-xl">👩‍⚕️</span> Add Doctor Profile
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-100 text-red-600 p-4 rounded-lg mb-6 shadow-sm border border-red-200">
          {error.error || error.message || "An error occurred"}
        </div>
      )}

      {/* Main Table Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden p-6">
        {loading && allDoctors.length === 0 ? (
          <p className="text-center py-10 text-gray-500 text-lg">Loading doctors...</p>
        ) : allDoctors.length === 0 ? (
          <p className="text-center py-10 text-gray-500 text-lg">No doctors found in the registry.</p>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 text-[#8e4c35] bg-[#faf8f6]">
                <th className="py-4 px-6 font-semibold">Doctor Name</th>
                <th className="py-4 px-6 font-semibold">Specialty</th>
                <th className="py-4 px-6 font-semibold">Hospital</th>
                <th className="py-4 px-6 font-semibold">Experience</th>
                <th className="py-4 px-6 font-semibold">Slots</th>
                <th className="py-4 px-6 font-semibold text-center w-24">Action</th>
              </tr>
            </thead>
            <tbody>
              {allDoctors.map((doc) => (
                <tr key={doc._id} className="border-b border-gray-50 hover:bg-gray-50 transition">
                  <td className="py-5 px-6 font-semibold text-[#1a2b3c]">{doc.name}</td>
                  <td className="py-5 px-6">
                    <span className="text-[#a55b41] bg-[#f9ebe6] px-3 py-1 rounded-full text-sm font-medium">
                      {doc.specialization}
                    </span>
                  </td>
                  <td className="py-5 px-6 text-gray-600">{doc.hospital || "N/A"}</td>
                  <td className="py-5 px-6 text-gray-600">{doc.experience ? `${doc.experience} Yrs` : "N/A"}</td>
                  <td className="py-5 px-6">
                    <p className="font-mono text-sm text-gray-500">
                      {doc.availableTime?.join(", ") || "None"}
                    </p>
                  </td>
                  <td className="py-5 px-6 text-center">
                    <button
                      onClick={() => handleDelete(doc._id)}
                      className="text-red-500 bg-red-50 hover:bg-red-100 hover:text-red-600 px-4 py-1.5 rounded-full text-sm font-medium transition"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-8">
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-serif font-bold text-[#1a2b3c]">
                  Add Doctor Profile
                </h2>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="text-gray-400 hover:text-gray-600 transition"
                >
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <input
                  type="text"
                  name="name"
                  placeholder="Dr. Full Name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full px-5 py-3 border border-gray-200 rounded-xl bg-[#faf8f6] focus:bg-white focus:ring-2 focus:ring-[#a55b41] focus:border-transparent outline-none transition text-gray-700 placeholder-gray-400"
                />

                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="email"
                    name="email"
                    placeholder="Login Email (Required)"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full px-5 py-3 border border-gray-200 rounded-xl bg-[#faf8f6] focus:bg-white focus:ring-2 focus:ring-[#a55b41] focus:border-transparent outline-none transition text-gray-700 placeholder-gray-400"
                  />
                  <input
                    type="password"
                    name="password"
                    placeholder="Login Password (Required)"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    className="w-full px-5 py-3 border border-gray-200 rounded-xl bg-[#faf8f6] focus:bg-white focus:ring-2 focus:ring-[#a55b41] focus:border-transparent outline-none transition text-gray-700 placeholder-gray-400"
                  />
                </div>

                <select
                  name="specialization"
                  value={formData.specialization}
                  onChange={handleChange}
                  required
                  className="w-full px-5 py-3 border border-gray-200 rounded-xl bg-[#faf8f6] focus:bg-white focus:ring-2 focus:ring-[#a55b41] focus:border-transparent outline-none transition text-gray-700"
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

                <input
                  type="text"
                  name="hospital"
                  placeholder="Hospital / Medical Clinic"
                  value={formData.hospital}
                  onChange={handleChange}
                  className="w-full px-5 py-3 border border-gray-200 rounded-xl bg-[#faf8f6] focus:bg-white focus:ring-2 focus:ring-[#a55b41] focus:border-transparent outline-none transition text-gray-700 placeholder-gray-400"
                />

                <input
                  type="number"
                  name="experience"
                  placeholder="Years of Experience"
                  value={formData.experience}
                  onChange={handleChange}
                  className="w-full px-5 py-3 border border-gray-200 rounded-xl bg-[#faf8f6] focus:bg-white focus:ring-2 focus:ring-[#a55b41] focus:border-transparent outline-none transition text-gray-700 placeholder-gray-400"
                />

                <input
                  type="text"
                  name="slots"
                  placeholder="Slots (comma separated, e.g. 05:00 PM, 06:30 PM)"
                  value={formData.slots}
                  onChange={handleChange}
                  className="w-full px-5 py-3 border border-gray-200 rounded-xl bg-[#faf8f6] focus:bg-white focus:ring-2 focus:ring-[#a55b41] focus:border-transparent outline-none transition text-gray-700 placeholder-gray-400"
                />

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#a55b41] hover:bg-[#8e4c35] text-white py-4 rounded-xl font-bold text-lg shadow-lg mt-2 transition disabled:opacity-70 flex justify-center items-center"
                >
                  {loading ? "Saving..." : "Save Doctor Record"}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDoctors;
