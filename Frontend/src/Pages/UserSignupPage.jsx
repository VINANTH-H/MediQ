import { useState , useEffect} from "react";
import { useDispatch, useSelector } from "react-redux";
import { registerUser } from "../Slices/authSlice";
import { useNavigate } from "react-router-dom";

const UserSignupPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

 

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phno: "",
    password: "",
    confirmPassword: "",
  });

  const [passwordError, setPasswordError] = useState("");

  const {
    registerLoading,
    registerError,
    registerSuccess,
  } = useSelector((state) => state.auth);

   useEffect(() => {
  if (registerSuccess) {
    navigate("/login");
  }
}, [registerSuccess, navigate]);

  const handleChange = (e) => {
  setFormData({
    ...formData,
    [e.target.name]: e.target.value,
  });
};

const handleSubmit = (e) => {
  e.preventDefault();

  if (formData.password !== formData.confirmPassword) {
    setPasswordError("Passwords do not match");
    return;
  }

  dispatch(
    registerUser({
      name: formData.name,
      email: formData.email,
      password: formData.password,
      phno: formData.phno,
    })
  );
};
return (
  <div>
    <h1>User Signup</h1>

    <form onSubmit={handleSubmit}>
      <input
        type="text"
        name="name"
        placeholder="Name"
        value={formData.name}
        onChange={handleChange}
      />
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
        type="text"
        name="phno"
        placeholder="Phone Number"
        value={formData.phno}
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
      {passwordError && <p>{passwordError}</p>}

      {registerLoading && <p>Registering...</p>}

      {registerError && (
        <p>
          {registerError.error ||
            registerError.message ||
            registerError}
        </p>
      )}

      {registerSuccess && (
        <p>User registered successfully!</p>
      )}

      <button type="submit" disabled={registerLoading}>
        {registerLoading ? "Registering..." : "Sign Up"}
      </button>
    </form>
  </div>
);
}
export default UserSignupPage;