import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import api from "../../api/axios";

const DoctorProfile = () => {
  const { user } = useSelector((state) => state.auth);

  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    const fetchDoctorProfile = async () => {
      try {
        const response = await api.get(`/doctors/${user._id}`);

        const doctorData = response.data.doctor;
        setDoctor(doctorData);
        setFormData(doctorData);
      } catch (err) {
        setError(err.response?.data?.error || "Failed to fetch profile");
      } finally {
        setLoading(false);
      }
    };

    if (user?._id) {
      fetchDoctorProfile();
    }
  }, [user]);

  if (loading) {
    return <p>Loading profile...</p>;
  }

  if (error) {
    return <p className="text-red-600">{error}</p>;
  }

  if (!doctor) {
    return <p className="text-gray-600">Profile not found.</p>;
  }

  const handleSave = async () => {
    try {
      const response = await api.patch("/doctors/profile", formData);

      setDoctor(response.data.doctor);
      setFormData(response.data.doctor);
      setIsEditing(false);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to update profile");
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 mt-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-gray-800">
          Doctor Information
        </h2>

        {!isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Edit Profile
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Name */}
        <div>
          <p className="text-sm text-gray-500">Name</p>

          {isEditing ? (
            <input
              type="text"
              value={formData.name || ""}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  name: e.target.value,
                })
              }
              className="mt-1 w-full border rounded-lg px-3 py-2"
            />
          ) : (
            <p className="mt-1 font-medium">{doctor.name}</p>
          )}
        </div>

        {/* Email - Read Only */}
        <div>
          <p className="text-sm text-gray-500">Email</p>
          <p className="mt-1 font-medium">{doctor.email}</p>
        </div>

        {/* Specialization */}
        <div>
          <p className="text-sm text-gray-500">Specialization</p>

          {isEditing ? (
            <input
              type="text"
              value={formData.specialization || ""}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  specialization: e.target.value,
                })
              }
              className="mt-1 w-full border rounded-lg px-3 py-2"
            />
          ) : (
            <p className="mt-1 font-medium">{doctor.specialization}</p>
          )}
        </div>

        {/* Phone */}
        <div>
          <p className="text-sm text-gray-500">Phone</p>

          {isEditing ? (
            <input
              type="text"
              value={formData.phone || ""}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  phone: e.target.value,
                })
              }
              className="mt-1 w-full border rounded-lg px-3 py-2"
            />
          ) : (
            <p className="mt-1 font-medium">{doctor.phone || "Not provided"}</p>
          )}
        </div>

        {/* Hospital */}
        <div>
          <p className="text-sm text-gray-500">Hospital</p>

          {isEditing ? (
            <input
              type="text"
              value={formData.hospital || ""}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  hospital: e.target.value,
                })
              }
              className="mt-1 w-full border rounded-lg px-3 py-2"
            />
          ) : (
            <p className="mt-1 font-medium">
              {doctor.hospital || "Not provided"}
            </p>
          )}
        </div>

        {/* Experience */}
        <div>
          <p className="text-sm text-gray-500">Experience</p>

          {isEditing ? (
            <input
              type="number"
              value={formData.experience || ""}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  experience: Number(e.target.value),
                })
              }
              className="mt-1 w-full border rounded-lg px-3 py-2"
            />
          ) : (
            <p className="mt-1 font-medium">{doctor.experience || 0} years</p>
          )}
        </div>

        {/* Consultation Fee */}
        <div>
          <p className="text-sm text-gray-500">Consultation Fee</p>

          {isEditing ? (
            <input
              type="number"
              value={formData.fee || ""}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  fee: Number(e.target.value),
                })
              }
              className="mt-1 w-full border rounded-lg px-3 py-2"
            />
          ) : (
            <p className="mt-1 font-medium">₹{doctor.fee}</p>
          )}
        </div>

        {/* Address */}
        <div>
          <p className="text-sm text-gray-500">Address</p>

          {isEditing ? (
            <input
              type="text"
              value={formData.address || ""}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  address: e.target.value,
                })
              }
              className="mt-1 w-full border rounded-lg px-3 py-2"
            />
          ) : (
            <p className="mt-1 font-medium">
              {doctor.address || "Not provided"}
            </p>
          )}
        </div>
      </div>

      {/* Bio */}
      <div className="mt-6">
        <p className="text-sm text-gray-500">Bio</p>

        {isEditing ? (
          <textarea
            value={formData.bio || ""}
            onChange={(e) =>
              setFormData({
                ...formData,
                bio: e.target.value,
              })
            }
            rows="4"
            className="mt-1 w-full border rounded-lg px-3 py-2"
          />
        ) : (
          <p className="mt-1 font-medium">{doctor.bio || "No bio provided"}</p>
        )}
      </div>

      {/* Languages */}
      <div className="mt-6">
        <p className="text-sm text-gray-500">Languages</p>

        {isEditing ? (
          <input
            type="text"
            value={
              Array.isArray(formData.languages)
                ? formData.languages.join(", ")
                : formData.languages || ""
            }
            onChange={(e) =>
              setFormData({
                ...formData,
                languages: e.target.value
                  .split(",")
                  .map((language) => language.trim())
                  .filter(Boolean),
              })
            }
            className="mt-1 w-full border rounded-lg px-3 py-2"
            placeholder="English, Kannada, Hindi"
          />
        ) : (
          <p className="mt-1 font-medium">
            {doctor.languages?.join(", ") || "Not provided"}
          </p>
        )}
      </div>

      {/* Available Time */}
      <div className="mt-6">
        <p className="text-sm text-gray-500">Available Time</p>

        {isEditing ? (
          <input
            type="text"
            value={
              Array.isArray(formData.availableTime)
                ? formData.availableTime.join(", ")
                : formData.availableTime || ""
            }
            onChange={(e) =>
              setFormData({
                ...formData,
                availableTime: e.target.value
                  .split(",")
                  .map((time) => time.trim())
                  .filter(Boolean),
              })
            }
            className="mt-1 w-full border rounded-lg px-3 py-2"
            placeholder="09:00-10:00, 10:00-11:00"
          />
        ) : (
          <p className="mt-1 font-medium">
            {doctor.availableTime?.join(", ") || "Not provided"}
          </p>
        )}
      </div>

      {/* Edit Actions */}
      {isEditing && (
        <div className="flex gap-3 mt-8">
          <button
            onClick={handleSave}
            className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Save Changes
          </button>

          <button
            type="button"
            onClick={() => {
              setFormData(doctor);
              setIsEditing(false);
            }}
            className="px-5 py-2 border rounded-lg hover:bg-gray-100"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
};

export default DoctorProfile;
