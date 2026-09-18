import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { submitRating, resetRatingState } from "../Slices/appointmentSlice";

const ratingLabels = {
  1: "Poor experience",
  2: "Fair, could be better",
  3: "Good consultation",
  4: "Very good & helpful",
  5: "Excellent doctor & service!",
};

export default function RatingModal({ isOpen, onClose, appointment }) {
  const dispatch = useDispatch();
  const { ratingLoading, ratingError, ratingSuccess } = useSelector(
    (state) => state.appointment
  );

  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");

  useEffect(() => {
    if (appointment?.review) {
      setRating(appointment.review.rating || 5);
      setComment(appointment.review.comment || "");
    } else {
      setRating(5);
      setComment("");
    }
  }, [appointment, isOpen]);

  useEffect(() => {
    if (ratingSuccess) {
      const timer = setTimeout(() => {
        dispatch(resetRatingState());
        onClose();
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [ratingSuccess, dispatch, onClose]);

  if (!isOpen || !appointment) return null;

  const doctorName = appointment.doctor?.name?.startsWith("Dr.")
    ? appointment.doctor.name
    : `Dr. ${appointment.doctor?.name || "Doctor"}`;

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(
      submitRating({
        appointmentId: appointment._id,
        rating,
        comment,
      })
    );
  };

  const currentDisplayRating = hoverRating || rating;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-black/80 backdrop-blur-xs transition-opacity animate-fade-in">
      <div 
        className="bg-white dark:bg-gray-900 rounded-2xl max-w-md w-full border border-gray-100 dark:border-gray-800 shadow-2xl overflow-hidden transform transition-all scale-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-violet-700 to-purple-800 p-6 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white text-lg transition-colors cursor-pointer"
          >
            ✕
          </button>

          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-white text-violet-700 font-bold text-2xl flex items-center justify-center shadow-md">
              {appointment.doctor?.name?.charAt(0).toUpperCase() || "D"}
            </div>
            <div>
              <h3 className="text-xl font-bold">{doctorName}</h3>
              <p className="text-violet-200 text-sm">{appointment.doctor?.specialization}</p>
              <p className="text-violet-300 text-xs mt-0.5">
                Appointment: {appointment.date} • {appointment.timeSlot}
              </p>
            </div>
          </div>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Success State */}
          {ratingSuccess ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-green-100 dark:bg-green-950/60 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center text-3xl mx-auto mb-4 animate-bounce">
                ✓
              </div>
              <h4 className="text-lg font-bold text-gray-900 dark:text-white">Rating Submitted!</h4>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Thank you for helping other patients with your feedback.
              </p>
            </div>
          ) : (
            <>
              {/* Star Rating Section */}
              <div className="text-center">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  How was your consultation experience?
                </label>

                {/* Stars */}
                <div className="flex justify-center items-center gap-2 my-3">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="text-3xl sm:text-4xl transition-transform hover:scale-125 focus:outline-hidden cursor-pointer"
                    >
                      <span
                        className={
                          star <= currentDisplayRating
                            ? "text-amber-400 drop-shadow-xs"
                            : "text-gray-200 dark:text-gray-700"
                        }
                      >
                        ★
                      </span>
                    </button>
                  ))}
                </div>

                {/* Rating description */}
                <p className="text-xs font-semibold text-violet-700 dark:text-violet-400 min-h-[1.25rem]">
                  {ratingLabels[currentDisplayRating]}
                </p>
              </div>

              {/* Review / Comment Textarea */}
              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">
                  Write a Review (Optional)
                </label>
                <textarea
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share details about the doctor's diagnosis, friendliness, or clinic experience..."
                  maxLength={500}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 text-sm focus:outline-hidden focus:ring-2 focus:ring-violet-700 focus:border-transparent transition-all resize-none"
                />
                <div className="text-right text-xs text-gray-400 dark:text-gray-500 mt-1">
                  {comment.length}/500
                </div>
              </div>

              {/* Error Message */}
              {ratingError && (
                <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-lg text-red-600 dark:text-red-400 text-xs font-medium">
                  {ratingError.error || ratingError.message || typeof ratingError === "string" ? ratingError : "Failed to submit rating"}
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={ratingLoading}
                  className="flex-1 py-2.5 px-4 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-semibold rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={ratingLoading}
                  className="flex-1 py-2.5 px-4 bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-700 text-white font-bold rounded-xl transition-colors shadow-sm text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
                >
                  {ratingLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <span>{appointment.isRated ? "Update Rating" : "Submit Rating"}</span>
                  )}
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
