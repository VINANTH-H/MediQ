import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../api/axios";

const initialState = {
    slots: [],
    slotsLoading: false,
    slotsError: null,

    // booking modal
    bookingLoading: false,
    bookingError: null,
    bookingSuccess: false,


    //List Appointments realted state variables
    appointments: [],
    appointmentsLoading: false,
    appointmentsError: null,


    // appointment cancel 
    cancelLoading: false,
    cancelError: null,
    cancelSuccess: false,
};


// Fetch Available Slots
export const fetchAvailableSlots = createAsyncThunk(
    "appointment/fetchAvailableSlots",

    async ({ doctorId, date }, thunkAPI) => {
        try {
            const response = await api.get(
                "/appointments/slots",
                {
                    params: {
                        doctorId,
                        date,
                    },
                }
            );
            console.log(response.data)
            return response.data;
        } catch (err) {
            return thunkAPI.rejectWithValue(
                err.response?.data || "Failed to fetch available slots"
            );
        }
    }
);

// Book Appointment
export const bookAppointment = createAsyncThunk(
    "appointment/bookAppointment",
    async ({ doctorId, date, timeSlot, symptoms }, thunkAPI) => {
        try {
            const response = await api.post(
                "/appointments/book",
                {
                    doctorId,
                    date,
                    timeSlot,
                    symptoms,
                }
            );
            console.log("Appointmnet Booking final", response.data)
            return response.data;
        } catch (err) {
            return thunkAPI.rejectWithValue(
                err.response?.data || "Failed to book appointment"
            );
        }
    }
);

// Fetch Appointments
export const fetchMyAppointments = createAsyncThunk(
    "appointment/fetchMyAppointments",
    async (_, thunkAPI) => {
        try {
            const response = await api.get(
                "/appointments/my-appointments"
            );

            console.log(response.data)
            return response.data;
        } catch (err) {
            return thunkAPI.rejectWithValue(
                err.response?.data || "Failed to fetch appointments"
            );
        }
    }
);

// Cancel the Appointments
export const cancelAppointment = createAsyncThunk(
    "appointment/cancelAppointment",
    async (appointmentId, thunkAPI) => {
        try {
            const response = await api.patch(
                `/appointments/${appointmentId}/cancel`
            );

            return response.data;
        } catch (err) {
            return thunkAPI.rejectWithValue(
                err.response?.data || "Failed to cancel appointment"
            );
        }
    }
);



const appointmentSlice = createSlice({
    name: "appointment",
    initialState,
    reducers: {
        resetBookingState: (state) => {
            state.bookingSuccess = false;
            state.bookingError = null;
        }
    },
    extraReducers: (builder) => {

        // Fetch Availabe Slots
        builder.addCase(fetchAvailableSlots.pending, (state) => {
            state.slotsLoading = true;
            state.slotsError = null;
        }
        );

        builder.addCase(fetchAvailableSlots.fulfilled, (state, action) => {
            state.slotsLoading = false;
            state.slotsError = null;

            state.slots = action.payload.slots;
        }
        );

        builder.addCase(fetchAvailableSlots.rejected, (state, action) => {
            state.slotsLoading = false;
            state.slotsError = action.payload;
        }
        );

        //Book Appointments
        builder.addCase(bookAppointment.pending, (state) => {
            state.bookingLoading = true;
            state.bookingError = null;
            state.bookingSuccess = false;
        });

        builder.addCase(bookAppointment.fulfilled, (state) => {
            state.bookingLoading = false;
            state.bookingError = null;
            state.bookingSuccess = true;
        });

        builder.addCase(bookAppointment.rejected, (state, action) => {
            state.bookingLoading = false;
            state.bookingError = action.payload;
            state.bookingSuccess = false;
        });


        // Fetch Appointments
        builder.addCase(fetchMyAppointments.pending, (state) => {
            state.appointmentsLoading = true;
            state.appointmentsError = null;
        });

        builder.addCase(fetchMyAppointments.fulfilled, (state, action) => {
            state.appointmentsLoading = false;
            state.appointmentsError = null;
            state.appointments = action.payload.appointments;
        });

        builder.addCase(fetchMyAppointments.rejected, (state, action) => {
            state.appointmentsLoading = false;
            state.appointmentsError = action.payload;
        });

        // Cancelling the Appointment
        builder.addCase(cancelAppointment.pending, (state) => {
            state.cancelLoading = true;
            state.cancelError = null;
            state.cancelSuccess = false;
        })

        builder.addCase(cancelAppointment.fulfilled, (state, action) => {
            state.cancelLoading = false;
            state.cancelSuccess = true;

            const updatedAppointment = action.payload.appointment;

            const index = state.appointments.findIndex(
                (appointment) => appointment._id === updatedAppointment._id
            );

            if (index !== -1) {
                state.appointments[index] = updatedAppointment;
            }
        })

        builder.addCase(cancelAppointment.rejected, (state, action) => {
            state.cancelLoading = false;
            state.cancelError = action.payload;
        });

    }
});

export const { resetBookingState } = appointmentSlice.actions;
export default appointmentSlice.reducer;