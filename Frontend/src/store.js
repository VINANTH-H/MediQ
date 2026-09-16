import { configureStore } from "@reduxjs/toolkit";
import chatReducer from "./Slices/chatSlice"
import doctorReducer from "./Slices/doctorSlice";
import appointmentReducer from "./Slices/appointmentSlice";
import authReducer from "./Slices/authSlice";
import adminReducer from "./Slices/adminSlice";
import userReducer from "./Slices/userSlice";

const store = configureStore({
  reducer: {
    chat: chatReducer,
    doctor: doctorReducer,
    appointment:appointmentReducer,
    auth: authReducer,
    admin: adminReducer,
    user: userReducer,
  },
});

export default store;