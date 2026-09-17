import { useDispatch, useSelector } from "react-redux";
import { bookAppointment, resetBookingState } from "../Slices/appointmentSlice";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";

const BookingModal = ({
  isModalOpen,
  setIsModalOpen,
  selectedDoctor,
  modalDate,
  setModalDate,
  slots,
  slotsLoading,
  slotsError,
  selectedSlot,
  setSelectedSlot,
  setSymptoms,
  symptoms
}) => {
  const dispatch = useDispatch();
  const { bookingLoading, bookingError, bookingSuccess } = useSelector(
    (state) => state.appointment
  );
  const navigate = useNavigate();

  useEffect(() => {
    if (bookingSuccess) {
      dispatch(resetBookingState());
      navigate("/user/appointments");
    }
  }, [bookingSuccess, navigate, dispatch]);

  if (!isModalOpen) {
    return null;
  }

  const handleConfirmBooking = () => {
    if (!modalDate || !selectedSlot) {
      return;
    }
    dispatch(
      bookAppointment({
        doctorId: selectedDoctor._id,
        date: modalDate,
        timeSlot: selectedSlot,
        symptoms,
      })
    );
  };

  const closeModal = () => {
    setIsModalOpen(false);
    dispatch(resetBookingState());
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm">
      
      {/* Modal Container */}
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto overflow-x-hidden relative flex flex-col">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center sticky top-0 bg-white/95 backdrop-blur-sm z-10">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Book Appointment</h2>
            <p className="text-sm text-violet-700 font-medium mt-0.5">
              with {selectedDoctor.name.startsWith("Dr.") ? selectedDoctor.name : `Dr. ${selectedDoctor.name}`}
            </p>
          </div>
          <button 
            onClick={closeModal}
            className="w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          
          {/* Date Picker */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Select Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={modalDate}
              onChange={(e) => {
                setModalDate(e.target.value);
                setSelectedSlot("");
              }}
              min={new Date().toISOString().split("T")[0]}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-violet-700 focus:border-transparent transition shadow-sm"
            />
          </div>

          {/* Time Slots */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Select Time Slot <span className="text-red-500">*</span>
            </label>

            {!modalDate && (
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 text-center">
                <p className="text-gray-500 text-sm">Please select a date to view available slots.</p>
              </div>
            )}

            {modalDate && slotsLoading && (
              <div className="flex justify-center p-8 bg-gray-50 rounded-xl border border-gray-100">
                <div className="w-8 h-8 border-4 border-violet-100 border-t-violet-700 rounded-full animate-spin"></div>
              </div>
            )}

            {modalDate && slotsError && (
              <div className="p-4 bg-red-50 rounded-xl border border-red-100 text-red-600 text-sm text-center">
                {slotsError.error || slotsError.message || slotsError}
              </div>
            )}

            {modalDate && !slotsLoading && !slotsError && slots.length === 0 && (
              <div className="p-4 bg-orange-50 rounded-xl border border-orange-100 text-center">
                <p className="text-orange-700 text-sm font-medium">No slots are available on this date.</p>
                <p className="text-orange-600/70 text-xs mt-1">Try selecting a different date.</p>
              </div>
            )}

            {modalDate && !slotsLoading && slots.length > 0 && (
              <div className="grid grid-cols-3 gap-3">
                {slots.map((slot) => {
                  const isSelected = selectedSlot === slot.timeSlot;
                  const isBooked = slot.isBooked;

                  return (
                    <button
                      key={slot.timeSlot}
                      disabled={isBooked}
                      onClick={() => setSelectedSlot(slot.timeSlot)}
                      className={`
                        py-2.5 px-2 text-sm font-medium rounded-xl transition-all border
                        ${isBooked ? 'bg-gray-50 border-gray-100 text-gray-400 cursor-not-allowed opacity-60' : ''}
                        ${!isBooked && !isSelected ? 'bg-white border-gray-200 text-gray-700 hover:border-violet-400 hover:text-violet-700 hover:shadow-sm' : ''}
                        ${isSelected ? 'bg-violet-700 border-violet-700 text-white shadow-md ring-2 ring-violet-700 ring-offset-2 ring-offset-white' : ''}
                      `}
                    >
                      {slot.timeSlot}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Symptoms */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Symptoms (Optional)
            </label>
            <textarea
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder="Briefly describe your symptoms or reason for visit..."
              rows={3}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-violet-700 focus:border-transparent transition shadow-sm resize-none"
            />
          </div>

          {/* Error Banner */}
          {bookingError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm font-medium">
              ⚠️ {bookingError.error || bookingError.message || bookingError}
            </div>
          )}

        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-gray-100 bg-gray-50 flex gap-3 mt-auto rounded-b-2xl">
          <button 
            onClick={closeModal}
            className="flex-1 py-3 bg-white border border-gray-200 text-gray-700 rounded-xl font-bold hover:bg-gray-100 transition-colors shadow-sm"
          >
            Cancel
          </button>
          
          <button
            onClick={handleConfirmBooking}
            disabled={!modalDate || !selectedSlot || bookingLoading}
            className="flex-1 py-3 bg-violet-700 text-white rounded-xl font-bold hover:bg-violet-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
          >
            {bookingLoading ? "Booking..." : "Confirm"}
          </button>
        </div>

      </div>
    </div>
  );
};

export default BookingModal;