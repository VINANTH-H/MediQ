import { useNavigate } from "react-router-dom";

const SignupPage = () => {
  const navigate = useNavigate();

  return (
    <div>
      <h1>Create Account</h1>

      <button onClick={() => navigate("/user/signup")}>
        Register as User
      </button>

      <button onClick={() => navigate("/doctor/signup")}>
        Register as Doctor
      </button>
    </div>
  );
};

export default SignupPage;