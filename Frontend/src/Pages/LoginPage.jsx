import { useState,useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { loginUser } from "../Slices/authSlice";

const LoginPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const {
    loginLoading,
    loginError,
    isAuthenticated,
    role,
  } = useSelector((state) => state.auth);

useEffect(() => {
  if (isAuthenticated && role === "user") {
    navigate("/user/chat");
  }
}, [isAuthenticated, role, navigate]);

useEffect(() => {
  if(isAuthenticated && role === "doctor") {
    navigate("/doctor/dashboard");
  }
}, [isAuthenticated, role, navigate]);

useEffect(() => {
  if(isAuthenticated && role === "admin") {
    navigate("/admin/dashboard");
  }
}, [isAuthenticated, role, navigate]);
  const handleChange = (e) => {
  setFormData({
    ...formData,
    [e.target.name]: e.target.value,
  });
};

  const handleSubmit = (e) => {
  e.preventDefault();

  dispatch(
    loginUser({
      email: formData.email,
      password: formData.password,
    })
  );
};
return (
  <div>
    <h1>Login</h1>

    <form onSubmit={handleSubmit}>
      <div>
        <label>Email</label>
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
        />
      </div>

      <div>
        <label>Password</label>
        <input
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
        />
      </div>

      {loginLoading && <p>Logging in...</p>}

      {loginError && (
        <p>
          {loginError.error ||
            loginError.message ||
            loginError}
        </p>
      )}

      <button type="submit" disabled={loginLoading}>
        {loginLoading ? "Logging in..." : "Login"}
      </button>
    </form>
  </div>
);

}
export default LoginPage;