import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../api/axios";

const initialState = {
  doctors: [],
  loading: false,
  error: null,
  selectedCategory: "All Doctors",
  selectedDoctor: null,

  // Leave management
  blockedDates: [],
  leaveLoading: false,
  leaveError: null,
};

export const fetchDoctors = createAsyncThunk(
  "doctor/fetchDoctors",

  async (specialization = "All", thunkAPI) => {
    try {
      const response = await api.get(
        "/doctors",
        {
          params: {
            specialization: specialization,
          },
        }
      );

      return response.data;
    } catch (err) {
      return thunkAPI.rejectWithValue(
        err.response?.data || "Failed to fetch doctors"
      );
    }
  }
);

export const fetchDoctorById = createAsyncThunk(
  "doctor/fetchDoctorById",

  async (doctorId, thunkAPI) => {
    try {
      const response = await api.get(
        `/doctors/${doctorId}`
      );

      return response.data.doctor;
    } catch (err) {
      return thunkAPI.rejectWithValue(
        err.response?.data || "Failed to fetch doctor"
      );
    }
  }
);

// Fetch the logged-in doctor's own profile (to get their blockedDates)
export const fetchMyDoctorProfile = createAsyncThunk(
  "doctor/fetchMyDoctorProfile",
  async (_, thunkAPI) => {
    try {
      const response = await api.get("/doctors/me");
      return response.data.doctor;
    } catch (err) {
      return thunkAPI.rejectWithValue(
        err.response?.data || "Failed to fetch profile"
      );
    }
  }
);

// Block a date (mark as leave)
export const blockDate = createAsyncThunk(
  "doctor/blockDate",
  async (date, thunkAPI) => {
    try {
      const response = await api.post("/doctors/block-date", { date });
      return response.data.blockedDates;
    } catch (err) {
      return thunkAPI.rejectWithValue(
        err.response?.data || "Failed to block date"
      );
    }
  }
);

// Unblock a date (remove from leave)
export const unblockDate = createAsyncThunk(
  "doctor/unblockDate",
  async (date, thunkAPI) => {
    try {
      const response = await api.delete("/doctors/unblock-date", { data: { date } });
      return response.data.blockedDates;
    } catch (err) {
      return thunkAPI.rejectWithValue(
        err.response?.data || "Failed to unblock date"
      );
    }
  }
);


const doctorSlice = createSlice({
  name: "doctor",
  initialState,

  reducers: {
    setSelectedCategory: (state, action) => {
      state.selectedCategory = action.payload;
    },
  },

  extraReducers: (builder) => {
    // Fetch ALL doctors (Based on Category)
    builder.addCase(fetchDoctors.pending, (state) => {
      state.loading = true;
      state.error = null;
    });

    builder.addCase(fetchDoctors.fulfilled, (state, action) => {
      state.loading = false;
      state.error = null;

      state.doctors = action.payload.doctors;
    });

    builder.addCase(fetchDoctors.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });

    // Fetch Doctor By ID
    builder.addCase(fetchDoctorById.pending, (state) => {
      state.loading = true;
      state.error = null;
      state.selectedDoctor = null;
    });

    builder.addCase(fetchDoctorById.fulfilled, (state, action) => {
      state.loading = false;
      state.error = null;

      state.selectedDoctor = action.payload;
    });

    builder.addCase(fetchDoctorById.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });

    // Fetch My Doctor Profile (for blockedDates)
    builder.addCase(fetchMyDoctorProfile.fulfilled, (state, action) => {
      state.blockedDates = action.payload.blockedDates || [];
    });

    // Block Date
    builder.addCase(blockDate.pending, (state) => {
      state.leaveLoading = true;
      state.leaveError = null;
    });
    builder.addCase(blockDate.fulfilled, (state, action) => {
      state.leaveLoading = false;
      state.blockedDates = action.payload;
    });
    builder.addCase(blockDate.rejected, (state, action) => {
      state.leaveLoading = false;
      state.leaveError = action.payload;
    });

    // Unblock Date
    builder.addCase(unblockDate.pending, (state) => {
      state.leaveLoading = true;
      state.leaveError = null;
    });
    builder.addCase(unblockDate.fulfilled, (state, action) => {
      state.leaveLoading = false;
      state.blockedDates = action.payload;
    });
    builder.addCase(unblockDate.rejected, (state, action) => {
      state.leaveLoading = false;
      state.leaveError = action.payload;
    });
  },
});

export const { setSelectedCategory } = doctorSlice.actions;

export default doctorSlice.reducer;