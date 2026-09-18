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
  const user = useSelector((state) => state.auth?.user || state.user?.profile);
  const navigate = useNavigate();

  useEffect(() => {
    if (bookingSuccess) {
      dispatch(resetBookingState());
      navigate("/user/appointments");
    }
  }, [bookingSuccess, navigate, dispatch]);

  useEffect(() => {
    if (isModalOpen) {
      dispatch(resetBookingState());
    }
  }, [isModalOpen, dispatch]);

  if (!isModalOpen) {
    return null;
  }

  const handleConfirmBooking = () => {
    if (!modalDate || !selectedSlot) {
      return;
    }
    dispatch(resetBookingState());
    dispatch(
      bookAppointment({
        doctorId: selectedDoctor._id,
        date: modalDate,
        timeSlot: selectedSlot,
        symptoms,
        user,
      })
    );
  };

  const closeModal = () => {
    setIsModalOpen(false);
    dispatch(resetBookingState());
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 dark:bg-black/75 backdrop-blur-sm">
      
      {/* Modal Container */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto overflow-x-hidden relative flex flex-col border border-gray-100 dark:border-gray-800">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center sticky top-0 bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm z-10">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Book Appointment</h2>
            <p className="text-sm text-violet-700 dark:text-violet-400 font-medium mt-0.5">
              with {selectedDoctor.name.startsWith("Dr.") ? selectedDoctor.name : `Dr. ${selectedDoctor.name}`}
            </p>
          </div>
          <button 
            onClick={closeModal}
            className="w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-600 dark:hover:text-gray-200 transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          
          {/* Date Picker */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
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
              className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-xl text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-700 focus:border-transparent transition shadow-sm"
            />
          </div>

          {/* Time Slots */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Select Time Slot <span className="text-red-500">*</span>
            </label>

            {!modalDate && (
              <div className="p-4 bg-gray-50 dark:bg-gray-800/60 rounded-xl border border-gray-100 dark:border-gray-800 text-center">
                <p className="text-gray-500 dark:text-gray-400 text-sm">Please select a date to view available slots.</p>
              </div>
            )}

            {modalDate && slotsLoading && (
              <div className="flex justify-center p-8 bg-gray-50 dark:bg-gray-800/60 rounded-xl border border-gray-100 dark:border-gray-800">
                <div className="w-8 h-8 border-4 border-violet-100 dark:border-violet-900 border-t-violet-700 dark:border-t-violet-400 rounded-full animate-spin"></div>
              </div>
            )}

            {modalDate && slotsError && (
              <div className="p-4 bg-red-50 dark:bg-red-950/40 border border-red-100 dark:border-red-900 text-red-600 dark:text-red-400 text-sm text-center">
                {slotsError.error || slotsError.message || slotsError}
              </div>
            )}

            {modalDate && !slotsLoading && !slotsError && slots.length === 0 && (
              <div className="p-4 bg-orange-50 dark:bg-orange-950/40 border border-orange-100 dark:border-orange-900 text-center">
                <p className="text-orange-700 dark:text-orange-400 text-sm font-medium">No slots are available on this date.</p>
                <p className="text-orange-600/70 dark:text-orange-400/70 text-xs mt-1">Try selecting a different date.</p>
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
                        py-2.5 px-2 text-sm font-medium rounded-xl transition-all border cursor-pointer
                        ${isBooked ? 'bg-gray-50 dark:bg-gray-800/40 border-gray-100 dark:border-gray-800 text-gray-400 dark:text-gray-600 cursor-not-allowed opacity-60' : ''}
                        ${!isBooked && !isSelected ? 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:border-violet-400 hover:text-violet-700 dark:hover:text-violet-400 hover:shadow-sm' : ''}
                        ${isSelected ? 'bg-violet-700 dark:bg-violet-600 border-violet-700 dark:border-violet-600 text-white shadow-md ring-2 ring-violet-700 dark:ring-violet-500 ring-offset-2 ring-offset-white dark:ring-offset-gray-900' : ''}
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
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Symptoms (Optional)
            </label>
            <textarea
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder="Briefly describe your symptoms or reason for visit..."
              rows={3}
              className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-xl text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-violet-700 focus:border-transparent transition shadow-sm resize-none"
            />
          </div>

          {/* Error Banner */}
          {bookingError && (
            <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-lg text-red-600 dark:text-red-400 text-sm font-medium">
              ⚠️ {bookingError.error || bookingError.message || bookingError}
            </div>
          )}

        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 flex gap-3 mt-auto rounded-b-2xl">
          <button 
            onClick={closeModal}
            className="flex-1 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 rounded-xl font-bold hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors shadow-sm cursor-pointer"
          >
            Cancel
          </button>
          
          <button
            onClick={handleConfirmBooking}
            disabled={!modalDate || !selectedSlot || bookingLoading}
            className="flex-1 py-3 bg-violet-700 dark:bg-violet-600 text-white rounded-xl font-bold hover:bg-violet-800 dark:hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm cursor-pointer flex items-center justify-center gap-2"
          >
            {bookingLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"></div>
                <span>Processing Payment...</span>
              </>
            ) : (
              <span>Pay ₹{selectedDoctor?.fee || 300} & Book →</span>
            )}
          </button>
        </div>

      </div>
    </div>
  );
};

export default BookingModal;