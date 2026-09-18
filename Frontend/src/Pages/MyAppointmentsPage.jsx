import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { fetchMyAppointments, cancelAppointment } from "../Slices/appointmentSlice";
import RatingModal from "../Components/RatingModal";

export default function MyAppointmentsPage() {
  const dispatch = useDispatch();
  const [filter, setFilter] = useState("all");
  const [selectedAppointmentForRating, setSelectedAppointmentForRating] = useState(null);
  const [isRatingModalOpen, setIsRatingModalOpen] = useState(false);
  const [cancellingId, setCancellingId] = useState(null);

  const { appointments, appointmentsLoading, appointmentsError, cancelLoading } = useSelector(
    (state) => state.appointment
  );

  useEffect(() => {
    dispatch(fetchMyAppointments());
  }, [dispatch]);

  const handleOpenRating = (appointment) => {
    setSelectedAppointmentForRating(appointment);
    setIsRatingModalOpen(true);
  };

  const handleCloseRating = () => {
    setIsRatingModalOpen(false);
    setSelectedAppointmentForRating(null);
  };

  const handleCancel = (appointmentId) => {
    if (window.confirm("Are you sure you want to cancel this appointment?")) {
      setCancellingId(appointmentId);
      dispatch(cancelAppointment(appointmentId)).finally(() => {
        setCancellingId(null);
      });
    }
  };

  // Status counts
  const totalCount = appointments.length;
  const scheduledCount = appointments.filter((a) => a.status === "scheduled").length;
  const completedCount = appointments.filter((a) => a.status === "completed").length;
  const cancelledCount = appointments.filter((a) => a.status === "cancelled").length;

  const filteredAppointments = appointments.filter((appointment) => {
    if (filter === "all") return true;
    return appointment.status === filter;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case "completed":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            Completed
          </span>
        );
      case "cancelled":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
            Cancelled
          </span>
        );
      case "scheduled":
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-violet-50 dark:bg-violet-950/50 text-violet-700 dark:text-violet-400 border border-violet-200 dark:border-violet-800">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-600 dark:bg-violet-400"></span>
            Scheduled
          </span>
        );
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">My Appointments</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            View upcoming consultations, track past visits, and rate your doctors.
          </p>
        </div>
        <Link
          to="/user/doctors"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-700 text-white rounded-xl font-bold text-sm transition-colors shadow-xs self-start sm:self-auto cursor-pointer"
        >
          <span>+ Book New Appointment</span>
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 mb-8 bg-gray-100 dark:bg-gray-900 p-1.5 rounded-xl max-w-fit border border-transparent dark:border-gray-800">
        {[
          { id: "all", label: "All", count: totalCount },
          { id: "scheduled", label: "Scheduled", count: scheduledCount },
          { id: "completed", label: "Completed", count: completedCount },
          { id: "cancelled", label: "Cancelled", count: cancelledCount },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id)}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              filter === tab.id
                ? "bg-white dark:bg-gray-800 text-violet-700 dark:text-violet-400 shadow-xs"
                : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
            }`}
          >
            {tab.label}{" "}
            <span
              className={`ml-1 text-xs px-1.5 py-0.5 rounded-full ${
                filter === tab.id
                  ? "bg-violet-100 dark:bg-violet-950/60 text-violet-700 dark:text-violet-400"
                  : "bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300"
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Content Area */}
      {appointmentsLoading ? (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="w-10 h-10 border-4 border-violet-100 dark:border-violet-900 border-t-violet-700 dark:border-t-violet-400 rounded-full animate-spin mb-4"></div>
          <p className="text-gray-500 dark:text-gray-400 font-medium text-sm">Loading your appointments...</p>
        </div>
      ) : appointmentsError ? (
        <div className="p-4 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-xl text-red-600 dark:text-red-400 text-sm">
          {appointmentsError.message || appointmentsError.error || appointmentsError}
        </div>
      ) : filteredAppointments.length === 0 ? (
        /* Empty State */
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-12 text-center max-w-md mx-auto shadow-xs">
          <div className="w-16 h-16 bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-400 rounded-full flex items-center justify-center text-3xl mx-auto mb-4">
            📅
          </div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">No appointments found</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
            {filter === "all"
              ? "You haven't booked any doctor appointments yet."
              : `You have no ${filter} appointments.`}
          </p>
          <Link
            to="/user/doctors"
            className="inline-flex items-center justify-center px-6 py-2.5 bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-700 text-white rounded-xl font-bold text-sm transition-colors shadow-xs"
          >
            Find a Doctor
          </Link>
        </div>
      ) : (
        /* Appointments List */
        <div className="space-y-4">
          {filteredAppointments.map((appointment) => {
            const doctor = appointment.doctor || {};
            const docName = doctor.name?.startsWith("Dr.") ? doctor.name : `Dr. ${doctor.name || "Doctor"}`;

            return (
              <div
                key={appointment._id}
                className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 shadow-xs hover:shadow-md transition-shadow flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                {/* Left: Doctor & Schedule Info */}
                <div className="flex items-start gap-4 flex-1">
                  <div className="w-14 h-14 rounded-2xl bg-violet-100 dark:bg-violet-950/60 text-violet-700 dark:text-violet-400 font-bold text-2xl flex items-center justify-center shrink-0">
                    {doctor.name ? doctor.name.charAt(0).toUpperCase() : "👨‍⚕️"}
                  </div>

                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white">{docName}</h3>
                      <span className="px-2.5 py-0.5 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-xs font-semibold rounded-md">
                        {doctor.specialization || "Specialist"}
                      </span>
                      {getStatusBadge(appointment.status)}
                      {appointment.paymentStatus === "paid" && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                          <span>✓</span> Paid ₹{appointment.amount || doctor.fee || 300}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-1 gap-x-4 text-xs text-gray-500 dark:text-gray-400">
                      <div className="flex items-center gap-1.5">
                        <span className="text-gray-400 dark:text-gray-500">📅</span>
                        <span className="font-semibold text-gray-700 dark:text-gray-200">{appointment.date}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-gray-400 dark:text-gray-500">🕒</span>
                        <span className="font-semibold text-gray-700 dark:text-gray-200">{appointment.timeSlot}</span>
                      </div>
                      {doctor.hospital && (
                        <div className="flex items-center gap-1.5 sm:col-span-2">
                          <span className="text-gray-400 dark:text-gray-500">🏥</span>
                          <span className="text-gray-700 dark:text-gray-300">{doctor.hospital}{doctor.address ? `, ${doctor.address}` : ""}</span>
                        </div>
                      )}
                      {appointment.symptoms && (
                        <div className="flex items-start gap-1.5 sm:col-span-2 mt-1">
                          <span className="text-gray-400 dark:text-gray-500">📝</span>
                          <span className="italic text-gray-600 dark:text-gray-300">Symptoms: {appointment.symptoms}</span>
                        </div>
                      )}
                    </div>

                    {/* Given Rating Display if rated */}
                    {appointment.isRated && appointment.review && (
                      <div className="mt-3 p-3 bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-800/60 rounded-xl flex items-start gap-2.5">
                        <span className="text-amber-500 text-base leading-none">★</span>
                        <div className="text-xs">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-gray-900 dark:text-white">
                              Your Rating: {appointment.review.rating}/5
                            </span>
                            <span className="text-amber-600 dark:text-amber-400 font-semibold">
                              {"★".repeat(appointment.review.rating)}
                            </span>
                          </div>
                          {appointment.review.comment && (
                            <p className="text-gray-600 dark:text-gray-300 mt-0.5 italic">
                              "{appointment.review.comment}"
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right: Actions */}
                <div className="flex md:flex-col items-center md:items-end justify-between border-t md:border-t-0 pt-4 md:pt-0 border-gray-100 dark:border-gray-800 gap-3 shrink-0">
                  {/* Fee badge */}
                  {doctor.fee && (
                    <div className="text-right">
                      <span className="text-xs text-gray-400 dark:text-gray-500 block">Consultation Fee</span>
                      <span className="text-base font-bold text-gray-900 dark:text-white">₹{doctor.fee}</span>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    {/* View Doctor Profile */}
                    {doctor._id && (
                      <Link
                        to={`/user/doctors/${doctor._id}`}
                        className="px-3.5 py-2 text-xs font-bold text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-xl transition-colors cursor-pointer"
                      >
                        Doctor Info
                      </Link>
                    )}

                    {/* Cancel button if scheduled */}
                    {appointment.status === "scheduled" && (
                      <button
                        onClick={() => handleCancel(appointment._id)}
                        disabled={cancellingId === appointment._id || cancelLoading}
                        className="px-4 py-2 text-xs font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 hover:bg-red-100 dark:hover:bg-red-900/40 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {cancellingId === appointment._id ? "Cancelling..." : "Cancel"}
                      </button>
                    )}

                    {/* Rate Doctor button for completed appointments */}
                    {appointment.status === "completed" && (
                      <button
                        onClick={() => handleOpenRating(appointment)}
                        className={`px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer shadow-xs flex items-center gap-1.5 ${
                          appointment.isRated
                            ? "bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 border border-amber-300 dark:border-amber-700 hover:bg-amber-100 dark:hover:bg-amber-900/50"
                            : "bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-700 text-white"
                        }`}
                      >
                        <span>★</span>
                        <span>{appointment.isRated ? "Edit Rating" : "Rate Doctor"}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Interactive Rating Modal */}
      <RatingModal
        isOpen={isRatingModalOpen}
        onClose={handleCloseRating}
        appointment={selectedAppointmentForRating}
      />
    </div>
  );
}
