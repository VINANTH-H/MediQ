import { useState, useEffect } from "react";
import api from "../api/axios";
import { useDispatch, useSelector } from "react-redux";
import {
  addMessage,
  setConversationId,
  resetChat,
  fetchUserConversations,
  loadConversation,
  deleteConversationThunk,
  upsertConversationInList,
} from "../Slices/chatSlice";

import MessageInput from "../Components/MessageInput";
import MessageList from "../Components/MessageList";

export default function ChatPage() {
  const dispatch = useDispatch();
  const messages = useSelector((state) => state.chat.messages);
  const conversationId = useSelector((state) => state.chat.conversationId);
  const conversationsList = useSelector((state) => state.chat.conversationsList);
  const listLoading = useSelector((state) => state.chat.listLoading);
  const activeLoading = useSelector((state) => state.chat.activeLoading);

  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Load user conversation history on mount
  useEffect(() => {
    dispatch(fetchUserConversations());
  }, [dispatch]);

  const handleNewChat = () => {
    dispatch(resetChat());
  };

  const handleSelectConversation = (id) => {
    if (id === conversationId || activeLoading) return;
    dispatch(loadConversation(id));
  };

  const handleDeleteConversation = (e, id) => {
    e.stopPropagation();
    if (window.confirm("Are you sure you want to delete this conversation?")) {
      dispatch(deleteConversationThunk(id));
    }
  };

  const handleSend = async () => {
    if (input.trim() === "" || isLoading || activeLoading) {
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

      if (response.data.conversationId) {
        dispatch(setConversationId(response.data.conversationId));
        dispatch(
          upsertConversationInList({
            conversationId: response.data.conversationId,
            title: response.data.title || currentText.slice(0, 30),
          })
        );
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
        text:
          "I'm sorry, I encountered an issue while processing your request. Please try again or check your network connection.",
      };
      dispatch(addMessage(errorMessage));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-2rem)] max-w-6xl mx-auto rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden shadow-sm bg-gray-50 dark:bg-gray-950 transition-colors duration-150">
      {/* Collapsible Left Sidebar for Chat History */}
      <aside
        className={`${
          isSidebarOpen ? "w-72" : "w-0 -ml-72 sm:w-16 sm:ml-0"
        } transition-all duration-200 shrink-0 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex flex-col z-10 overflow-hidden`}
      >
        {/* Sidebar Header & New Chat Button */}
        <div className="p-3 border-b border-gray-100 dark:border-gray-800 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            {isSidebarOpen && (
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Consultations
              </span>
            )}
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              title={isSidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
              className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors ml-auto"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d={
                    isSidebarOpen
                      ? "M11 19l-7-7 7-7m8 14l-7-7 7-7"
                      : "M13 5l7 7-7 7M5 5l7 7-7 7"
                  }
                />
              </svg>
            </button>
          </div>

          <button
            onClick={handleNewChat}
            className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl font-medium text-sm text-white bg-gradient-to-r from-violet-600 to-purple-700 hover:from-violet-700 hover:to-purple-800 shadow-xs transition-all ${
              !isSidebarOpen ? "p-2.5" : ""
            }`}
            title="Start New Consultation"
          >
            <svg
              className="w-4 h-4 shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M12 4v16m8-8H4"
              />
            </svg>
            {isSidebarOpen && <span>New Consultation</span>}
          </button>
        </div>

        {/* Conversations History List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
          {listLoading && (
            <div className="py-6 text-center text-xs text-gray-400 animate-pulse">
              Loading consultations...
            </div>
          )}

          {!listLoading && conversationsList.length === 0 && isSidebarOpen && (
            <div className="py-8 px-4 text-center">
              <p className="text-xs text-gray-400">No previous consultations found.</p>
              <p className="text-[11px] text-gray-500 mt-1">
                Your conversations will be saved here automatically.
              </p>
            </div>
          )}

          {conversationsList.map((conv) => {
            const isActive = conv._id === conversationId;
            return (
              <div
                key={conv._id}
                onClick={() => handleSelectConversation(conv._id)}
                className={`group relative flex items-center justify-between p-2.5 rounded-xl cursor-pointer text-xs transition-all ${
                  isActive
                    ? "bg-violet-50 dark:bg-violet-950/40 text-violet-700 dark:text-violet-300 font-semibold border border-violet-200 dark:border-violet-800/60 shadow-2xs"
                    : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800/60"
                }`}
                title={conv.title || "Consultation"}
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1 pr-1">
                  <svg
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isActive ? "text-violet-600 dark:text-violet-400" : "text-gray-400"
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
                    />
                  </svg>
                  {isSidebarOpen && (
                    <div className="truncate flex-1">
                      <p className="truncate leading-snug">{conv.title || "Consultation"}</p>
                      {conv.updatedAt && (
                        <p className="text-[10px] text-gray-400 dark:text-gray-500 font-normal">
                          {new Date(conv.updatedAt).toLocaleDateString(undefined, {
                            month: "short",
                            day: "numeric",
                          })}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Delete Button on Hover */}
                {isSidebarOpen && (
                  <button
                    onClick={(e) => handleDeleteConversation(e, conv._id)}
                    title="Delete consultation"
                    className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-500 dark:hover:text-red-400 transition-opacity rounded"
                  >
                    <svg
                      className="w-3.5 h-3.5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      />
                    </svg>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-gray-50 dark:bg-gray-950">
        {/* Chat Header */}
        <div className="px-5 py-3.5 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            {!isSidebarOpen && (
              <button
                onClick={() => setIsSidebarOpen(true)}
                title="Open conversations"
                className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors mr-1 sm:hidden"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              </button>
            )}
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-violet-700 to-purple-800 flex items-center justify-center text-white font-bold shadow-xs text-sm">
              AI
            </div>
            <div>
              <h2 className="text-sm font-bold text-gray-900 dark:text-white leading-tight">
                MediQ Health Assistant
              </h2>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">
                {conversationId ? "Active Consultation" : "New Consultation • Powered by MCP & Gemini"}
              </p>
            </div>
          </div>

          {conversationId && (
            <button
              onClick={handleNewChat}
              className="text-xs text-violet-600 dark:text-violet-400 hover:underline font-medium sm:hidden"
            >
              + New Chat
            </button>
          )}
        </div>

        {/* Messages Stream */}
        {activeLoading ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center space-y-2">
              <div className="w-8 h-8 border-2 border-violet-600 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs text-gray-500 dark:text-gray-400">Loading conversation history...</p>
            </div>
          </div>
        ) : (
          <MessageList messages={messages} isLoading={isLoading} />
        )}

        {/* Bottom Input Bar */}
        <MessageInput
          input={input}
          setInput={setInput}
          onSend={handleSend}
          isLoading={isLoading || activeLoading}
        />
      </main>
    </div>
  );
}
