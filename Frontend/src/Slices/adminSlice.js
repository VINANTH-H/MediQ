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



// 5. Thunk to fetch KB Rules
export const fetchKbRules = createAsyncThunk("admin/fetchKbRules", async (_, thunkAPI) => {
    try {
        const response = await api.get("/admin/kb-rules");
        return response.data;
    } catch (err) {
        return thunkAPI.rejectWithValue(err.response?.data || "Failed to fetch KB rules");
    }
});

// 6. Thunk to add a KB Rule
export const addKbRule = createAsyncThunk("admin/addKbRule", async (ruleData, thunkAPI) => {
    try {
        const response = await api.post("/admin/kb-rules", ruleData);
        return response.data;
    } catch (err) {
        return thunkAPI.rejectWithValue(err.response?.data || "Failed to add KB rule");
    }
});

// 7. Thunk to delete a KB Rule
export const deleteKbRule = createAsyncThunk("admin/deleteKbRule", async (ruleId, thunkAPI) => {
    try {
        await api.delete(`/admin/kb-rules/${ruleId}`);
        return ruleId;
    } catch (err) {
        return thunkAPI.rejectWithValue(err.response?.data || "Failed to delete KB rule");
    }
});

// 8. Thunk to fetch all approved doctors for the registry
export const fetchAllDoctors = createAsyncThunk("admin/fetchAllDoctors", async (_, thunkAPI) => {
    try {
        const response = await api.get("/doctors"); // Public route
        return response.data; // { count, doctors }
    } catch (err) {
        return thunkAPI.rejectWithValue(err.response?.data || "Failed to fetch doctors");
    }
});

// 9. Thunk to create a new doctor manually
export const createNewDoctor = createAsyncThunk("admin/createNewDoctor", async (doctorData, thunkAPI) => {
    try {
        const response = await api.post("/admin/doctors", doctorData);
        return response.data;
    } catch (err) {
        return thunkAPI.rejectWithValue(err.response?.data || "Failed to create doctor");
    }
});

// 10. Thunk to delete a doctor from registry
export const deleteAdminDoctor = createAsyncThunk("admin/deleteAdminDoctor", async (doctorId, thunkAPI) => {
    try {
        await api.delete(`/admin/doctors/${doctorId}`);
        return doctorId;
    } catch (err) {
        return thunkAPI.rejectWithValue(err.response?.data || "Failed to delete doctor");
    }
});

const adminSlice = createSlice({
    name: "admin",
    initialState: {
        stats: null,
        pendingDoctors: [],
        kbRules: [],
        allDoctors: [],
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
            const rejectedDoctorId = action.payload.doctor._id;
            state.pendingDoctors = state.pendingDoctors.filter(
                (doc) => doc._id !== rejectedDoctorId
            );
        });

        // Handle Fetch KB Rules
        builder.addCase(fetchKbRules.pending, (state) => { state.loading = true; });
        builder.addCase(fetchKbRules.fulfilled, (state, action) => {
            state.loading = false;
            state.kbRules = action.payload;
        });
        builder.addCase(fetchKbRules.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload;
        });

        // Handle Add KB Rule
        builder.addCase(addKbRule.pending, (state) => { state.loading = true; });
        builder.addCase(addKbRule.fulfilled, (state, action) => {
            state.loading = false;
            // The backend returns { message, rule }, so we append action.payload.rule
            state.kbRules.unshift(action.payload.rule);
        });
        builder.addCase(addKbRule.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload;
        });

        // Handle Delete KB Rule
        builder.addCase(deleteKbRule.fulfilled, (state, action) => {
            state.kbRules = state.kbRules.filter((rule) => rule._id !== action.payload);
        });

        // Handle Fetch All Doctors
        builder.addCase(fetchAllDoctors.pending, (state) => { state.loading = true; });
        builder.addCase(fetchAllDoctors.fulfilled, (state, action) => {
            state.loading = false;
            // The API returns { count, doctors }
            state.allDoctors = action.payload.doctors || []; 
        });
        builder.addCase(fetchAllDoctors.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload;
        });

        // Handle Create New Doctor
        builder.addCase(createNewDoctor.pending, (state) => { state.loading = true; });
        builder.addCase(createNewDoctor.fulfilled, (state, action) => {
            state.loading = false;
            state.allDoctors.unshift(action.payload);
        });
        builder.addCase(createNewDoctor.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload;
        });

        // Handle Delete Admin Doctor
        builder.addCase(deleteAdminDoctor.fulfilled, (state, action) => {
            state.allDoctors = state.allDoctors.filter((doc) => doc._id !== action.payload);
        });
    }
});

export default adminSlice.reducer;
