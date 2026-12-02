import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../api/axios";

const initialState = {
  messages: [],
  conversationId: null,
  conversationsList: [],
  listLoading: false,
  listError: null,
  activeLoading: false,
  activeError: null,

  bookingLoading: false,
  bookingError: null,
  bookingStatus: "idle",

  proceedLoading: false,
  proceedError: null,
};

// Fetch list of user's past conversations for the sidebar
export const fetchUserConversations = createAsyncThunk(
  "chat/fetchUserConversations",
  async (_, thunkAPI) => {
    try {
      const response = await api.get("/rag/conversations");
      return response.data;
    } catch (err) {
      return thunkAPI.rejectWithValue(
        err.response?.data?.error || "Failed to load chat history"
      );
    }
  }
);

// Load a specific conversation and populate its messages
export const loadConversation = createAsyncThunk(
  "chat/loadConversation",
  async (conversationId, thunkAPI) => {
    try {
      const response = await api.get(`/rag/conversations/${conversationId}`);
      return response.data;
    } catch (err) {
      return thunkAPI.rejectWithValue(
        err.response?.data?.error || "Failed to load conversation"
      );
    }
  }
);

// Delete a conversation
export const deleteConversationThunk = createAsyncThunk(
  "chat/deleteConversation",
  async (conversationId, thunkAPI) => {
    try {
      await api.delete(`/rag/conversations/${conversationId}`);
      return conversationId;
    } catch (err) {
      return thunkAPI.rejectWithValue(
        err.response?.data?.error || "Failed to delete conversation"
      );
    }
  }
);

export const proceedWithDoctor = createAsyncThunk(
  "chat/proceedWithDoctor",
  async (docId, thunkAPI) => {
    const state = thunkAPI.getState();
    const conversationId = state.chat.conversationId;
    if (!conversationId || !docId) {
      return thunkAPI.rejectWithValue("Conversation ID is missing");
    }

    try {
      const response = await api.post("/rag/chat", {
        conversationId: conversationId,
        message: "Proceed with booking",
        doctorId: docId,
      });

      return response.data;
    } catch (err) {
      return thunkAPI.rejectWithValue(
        err.response?.data || "Something went wrong"
      );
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
              const msg =
                verifyErr.response?.data?.error ||
                verifyErr.response?.data ||
                "Payment verification failed";
              reject(typeof msg === "string" ? msg : JSON.stringify(msg));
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
      const errorMsg =
        typeof err === "string"
          ? err
          : err.response?.data?.error ||
            err.response?.data ||
            err.message ||
            "Failed to initiate payment";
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
      state.conversationId = action.payload;
    },

    // Resets current chat so user can start a fresh conversation
    resetChat: (state) => {
      state.messages = [];
      state.conversationId = null;
      state.bookingStatus = "idle";
      state.bookingError = null;
      state.proceedError = null;
    },

    // Upsert conversation summary in sidebar list
    upsertConversationInList: (state, action) => {
      const { conversationId, title } = action.payload;
      const index = state.conversationsList.findIndex(
        (c) => c._id === conversationId
      );
      if (index !== -1) {
        if (title) state.conversationsList[index].title = title;
        state.conversationsList[index].updatedAt = new Date().toISOString();
      } else {
        state.conversationsList.unshift({
          _id: conversationId,
          title: title || "New Consultation",
          updatedAt: new Date().toISOString(),
        });
      }
    },
  },

  extraReducers: (builder) => {
    // Fetch User Conversations List
    builder.addCase(fetchUserConversations.pending, (state) => {
      state.listLoading = true;
      state.listError = null;
    });
    builder.addCase(fetchUserConversations.fulfilled, (state, action) => {
      state.listLoading = false;
      state.conversationsList = action.payload;
    });
    builder.addCase(fetchUserConversations.rejected, (state, action) => {
      state.listLoading = false;
      state.listError = action.payload;
    });

    // Load Specific Conversation
    builder.addCase(loadConversation.pending, (state) => {
      state.activeLoading = true;
      state.activeError = null;
    });
    builder.addCase(loadConversation.fulfilled, (state, action) => {
      state.activeLoading = false;
      const conv = action.payload;
      state.conversationId = conv._id;

      // Convert DB role messages to Frontend sender messages, filtering out internal system notes
      const filtered = (conv.messages || []).filter(
        (m) => !m.content?.startsWith("(System Note:")
      );

      state.messages = filtered.map((m) => ({
        sender: m.role === "user" ? "user" : "bot",
        text: m.content,
        uiComponent: m.uiComponent || null,
        timestamp: m.timestamp,
      }));
    });
    builder.addCase(loadConversation.rejected, (state, action) => {
      state.activeLoading = false;
      state.activeError = action.payload;
    });

    // Delete Conversation
    builder.addCase(deleteConversationThunk.fulfilled, (state, action) => {
      const deletedId = action.payload;
      state.conversationsList = state.conversationsList.filter(
        (c) => c._id !== deletedId
      );
      if (state.conversationId === deletedId) {
        state.conversationId = null;
        state.messages = [];
      }
    });

    // Proceed With Doctor
    builder.addCase(proceedWithDoctor.pending, (state) => {
      state.proceedLoading = true;
      state.proceedError = null;
    });
    builder.addCase(proceedWithDoctor.fulfilled, (state, action) => {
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
    });
    builder.addCase(proceedWithDoctor.rejected, (state, action) => {
      state.proceedLoading = false;
      state.proceedError = action.payload;
    });

    // Booking Appointment
    builder.addCase(bookAppointment.pending, (state) => {
      state.bookingLoading = true;
      state.bookingError = null;
      state.bookingStatus = "booking";
    });
    builder.addCase(bookAppointment.rejected, (state, action) => {
      state.bookingLoading = false;
      state.bookingStatus = "failed";
      state.bookingError = action.payload;
    });
    builder.addCase(bookAppointment.fulfilled, (state, action) => {
      const response = action.payload;
      state.bookingLoading = false;
      state.bookingStatus = "booked";
      state.bookingError = null;
      const botMessage = {
        sender: "bot",
        text: response.message,
      };

      state.messages.push(botMessage);
    });
  },
});

export const {
  addMessage,
  setConversationId,
  resetChat,
  upsertConversationInList,
} = chatSlice.actions;

export default chatSlice.reducer;
