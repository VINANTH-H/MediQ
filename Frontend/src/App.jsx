import { Routes, Route } from "react-router-dom";

import ChatPage from "./Pages/ChatPage";
import DoctorsPage from "./Pages/DoctorsPage";
import MyAppointmentsPage from "./Pages/MyAppointmentsPage";
import UserProfile from "./User/UserPages/UserProfile";
import UserLayout from "./Layouts/UserLayout";
import DoctorProfilePage from "./Pages/DoctorProfilePage";
import UserSignupPage from "./Pages/UserSignupPage";
import SignupPage from "./Pages/SignupPage";
import DoctorSignupPage from "./Pages/DoctorSignupPage";
import LoginPage from "./Pages/LoginPage";
import ProtectedRoute from "./Components/ProtectedRoute";
import LandingPage from "./Pages/LandingPage";

// Doctor imports
import DoctorLayout from "./Layouts/DoctorLayout";
import DoctorDashboard from "./Doctor/DoctorPages/DoctorDashboard";
import DoctorProfile from "./Doctor/DoctorPages/DoctorProfile";
import DoctorLeave from "./Doctor/DoctorPages/DoctorLeave";

// Admin imports
import AdminLayout from "./Admin/AdminComponents/AdminLayout";
import AdminDashboard from "./Admin/AdminPages/AdminDashboard";
import AdminKnowledgeBase from "./Admin/AdminPages/AdminKnowledgeBase";
import AdminDoctors from "./Admin/AdminPages/AdminDoctors";

function App() {
  return (
    <Routes>
      // Doctor Related Routes
      <Route element={<ProtectedRoute allowedRoles={["doctor"]} />}>

        <Route path="/doctor" element={<DoctorLayout />}>

          <Route path="dashboard" element={<DoctorDashboard />} />

          <Route path="profile" element={<DoctorProfile />} />

          <Route path="leave" element={<DoctorLeave />} />

        </Route>
      </Route>
      {/* User Related Routes */}
      <Route element={<ProtectedRoute allowedRoles={["user"]} />}>
        <Route path="/user" element={<UserLayout />}>
          <Route path="chat" element={<ChatPage />} />

          <Route path="doctors" element={<DoctorsPage />} />

          <Route path="doctors/:id" element={<DoctorProfilePage />} />

          <Route path="appointments" element={<MyAppointmentsPage />} />

          <Route path="profile" element={<UserProfile />} />
        </Route>
      </Route>
      {/* outside the outlet , Because we dont want the sidebar to be visible during the signup */}
      
      <Route path="/user/signup" element={<UserSignupPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/doctor/signup" element={<DoctorSignupPage />} />
      <Route path="/" element={<LandingPage />} />
      {/* Admin Related Routes */}
      <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="doctors" element={<AdminDoctors />} />
          <Route path="kb-rules" element={<AdminKnowledgeBase />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;
