import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../api/axios";

const initialState = {
  messages: [],
  conversationId: null,
  bookingLoading: false,
  bookingError: null,
  bookingStatus: "idle",

  proceedLoading: false,
  proceedError: null,

};

export const proceedWithDoctor = createAsyncThunk(
  "chat/proceedWithDoctor",

  async (docId, thunkAPI) => {

    const state = thunkAPI.getState();

    const conversationId = state.chat.conversationId;
     if (!conversationId || !docId) {
      return thunkAPI.rejectWithValue(
        "Conversation ID is missing"
      );
    }


    try {
      const response = await api.post(
        "/rag/chat",
        {

          conversationId: conversationId,
          message: "Proceed with booking",
          doctorId: docId,
        }
      );

      return response.data;
    }
    catch (err) {
      return thunkAPI.rejectWithValue(err.response?.data || "Something went wrong");
    }
  }
);


export const bookAppointment = createAsyncThunk(
  "chat/bookAppointment",
  async (bookingData, thunkAPI) => {
    try {
      // 1. Create order on backend
      const orderRes = await api.post("/payments/create-order", {
        doctorId: bookingData.doctorId,
        date: bookingData.date,
        timeSlot: bookingData.timeSlot,
      });

      const { orderId, amount, currency, keyId, doctorName } = orderRes.data;
      const state = thunkAPI.getState();
      const user = state.auth?.user || state.user?.profile;

      // 2. Open Razorpay Checkout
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
                doctorId: bookingData.doctorId,
                date: bookingData.date,
                timeSlot: bookingData.timeSlot,
                symptoms: bookingData.symptoms || "General Consultation",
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
            name: user?.name || bookingData.patientName || "Patient",
            email: user?.email || "patient@example.com",
            contact: user?.phno || bookingData.patientPhone || "",
          },
          theme: {
            color: "#6D28D9",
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

const chatSlice = createSlice({
  name: "chats",
  initialState,
  reducers: {
    addMessage: (state, action) => {
      state.messages.push(action.payload);
    },

    setConversationId: (state, action) => {
      state.conversationId = action.payload
    },
  },

  extraReducers: (builder) => {

    builder.addCase(proceedWithDoctor.fulfilled,(state, action) => {

        const response = action.payload;
        state.proceedLoading = false;
        state.proceedError = null;

        const botMessage = {
          sender: "bot",
          text: response.message,
          uiComponent: response.uiComponent,
        };

        state.messages.push(botMessage);

        state.conversationId = response.conversationId;

      }
    )

    builder.addCase(proceedWithDoctor.pending,(state) => {
    state.proceedLoading = true;
    state.proceedError = null;
  }
);

builder.addCase(proceedWithDoctor.rejected,(state, action) => {

    state.proceedLoading = false;
    state.proceedError = action.payload;
  }
);

    // Booking Appointment
    builder.addCase(bookAppointment.pending, (state) => {
      state.bookingLoading = true;
      state.bookingError = null;
      state.bookingStatus = "booking"
    }
    );

    builder.addCase(bookAppointment.rejected, (state, action) => {
      state.bookingLoading = false;
       state.bookingStatus = "failed"
       state.bookingError = action.payload;
    }
    );

    builder.addCase(bookAppointment.fulfilled, (state, action) => {

      const response = action.payload;
      state.bookingLoading = false;
      state.bookingStatus = "booked"
      state.bookingError = null;
      const botMessage = {
        sender: "bot",
        text: response.message,
      };

      state.messages.push(botMessage);
    }
    );

  },

})
export const { addMessage, setConversationId } = chatSlice.actions;
export default chatSlice.reducer;