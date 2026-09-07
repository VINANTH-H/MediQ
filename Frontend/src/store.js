import { configureStore } from "@reduxjs/toolkit";
import chatReducer from "./Slices/chatSlice"
import doctorReducer from "./Slices/doctorSlice";
import appointmentReducer from "./Slices/appointmentSlice";
import authReducer from "./Slices/authSlice";

const store = configureStore({
  reducer: {
    chat: chatReducer,
    doctor: doctorReducer,
    appointment:appointmentReducer,
    auth: authReducer,
  },
});

export default store;