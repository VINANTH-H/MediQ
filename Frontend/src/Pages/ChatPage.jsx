import { useState } from "react";
import api from "../api/axios";
import { useDispatch, useSelector } from "react-redux";
import { addMessage, setConversationId } from "../Slices/chatSlice";

import MessageInput from "../Components/MessageInput";
import MessageList from "../Components/MessageList";

export default function ChatPage() {
  const dispatch = useDispatch();
  const messages = useSelector((state) => state.chat.messages);
  const conversationId = useSelector((state) => state.chat.conversationId);

  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = async () => {
    if (input.trim() === "" || isLoading) {
      return;
    }

    const currentText = input;
    setInput("");

    // Add user message to UI immediately
    const userMessage = {
      sender: "user",
      text: currentText,
    };
    dispatch(addMessage(userMessage));

    setIsLoading(true);

    const requestBody = {
      message: currentText,
    };

    if (conversationId) {
      requestBody.conversationId = conversationId;
    }

    try {
      const response = await api.post("/rag/chat", requestBody);
      console.log("Chat Response:", response.data);

      if (response.data.conversationId) {
        dispatch(setConversationId(response.data.conversationId));
      }

      const botMessage = {
        sender: "bot",
        text: response.data.message,
        uiComponent: response.data.uiComponent,
      };

      dispatch(addMessage(botMessage));
    } catch (err) {
      console.error("Chat Error:", err);
      const errorMessage = {
        sender: "bot",
        text: "I'm sorry, I encountered an issue while processing your request. Please try again or check your network connection.",
      };
      dispatch(addMessage(errorMessage));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-2rem)] bg-gray-50 dark:bg-gray-950 max-w-5xl mx-auto rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden shadow-xs transition-colors duration-150">
      {/* Chat Header */}
      <div className="px-6 py-4 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-violet-700 to-purple-800 flex items-center justify-center text-white font-bold shadow-xs">
            AI
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-900 dark:text-white">MediQ Health Assistant</h2>
          </div>
        </div>
      </div>

      {/* Messages Stream */}
      <MessageList messages={messages} isLoading={isLoading} />

      {/* Bottom Input Bar */}
      <MessageInput
        input={input}
        setInput={setInput}
        onSend={handleSend}
        isLoading={isLoading}
      />
    </div>
  );
}