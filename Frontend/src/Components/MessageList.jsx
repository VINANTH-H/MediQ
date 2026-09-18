import { useEffect, useRef } from "react";
import DoctorCarousel from "./DoctorCarousel";
import BookingInvoice from "./BookingInvoice";

function MessageList({ messages, isLoading }) {
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6 max-w-4xl mx-auto w-full custom-scrollbar">
      {messages.map((message, index) => {
        const isUser = message.sender === "user";

        return (
          <div
            key={index}
            className={`flex items-start gap-3 ${isUser ? "flex-row-reverse" : "flex-row"} animate-fade-in`}
          >
            {/* Avatar */}
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 shadow-xs ${
                isUser
                  ? "bg-violet-700 text-white"
                  : "bg-gradient-to-tr from-violet-700 to-purple-800 text-white"
              }`}
            >
              {isUser ? "You" : "AI"}
            </div>

              {/* Bubble Container */}
            <div className={`flex flex-col ${isUser ? "items-end" : "items-start"} max-w-[85%] sm:max-w-[75%]`}>
              <div
                className={`px-4 py-3 text-sm leading-relaxed ${
                  isUser
                    ? "bg-violet-700 text-white rounded-2xl rounded-tr-xs shadow-xs font-medium"
                    : "bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-800 dark:text-gray-100 rounded-2xl rounded-tl-xs shadow-xs"
                }`}
              >
                <p className="whitespace-pre-wrap">{message.text}</p>
              </div>

              {/* Embedded Component Cards */}
              {message.uiComponent?.type === "doctor_carousel" && (
                <div className="w-full mt-2">
                  <DoctorCarousel doctors={message.uiComponent.data} />
                </div>
              )}

              {message.uiComponent?.type === "booking_invoice" && (
                <div className="w-full mt-2">
                  <BookingInvoice data={message.uiComponent.data} />
                </div>
              )}
            </div>
          </div>
        );
      })}

      {/* LLM Thinking / Typing Animation Indicator */}
      {isLoading && (
        <div className="flex items-start gap-3 animate-fade-in">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-violet-700 to-purple-800 text-white flex items-center justify-center text-xs font-bold shrink-0 shadow-xs">
            AI
          </div>

          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl rounded-tl-xs px-5 py-4 shadow-xs flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-violet-600 dark:bg-violet-400 animate-bounce [animation-delay:-0.3s]"></span>
            <span className="w-2 h-2 rounded-full bg-violet-600 dark:bg-violet-400 animate-bounce [animation-delay:-0.15s]"></span>
            <span className="w-2 h-2 rounded-full bg-violet-600 dark:bg-violet-400 animate-bounce"></span>
            <span className="text-xs text-gray-400 dark:text-gray-500 font-medium ml-2">MediQ AI is thinking...</span>
          </div>
        </div>
      )}

      {/* Scroll anchor */}
      <div ref={messagesEndRef} />
    </div>
  );
}

export default MessageList;