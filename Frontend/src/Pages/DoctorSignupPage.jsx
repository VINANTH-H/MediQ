import { useState ,useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { registerDoctor } from "../Slices/authSlice";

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

  const {
    registerDoctorLoading,
    registerDoctorError,
    registerDoctorSuccess,
  } = useSelector((state) => state.auth);

   useEffect(() => {
  if (registerDoctorSuccess) {
    navigate("/login");
  }
}, [registerDoctorSuccess, navigate]);

  const handleChange = (e) => {
  setFormData({
    ...formData,
    [e.target.name]: e.target.value,
  });

  if (
    e.target.name === "password" ||
    e.target.name === "confirmPassword"
  ) {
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
        .map((time) => time.trim())
        .filter(Boolean),
      address: formData.address,
      fee: Number(formData.fee),
      bio: formData.bio,
      languages: formData.languages
        .split(",")
        .map((language) => language.trim())
        .filter(Boolean),
    })
  );
};
return (
  <div>
    <h1>Doctor Registration</h1>

    <form onSubmit={handleSubmit}>
      <input
        type="text"
        name="name"
        placeholder="Name"
        value={formData.name}
        onChange={handleChange}
      />
      <br />

      <select
        name="specialization"
        value={formData.specialization}
        onChange={handleChange}
        required
      >
        <option value="" disabled>Select Specialization</option>
        <option value="Orthopedic">Orthopedic</option>
        <option value="Cardiologist">Cardiologist</option>
        <option value="Dermatologist">Dermatologist</option>
        <option value="Pediatrician">Pediatrician</option>
        <option value="Neurologist">Neurologist</option>
        <option value="ENT Specialist">ENT Specialist</option>
        <option value="General Physician">General Physician</option>
      </select>
      <br />

      <input
        type="email"
        name="email"
        placeholder="Email"
        value={formData.email}
        onChange={handleChange}
      />
      <br />

      <input
        type="password"
        name="password"
        placeholder="Password"
        value={formData.password}
        onChange={handleChange}
      />
      <br />

      <input
        type="password"
        name="confirmPassword"
        placeholder="Confirm Password"
        value={formData.confirmPassword}
        onChange={handleChange}
      />
      <br />

      {passwordError && <p>{passwordError}</p>}

      <input
        type="text"
        name="phone"
        placeholder="Phone"
        value={formData.phone}
        onChange={handleChange}
      />
      <br />

      <input
        type="text"
        name="hospital"
        placeholder="Hospital"
        value={formData.hospital}
        onChange={handleChange}
      />
      <br />

      <input
        type="number"
        name="experience"
        placeholder="Experience in years"
        value={formData.experience}
        onChange={handleChange}
      />
      <br />

      <input
        type="text"
        name="availableTime"
        placeholder="Available time e.g. 09:00-13:00, 14:00-17:00"
        value={formData.availableTime}
        onChange={handleChange}
      />
      <br />

      <input
        type="text"
        name="address"
        placeholder="Address"
        value={formData.address}
        onChange={handleChange}
      />
      <br />

      <input
        type="number"
        name="fee"
        placeholder="Consultation Fee"
        value={formData.fee}
        onChange={handleChange}
      />
      <br />

      <textarea
        name="bio"
        placeholder="About yourself"
        value={formData.bio}
        onChange={handleChange}
      />
      <br />

      <input
        type="text"
        name="languages"
        placeholder="Languages e.g. English, Hindi, Kannada"
        value={formData.languages}
        onChange={handleChange}
      />
      <br />

      {registerDoctorLoading && <p>Registering doctor...</p>}

      {registerDoctorError && (
        <p>
          {registerDoctorError.error ||
            registerDoctorError.message ||
            registerDoctorError}
        </p>
      )}

      {registerDoctorSuccess && (
        <p>
          Registration submitted. Waiting for approval.
        </p>
      )}
      <br />

      <button
        type="submit"
        disabled={registerDoctorLoading}
      >
        {registerDoctorLoading
          ? "Registering..."
          : "Register as Doctor"}
      </button>
    </form>
  </div>
);
}
export default DoctorSignupPage;