import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchMyDoctorProfile, blockDate, unblockDate } from "../../Slices/doctorSlice";

const DoctorLeave = () => {
  const dispatch = useDispatch();
  const { blockedDates, leaveLoading, leaveError } = useSelector(
    (state) => state.doctor
  );

  const [selectedDate, setSelectedDate] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [unblockingDate, setUnblockingDate] = useState(null);

  useEffect(() => {
    dispatch(fetchMyDoctorProfile());
  }, [dispatch]);

  const handleBlockDate = async () => {
    if (!selectedDate) return;
    const result = await dispatch(blockDate(selectedDate));
    if (!result.error) {
      setSuccessMessage(`Date ${selectedDate} is now marked as Leave.`);
      setSelectedDate("");
      setTimeout(() => setSuccessMessage(""), 4000);
    }
  };

  const handleUnblockDate = async (date) => {
    setUnblockingDate(date);
    const result = await dispatch(unblockDate(date));
    setUnblockingDate(null);
    if (!result.error) {
      setSuccessMessage(`Date ${date} has been unblocked.`);
      setTimeout(() => setSuccessMessage(""), 4000);
    }
  };

  // Local timezone date for min date
  const d = new Date();
  const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

  const sortedBlockedDates = [...(blockedDates || [])].sort();

  return (
    <div className="max-w-5xl mx-auto px-4 py-4">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Leave & Availability Management</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Mark dates when you are away. Patients will not be able to book consultations on your blocked days.
        </p>
      </div>

      {/* Notification Toast */}
      {successMessage && (
        <div className="mb-6 p-4 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300 rounded-xl text-sm font-medium flex items-center justify-between shadow-xs animate-fade-in">
          <div className="flex items-center gap-2">
            <span className="text-emerald-600 dark:text-emerald-400 font-bold">✓</span>
            <span>{successMessage}</span>
          </div>
          <button
            onClick={() => setSuccessMessage("")}
            className="text-emerald-700 dark:text-emerald-400 hover:text-emerald-900 dark:hover:text-emerald-200 text-xs font-bold cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {leaveError && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 rounded-xl text-sm font-medium flex items-center gap-2">
          <span>⚠️</span>
          <span>{leaveError.error || leaveError.message || typeof leaveError === "string" ? leaveError : "Something went wrong"}</span>
        </div>
      )}

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column: Block a Date Card */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="border-b border-gray-100 dark:border-gray-800 pb-4">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Block a New Date</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              Select any upcoming day you wish to take off.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">
                Select Leave Date
              </label>
              <input
                type="date"
                value={selectedDate}
                min={today}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-violet-700 focus:border-transparent transition-all"
              />
            </div>

            <button
              onClick={handleBlockDate}
              disabled={!selectedDate || leaveLoading}
              className={`w-full py-3 px-4 font-bold rounded-xl text-sm transition-all flex items-center justify-center gap-2 shadow-xs ${
                !selectedDate || leaveLoading
                  ? "bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-600 border border-gray-200 dark:border-gray-700 cursor-not-allowed"
                  : "bg-violet-700 text-white hover:bg-violet-800 cursor-pointer"
              }`}
            >
              {leaveLoading && !unblockingDate ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"></div>
                  <span>Blocking Date...</span>
                </>
              ) : (
                <span>Mark as Leave Day</span>
              )}
            </button>
          </div>

          <div className="p-4 bg-violet-50/70 dark:bg-violet-950/40 border border-violet-100 dark:border-violet-900 rounded-xl text-xs text-violet-800 dark:text-violet-300 space-y-1">
            <p className="font-bold flex items-center gap-1.5">
              <span>💡</span> Patient Experience
            </p>
            <p className="text-violet-700 dark:text-violet-400 leading-relaxed">
              When patients view your schedule on a blocked date, they will be notified that you are on leave and won't be able to book slots.
            </p>
          </div>
        </div>

        {/* Right Column: Currently Blocked Dates */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="border-b border-gray-100 dark:border-gray-800 pb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">Your Scheduled Leaves</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                Dates when your appointment slots are currently closed.
              </p>
            </div>
            <span className="px-2.5 py-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-xs font-bold rounded-lg border border-gray-200 dark:border-gray-700">
              {sortedBlockedDates.length} Days
            </span>
          </div>

          {sortedBlockedDates.length === 0 ? (
            <div className="py-12 text-center">
              <div className="w-14 h-14 bg-gray-50 dark:bg-gray-800 text-gray-400 rounded-2xl flex items-center justify-center text-2xl mx-auto mb-3">
                🗓️
              </div>
              <h4 className="text-sm font-bold text-gray-800 dark:text-gray-200">No Leaves Scheduled</h4>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 max-w-xs mx-auto">
                You are currently available for patient bookings on all standard working days.
              </p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1 custom-scrollbar">
              {sortedBlockedDates.map((date) => (
                <div
                  key={date}
                  className="flex items-center justify-between p-3.5 bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 rounded-xl hover:border-gray-300 dark:hover:border-gray-600 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-red-100 dark:bg-red-950/70 text-red-600 dark:text-red-400 text-sm font-bold flex items-center justify-center">
                      🔴
                    </span>
                    <div>
                      <p className="text-sm font-bold text-gray-900 dark:text-white">{date}</p>
                      <span className="text-[11px] text-gray-400 dark:text-gray-500 font-medium">Slots Unavailable</span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleUnblockDate(date)}
                    disabled={leaveLoading}
                    className="px-3 py-1.5 text-xs font-bold text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/50 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {unblockingDate === date ? "Removing..." : "Remove"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DoctorLeave;

