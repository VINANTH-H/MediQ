export default function MessageInput({ input, setInput, onSend, isLoading }) {
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (input.trim() && !isLoading) {
        onSend();
      }
    }
  };

  const isButtonDisabled = !input.trim() || isLoading;

  return (
    <div className="p-4 bg-white/90 backdrop-blur-xs border-t border-gray-100">
      <div className="max-w-4xl mx-auto">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!isButtonDisabled) onSend();
          }}
          className="flex items-center gap-3 bg-gray-50 border border-gray-200 rounded-2xl p-1.5 pl-4 focus-within:border-violet-700 focus-within:ring-2 focus-within:ring-violet-700/20 focus-within:bg-white transition-all shadow-xs"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              isLoading
                ? "MediQ AI is analyzing..."
                : "Describe your symptoms or ask a medical question..."
            }
            disabled={isLoading}
            className="flex-1 bg-transparent border-none text-gray-900 text-sm focus:outline-hidden placeholder-gray-400 py-2"
          />

          <button
            type="submit"
            disabled={isButtonDisabled}
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all cursor-pointer shrink-0 ${
              isButtonDisabled
                ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                : "bg-violet-700 text-white hover:bg-violet-800 shadow-xs"
            }`}
          >
            {isLoading ? (
              <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"></div>
            ) : (
              <span className="text-base font-bold">↑</span>
            )}
          </button>
        </form>

        <p className="text-[11px] text-gray-400 text-center mt-2">
          MediQ AI offers health suggestions and doctor matching. For emergencies, please call your local hospital.
        </p>
      </div>
    </div>
  );
}