import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../api/axios";
import { updateAuthUser } from "./authSlice";

// Thunk to fetch user profile
export const fetchUserProfile = createAsyncThunk(
  "user/fetchUserProfile",
  async (_, thunkAPI) => {
    try {
      const response = await api.get("/users/profile");
      return response.data.user;
    } catch (err) {
      return thunkAPI.rejectWithValue(err.response?.data || "Failed to fetch profile");
    }
  }
);

// Thunk to update user profile
export const updateUserProfile = createAsyncThunk(
  "user/updateUserProfile",
  async (profileData, thunkAPI) => {
    try {
      const response = await api.patch("/users/profile", profileData);
      
      // Keep the main auth user state in sync (name, email, phno)
      thunkAPI.dispatch(updateAuthUser({
        name: response.data.user.name,
        email: response.data.user.email,
        phno: response.data.user.phno
      }));

      return response.data; // { message, user }
    } catch (err) {
      return thunkAPI.rejectWithValue(err.response?.data || "Failed to update profile");
    }
  }
);

const userSlice = createSlice({
  name: "userProfile",
  initialState: {
    profile: null,
    loading: false,
    updateLoading: false,
    error: null,
    updateError: null,
    updateSuccess: false
  },
  reducers: {
    resetUpdateState: (state) => {
      state.updateError = null;
      state.updateSuccess = false;
    }
  },
  extraReducers: (builder) => {
    // Fetch Profile
    builder.addCase(fetchUserProfile.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchUserProfile.fulfilled, (state, action) => {
      state.loading = false;
      state.profile = action.payload;
    });
    builder.addCase(fetchUserProfile.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });

    // Update Profile
    builder.addCase(updateUserProfile.pending, (state) => {
      state.updateLoading = true;
      state.updateError = null;
      state.updateSuccess = false;
    });
    builder.addCase(updateUserProfile.fulfilled, (state, action) => {
      state.updateLoading = false;
      state.updateSuccess = true;
      state.profile = action.payload.user;
    });
    builder.addCase(updateUserProfile.rejected, (state, action) => {
      state.updateLoading = false;
      state.updateError = action.payload;
    });
  }
});

export const { resetUpdateState } = userSlice.actions;
export default userSlice.reducer;
