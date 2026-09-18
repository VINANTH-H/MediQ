import { bookAppointment } from "../Slices/chatSlice";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";

export default function BookingInvoice({ data }) {
  const dispatch = useDispatch();
  const { bookingLoading, bookingStatus, bookingError } = useSelector(
    (state) => state.chat
  );

  const handleBookAppointment = () => {
    dispatch(
      bookAppointment({
        doctorId: data.doctorId,
        date: data.date,
        timeSlot: data.timeSlot,
        symptoms: data.symptom || "General Consultation",
      })
    );
  };

  const isBooked = bookingStatus === "booked";

  return (
    <div className="my-4 max-w-md bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden animate-fade-in">
      {/* Header */}
      <div className="bg-gradient-to-r from-violet-700 to-purple-800 p-4 text-white flex items-center justify-between">
        <div>
          <h3 className="font-bold text-sm">Consultation Invoice</h3>
          <p className="text-violet-200 text-xs mt-0.5">Please review before confirmation</p>
        </div>
        <span className="text-xl">🧾</span>
      </div>

      {/* Invoice Details */}
      <div className="p-5 space-y-4">
        {/* Doctor Info */}
        <div className="flex items-start justify-between border-b border-gray-100 pb-3">
          <div>
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Doctor</p>
            <h4 className="text-base font-bold text-gray-900 mt-0.5">
              {data.doctorName?.startsWith("Dr.") ? data.doctorName : `Dr. ${data.doctorName}`}
            </h4>
            <span className="inline-block text-xs font-semibold text-violet-700 bg-violet-50 px-2 py-0.5 rounded-md mt-1">
              {data.specialization}
            </span>
          </div>
        </div>

        {/* Date & Time Slot */}
        <div className="grid grid-cols-2 gap-3 bg-gray-50 p-3 rounded-xl border border-gray-100 text-xs">
          <div>
            <span className="text-gray-400 block mb-0.5">📅 Date</span>
            <span className="font-bold text-gray-800">{data.date}</span>
          </div>
          <div>
            <span className="text-gray-400 block mb-0.5">🕒 Time Slot</span>
            <span className="font-bold text-gray-800">{data.timeSlot}</span>
          </div>
        </div>

        {/* Patient Details */}
        <div className="text-xs text-gray-600 space-y-1 border-b border-gray-100 pb-3">
          <div className="flex justify-between">
            <span className="text-gray-400">Patient:</span>
            <span className="font-semibold text-gray-800">{data.patientName || "Patient"}</span>
          </div>
          {data.patientPhone && (
            <div className="flex justify-between">
              <span className="text-gray-400">Phone:</span>
              <span className="font-semibold text-gray-800">{data.patientPhone}</span>
            </div>
          )}
        </div>

        {/* Pricing Breakdown */}
        <div className="text-xs space-y-2">
          <div className="flex justify-between text-gray-600">
            <span>Consultation Fee</span>
            <span className="font-semibold text-gray-900">₹{data.fee || 500}</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>Service & Platform Tax</span>
            <span className="font-semibold text-gray-900">₹{data.tax || 0}</span>
          </div>
          <div className="flex justify-between text-sm font-bold text-gray-900 pt-2 border-t border-dashed border-gray-200">
            <span>Total Payable</span>
            <span className="text-violet-700 font-extrabold">₹{data.total || data.fee || 500}</span>
          </div>
        </div>

        {/* Error Feedback */}
        {bookingError && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-xs font-medium">
            {bookingError.error || bookingError.message || typeof bookingError === "string"
              ? bookingError
              : "Failed to book appointment"}
          </div>
        )}

        {/* Action Button */}
        {isBooked ? (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-center">
            <p className="text-emerald-800 font-bold text-sm flex items-center justify-center gap-1.5">
              <span>✓</span> Appointment Confirmed!
            </p>
            <Link
              to="/user/appointments"
              className="inline-block mt-2 text-xs text-emerald-700 font-semibold underline hover:text-emerald-900"
            >
              View in My Appointments →
            </Link>
          </div>
        ) : (
          <button
            onClick={handleBookAppointment}
            disabled={bookingLoading}
            className="w-full py-3 bg-violet-700 hover:bg-violet-800 text-white font-bold rounded-xl text-sm transition-colors shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {bookingLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"></div>
                <span>Booking Appointment...</span>
              </>
            ) : (
              <span>Confirm & Book Appointment →</span>
            )}
          </button>
        )}
      </div>
    </div>
  );
}