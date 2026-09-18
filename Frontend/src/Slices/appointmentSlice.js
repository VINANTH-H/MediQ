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

    // List Appointments related state variables
    appointments: [],
    appointmentsLoading: false,
    appointmentsError: null,

    // appointment cancel 
    cancelLoading: false,
    cancelError: null,
    cancelSuccess: false,

    // rating submission
    ratingLoading: false,
    ratingError: null,
    ratingSuccess: false,
};

// Fetch Available Slots
export const fetchAvailableSlots = createAsyncThunk(
    "appointment/fetchAvailableSlots",
    async ({ doctorId, date }, thunkAPI) => {
        try {
            const response = await api.get("/appointments/slots", {
                params: { doctorId, date },
            });
            return response.data;
        } catch (err) {
            return thunkAPI.rejectWithValue(
                err.response?.data || "Failed to fetch available slots"
            );
        }
    }
);

// Pay & Book Appointment with Razorpay
export const payAndBookAppointment = createAsyncThunk(
    "appointment/payAndBookAppointment",
    async ({ doctorId, date, timeSlot, symptoms, user }, thunkAPI) => {
        try {
            // 1. Create order on backend
            const orderRes = await api.post("/payments/create-order", {
                doctorId,
                date,
                timeSlot,
            });

            const { orderId, amount, currency, keyId, doctorName } = orderRes.data;

            // 2. Open Razorpay Checkout Promise
            return await new Promise((resolve, reject) => {
                let isSettled = false;

                const options = {
                    key: keyId,
                    amount: amount,
                    currency: currency,
                    name: "MediQ Healthcare",
                    description: `Consultation with ${doctorName}`,
                    order_id: orderId,
                    handler: async function (response) {
                        if (isSettled) return;
                        try {
                            // 3. Verify payment signature on backend
                            const verifyRes = await api.post("/payments/verify-payment", {
                                razorpay_order_id: response.razorpay_order_id,
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_signature: response.razorpay_signature,
                                doctorId,
                                date,
                                timeSlot,
                                symptoms: symptoms || "General Consultation",
                            });

                            isSettled = true;
                            resolve(verifyRes.data);
                        } catch (verifyErr) {
                            isSettled = true;
                            const msg = verifyErr.response?.data?.error || verifyErr.response?.data || "Payment verification failed";
                            reject(typeof msg === 'string' ? msg : JSON.stringify(msg));
                        }
                    },
                    prefill: {
                        name: user?.name || "Patient",
                        email: user?.email || "patient@example.com",
                        contact: user?.phno || "",
                    },
                    theme: {
                        color: "#6D28D9", // MediQ Violet
                    },
                    modal: {
                        ondismiss: function () {
                            if (!isSettled) {
                                isSettled = true;
                                reject("Payment cancelled by user");
                            }
                        },
                    },
                };

                const razorpay = new window.Razorpay(options);
                // Do not reject on a single retryable failure inside modal
                razorpay.on("payment.failed", function (response) {
                    console.warn("Payment attempt failed in modal:", response.error);
                });
                razorpay.open();
            });
        } catch (err) {
            const errorMsg = typeof err === 'string' 
                ? err 
                : (err.response?.data?.error || err.response?.data || err.message || "Failed to initiate payment");
            return thunkAPI.rejectWithValue(errorMsg);
        }
    }
);

// Alias bookAppointment to payAndBookAppointment for backward compatibility
export const bookAppointment = payAndBookAppointment;

// Fetch Appointments
export const fetchMyAppointments = createAsyncThunk(
    "appointment/fetchMyAppointments",
    async (_, thunkAPI) => {
        try {
            const response = await api.get("/appointments/my-appointments");
            return response.data;
        } catch (err) {
            return thunkAPI.rejectWithValue(
                err.response?.data || "Failed to fetch appointments"
            );
        }
    }
);

// Cancel Appointment
export const cancelAppointment = createAsyncThunk(
    "appointment/cancelAppointment",
    async (appointmentId, thunkAPI) => {
        try {
            const response = await api.patch(`/appointments/${appointmentId}/cancel`);
            return response.data;
        } catch (err) {
            return thunkAPI.rejectWithValue(
                err.response?.data || "Failed to cancel appointment"
            );
        }
    }
);

// Complete Appointment (for Doctor)
export const completeAppointment = createAsyncThunk(
    "appointment/completeAppointment",
    async (appointmentId, thunkAPI) => {
        try {
            const response = await api.patch(`/appointments/${appointmentId}/complete`);
            return response.data;
        } catch (err) {
            return thunkAPI.rejectWithValue(
                err.response?.data || "Failed to complete appointment"
            );
        }
    }
);

// Submit Rating (for Patient)
export const submitRating = createAsyncThunk(
    "appointment/submitRating",
    async ({ appointmentId, rating, comment }, thunkAPI) => {
        try {
            const response = await api.post("/reviews", {
                appointmentId,
                rating,
                comment,
            });
            return { appointmentId, ...response.data };
        } catch (err) {
            return thunkAPI.rejectWithValue(
                err.response?.data || "Failed to submit rating"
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
        },
        resetRatingState: (state) => {
            state.ratingSuccess = false;
            state.ratingError = null;
        }
    },
    extraReducers: (builder) => {
        // Fetch Available Slots
        builder.addCase(fetchAvailableSlots.pending, (state) => {
            state.slotsLoading = true;
            state.slotsError = null;
        });
        builder.addCase(fetchAvailableSlots.fulfilled, (state, action) => {
            state.slotsLoading = false;
            state.slotsError = null;
            state.slots = action.payload.slots;
        });
        builder.addCase(fetchAvailableSlots.rejected, (state, action) => {
            state.slotsLoading = false;
            state.slotsError = action.payload;
        });

        // Book Appointments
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

        // Cancelling Appointment
        builder.addCase(cancelAppointment.pending, (state) => {
            state.cancelLoading = true;
            state.cancelError = null;
            state.cancelSuccess = false;
        });
        builder.addCase(cancelAppointment.fulfilled, (state, action) => {
            state.cancelLoading = false;
            state.cancelSuccess = true;

            const updatedAppointment = action.payload.appointment;
            const index = state.appointments.findIndex(
                (appointment) => appointment._id === updatedAppointment._id
            );
            if (index !== -1) {
                state.appointments[index] = {
                    ...state.appointments[index],
                    ...updatedAppointment
                };
            }
        });
        builder.addCase(cancelAppointment.rejected, (state, action) => {
            state.cancelLoading = false;
            state.cancelError = action.payload;
        });

        // Completing Appointment
        builder.addCase(completeAppointment.fulfilled, (state, action) => {
            const updatedAppointment = action.payload.appointment;
            const index = state.appointments.findIndex(
                (appointment) => appointment._id === updatedAppointment._id
            );
            if (index !== -1) {
                state.appointments[index] = {
                    ...state.appointments[index],
                    ...updatedAppointment
                };
            }
        });

        // Submit Rating
        builder.addCase(submitRating.pending, (state) => {
            state.ratingLoading = true;
            state.ratingError = null;
            state.ratingSuccess = false;
        });
        builder.addCase(submitRating.fulfilled, (state, action) => {
            state.ratingLoading = false;
            state.ratingSuccess = true;

            const { appointmentId, review } = action.payload;
            const index = state.appointments.findIndex(
                (appointment) => appointment._id === appointmentId
            );
            if (index !== -1) {
                state.appointments[index].isRated = true;
                state.appointments[index].review = review;
            }
        });
        builder.addCase(submitRating.rejected, (state, action) => {
            state.ratingLoading = false;
            state.ratingError = action.payload;
        });
    }
});

export const { resetBookingState, resetRatingState } = appointmentSlice.actions;
export default appointmentSlice.reducer;