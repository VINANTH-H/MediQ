import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const initialState = {
    user: JSON.parse(localStorage.getItem("user") || "null"),
    token: localStorage.getItem("token"),
    role: localStorage.getItem("role"),

    //login
    loginLoading: false,
    loginError: null,

    // USer - singup 
    registerLoading: false,
    registerError: null,
    registerSuccess: false,

    // Doctor- signup
    registerDoctorLoading: false,
    registerDoctorError: null,
    registerDoctorSuccess: false,

    isAuthenticated: !!localStorage.getItem("token"),
};

// Login User / Doctor
export const loginUser = createAsyncThunk(
    "auth/loginUser",
    async ({ email, password }, thunkAPI) => {
        try {
            const response = await axios.post(
                "http://localhost:5000/api/users/login",
                {
                    email,
                    password,
                }
            );

            return response.data;
        } catch (err) {
            return thunkAPI.rejectWithValue(
                err.response?.data || "Login failed"
            );
        }
    }
);

// Rgister User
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

// Register doctor
export const registerDoctor = createAsyncThunk(
    "auth/registerDoctor",
    async (
        {
            name,
            specialization,
            email,
            password,
            phone,
            hospital,
            experience,
            availableTime,
            address,
            fee,
            bio,
            languages,
        },
        thunkAPI
    ) => {
        try {
            const response = await axios.post(
                "http://localhost:5000/api/doctors/register",
                {
                    name,
                    specialization,
                    email,
                    password,
                    phone,
                    hospital,
                    experience,
                    availableTime,
                    address,
                    fee,
                    bio,
                    languages,
                }
            );

            return response.data;
        } catch (err) {
            return thunkAPI.rejectWithValue(
                err.response?.data || "Doctor registration failed"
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
    },

    extraReducers: (builder) => {

        // Login-User Extra reducers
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
            localStorage.setItem("user",JSON.stringify(action.payload.user)
            );
        });

        builder.addCase(loginUser.rejected, (state, action) => {
            state.loginLoading = false;
            state.loginError = action.payload;
        });

        //  User Registration extra-reducers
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


        // Doctor Reistration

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
    },
});

export const { logout, updateAuthUser } = authSlice.actions;

export default authSlice.reducer;