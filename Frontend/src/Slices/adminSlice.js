import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../api/axios";

// 1. Thunk to fetch stats
export const fetchAdminStats = createAsyncThunk("admin/fetchStats", async (_, thunkAPI) => {
    try {
        const response = await api.get("/admin/dashboard-stats");
        return response.data;
    } catch (err) {
        return thunkAPI.rejectWithValue(err.response?.data || "Failed to fetch stats");
    }
});

// 2. Thunk to fetch pending doctors
export const fetchPendingDoctors = createAsyncThunk("admin/fetchPending", async (_, thunkAPI) => {
    try {
        const response = await api.get("/admin/pending-doctors");
        return response.data;
    } catch (err) {
        return thunkAPI.rejectWithValue(err.response?.data || "Failed to fetch pending doctors");
    }
});

// 3. Thunk to approve a doctor
export const approveDoctor = createAsyncThunk("admin/approveDoctor", async (doctorId, thunkAPI) => {
    try {
        const response = await api.patch(`/admin/approve-doctor/${doctorId}`);
        return response.data;
    } catch (err) {
        return thunkAPI.rejectWithValue(err.response?.data || "Failed to approve doctor");
    }
});
// 4. Thunk to reject a doctor
export const rejectDoctor = createAsyncThunk("admin/rejectDoctor", async (doctorId, thunkAPI) => {
    try {
        const response = await api.patch(`/admin/reject-doctor/${doctorId}`);
        return response.data;
    } catch (err) {
        return thunkAPI.rejectWithValue(err.response?.data || "Failed to reject doctor");
    }
});



const adminSlice = createSlice({
    name: "admin",
    initialState: {
        stats: null,
        pendingDoctors: [],
        loading: false,
        error: null
    },
    reducers: {},
    extraReducers: (builder) => {
        // Handle Stats
        builder.addCase(fetchAdminStats.pending, (state) => { state.loading = true; });
        builder.addCase(fetchAdminStats.fulfilled, (state, action) => {
            state.loading = false;
            state.stats = action.payload;
        });
        
        // Handle Pending Doctors
        builder.addCase(fetchPendingDoctors.pending, (state) => { state.loading = true; });
        builder.addCase(fetchPendingDoctors.fulfilled, (state, action) => {
            state.loading = false;
            state.pendingDoctors = action.payload;
        });

                // Handle Approve Doctor
        builder.addCase(approveDoctor.fulfilled, (state, action) => {
            // action.payload contains the response from the backend: { message, doctor }
            const approvedDoctorId = action.payload.doctor._id;
            
            // Remove the doctor from the pending queue
            state.pendingDoctors = state.pendingDoctors.filter(
                (doc) => doc._id !== approvedDoctorId
            );
            
            // Increment total verified doctors in stats
            if (state.stats) {
                state.stats.totalVerifiedDoctors += 1;
            }
        });

        // Handle Reject Doctor
        builder.addCase(rejectDoctor.fulfilled, (state, action) => {
            // action.payload contains the response from the backend: { message, doctor }
            const rejectedDoctorId = action.payload.doctor._id;
            
            // Remove the doctor from the pending queue
            state.pendingDoctors = state.pendingDoctors.filter(
                (doc) => doc._id !== rejectedDoctorId
            );
        });

    }
});

export default adminSlice.reducer;
