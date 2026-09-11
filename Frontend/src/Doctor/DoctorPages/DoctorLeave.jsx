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

  // Load the doctor's existing blocked dates on mount
  useEffect(() => {
    dispatch(fetchMyDoctorProfile());
  }, [dispatch]);

  const handleBlockDate = async () => {
    if (!selectedDate) return;
    const result = await dispatch(blockDate(selectedDate));
    if (!result.error) {
      setSuccessMessage(`Date ${selectedDate} has been blocked successfully.`);
      setSelectedDate("");
      setTimeout(() => setSuccessMessage(""), 3000);
    }
  };

  const handleUnblockDate = async (date) => {
    const result = await dispatch(unblockDate(date));
    if (!result.error) {
      setSuccessMessage(`Date ${date} has been unblocked.`);
      setTimeout(() => setSuccessMessage(""), 3000);
    }
  };

  // Get today in local timezone for min date on the input
  const d = new Date();
  const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

  // Sort blocked dates ascending
  const sortedBlockedDates = [...blockedDates].sort();

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800">Leave Management</h1>
      <p className="mt-2 text-gray-600">
        Block dates when you are unavailable. Patients will not be able to book
        appointments on blocked dates.
      </p>

      {/* Block a New Date */}
      <div className="bg-white rounded-xl shadow-sm mt-8 p-6 max-w-md">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">
          Block a Date
        </h2>

        <div className="flex gap-3 items-center">
          <input
            type="date"
            value={selectedDate}
            min={today}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="border border-gray-300 rounded-lg px-4 py-2 flex-1"
          />
          <button
            onClick={handleBlockDate}
            disabled={!selectedDate || leaveLoading}
            className="bg-red-500 text-white px-5 py-2 rounded-lg font-semibold hover:bg-red-600 disabled:opacity-50"
          >
            {leaveLoading ? "Blocking..." : "Block Date"}
          </button>
        </div>

        {successMessage && (
          <p className="mt-3 text-green-600 font-medium">{successMessage}</p>
        )}

        {leaveError && (
          <p className="mt-3 text-red-500">
            {leaveError.error || leaveError.message || "Something went wrong"}
          </p>
        )}
      </div>

      {/* Blocked Dates List */}
      <div className="bg-white rounded-xl shadow-sm mt-6 p-6 max-w-md">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">
          Your Blocked Dates
        </h2>

        {sortedBlockedDates.length === 0 ? (
          <p className="text-gray-500">No dates are currently blocked.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {sortedBlockedDates.map((date) => (
              <li
                key={date}
                className="flex items-center justify-between border border-red-100 bg-red-50 rounded-lg px-4 py-3"
              >
                <span className="font-medium text-gray-700">
                  🔴 {date}
                </span>
                <button
                  onClick={() => handleUnblockDate(date)}
                  disabled={leaveLoading}
                  className="text-sm text-blue-600 hover:underline disabled:opacity-50"
                >
                  Unblock
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default DoctorLeave;
