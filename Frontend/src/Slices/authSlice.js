import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import api from "../api/axios";

const initialState = {
    user: JSON.parse(localStorage.getItem("user") || "null"),
    token: localStorage.getItem("token"),
    role: localStorage.getItem("role"),

    // login
    loginLoading: false,
    loginError: null,

    // User - signup 
    registerLoading: false,
    registerError: null,
    registerSuccess: false,

    // Doctor - signup
    registerDoctorLoading: false,
    registerDoctorError: null,
    registerDoctorSuccess: false,

    // Profile
    profileLoading: false,
    profileError: null,
    profileSuccess: false,
    userProfile: null,

    isAuthenticated: !!localStorage.getItem("token"),
};

// Login User / Doctor
export const loginUser = createAsyncThunk(
    "auth/loginUser",
    async ({ email, password }, thunkAPI) => {
        try {
            const response = await axios.post(
                "http://localhost:5000/api/users/login",
                { email, password }
            );
            return response.data;
        } catch (err) {
            return thunkAPI.rejectWithValue(
                err.response?.data || "Login failed"
            );
        }
    }
);

// Register User
export const registerUser = createAsyncThunk(
    "auth/registerUser",
    async ({ name, email, password, phno, age, gender, bloodGroup }, thunkAPI) => {
        try {
            const response = await axios.post(
                "http://localhost:5000/api/users/register",
                {
                    name,
                    email,
                    password,
                    phno,
                    age: age ? Number(age) : undefined,
                    gender: gender || undefined,
                    bloodGroup: bloodGroup || undefined,
                }
            );
            return response.data;
        } catch (err) {
            return thunkAPI.rejectWithValue(
                err.response?.data || "Registration failed"
            );
        }
    }
);

// Register Doctor
export const registerDoctor = createAsyncThunk(
    "auth/registerDoctor",
    async (doctorData, thunkAPI) => {
        try {
            const response = await axios.post(
                "http://localhost:5000/api/doctors/register",
                doctorData
            );
            return response.data;
        } catch (err) {
            return thunkAPI.rejectWithValue(
                err.response?.data || "Doctor registration failed"
            );
        }
    }
);

// Fetch User Profile
export const fetchUserProfile = createAsyncThunk(
    "auth/fetchUserProfile",
    async (_, thunkAPI) => {
        try {
            const response = await api.get("/users/profile");
            return response.data;
        } catch (err) {
            return thunkAPI.rejectWithValue(
                err.response?.data || "Failed to fetch profile"
            );
        }
    }
);

// Update User Profile
export const updateUserProfile = createAsyncThunk(
    "auth/updateUserProfile",
    async (updateData, thunkAPI) => {
        try {
            const response = await api.patch("/users/profile", updateData);
            return response.data;
        } catch (err) {
            return thunkAPI.rejectWithValue(
                err.response?.data || "Failed to update profile"
            );
        }
    }
);

const authSlice = createSlice({
    name: "auth",
    initialState,

    reducers: {
        logout: (state) => {
            state.user = null;
            state.token = null;
            state.role = null;
            state.userProfile = null;
            state.isAuthenticated = false;
            localStorage.removeItem("role");
            localStorage.removeItem("user");
            localStorage.removeItem("token");
        },
        updateAuthUser: (state, action) => {
            if (state.user) {
                state.user = { ...state.user, ...action.payload };
            }
        },
        resetProfileStatus: (state) => {
            state.profileSuccess = false;
            state.profileError = null;
        }
    },

    extraReducers: (builder) => {
        // Login
        builder.addCase(loginUser.pending, (state) => {
            state.loginLoading = true;
            state.loginError = null;
        });
        builder.addCase(loginUser.fulfilled, (state, action) => {
            state.loginLoading = false;
            state.loginError = null;
            state.user = action.payload.user;
            state.token = action.payload.token;
            state.role = action.payload.role;
            state.isAuthenticated = true;

            localStorage.setItem("token", action.payload.token);
            localStorage.setItem("role", action.payload.role);
            localStorage.setItem("user", JSON.stringify(action.payload.user));
        });
        builder.addCase(loginUser.rejected, (state, action) => {
            state.loginLoading = false;
            state.loginError = action.payload;
        });

        // Register User
        builder.addCase(registerUser.pending, (state) => {
            state.registerLoading = true;
            state.registerError = null;
            state.registerSuccess = false;
        });
        builder.addCase(registerUser.fulfilled, (state) => {
            state.registerLoading = false;
            state.registerError = null;
            state.registerSuccess = true;
        });
        builder.addCase(registerUser.rejected, (state, action) => {
            state.registerLoading = false;
            state.registerError = action.payload;
            state.registerSuccess = false;
        });

        // Register Doctor
        builder.addCase(registerDoctor.pending, (state) => {
            state.registerDoctorLoading = true;
            state.registerDoctorError = null;
            state.registerDoctorSuccess = false;
        });
        builder.addCase(registerDoctor.fulfilled, (state) => {
            state.registerDoctorLoading = false;
            state.registerDoctorError = null;
            state.registerDoctorSuccess = true;
        });
        builder.addCase(registerDoctor.rejected, (state, action) => {
            state.registerDoctorLoading = false;
            state.registerDoctorError = action.payload;
            state.registerDoctorSuccess = false;
        });

        // Fetch Profile
        builder.addCase(fetchUserProfile.pending, (state) => {
            state.profileLoading = true;
            state.profileError = null;
        });
        builder.addCase(fetchUserProfile.fulfilled, (state, action) => {
            state.profileLoading = false;
            state.profileError = null;
            state.userProfile = action.payload.user;
        });
        builder.addCase(fetchUserProfile.rejected, (state, action) => {
            state.profileLoading = false;
            state.profileError = action.payload;
        });

        // Update Profile
        builder.addCase(updateUserProfile.pending, (state) => {
            state.profileLoading = true;
            state.profileError = null;
            state.profileSuccess = false;
        });
        builder.addCase(updateUserProfile.fulfilled, (state, action) => {
            state.profileLoading = false;
            state.profileError = null;
            state.profileSuccess = true;
            state.userProfile = action.payload.user;
            
            // update local auth user
            if (state.user) {
                state.user = { ...state.user, ...action.payload.user };
                localStorage.setItem("user", JSON.stringify(state.user));
            }
        });
        builder.addCase(updateUserProfile.rejected, (state, action) => {
            state.profileLoading = false;
            state.profileError = action.payload;
            state.profileSuccess = false;
        });
    },
});

export const { logout, updateAuthUser, resetProfileStatus } = authSlice.actions;
export default authSlice.reducer;