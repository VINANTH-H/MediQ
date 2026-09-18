import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchMyAppointments,
  cancelAppointment,
  completeAppointment,
} from "../../Slices/appointmentSlice";

const DoctorDashboard = () => {
  const dispatch = useDispatch();
  const [viewTab, setViewTab] = useState("today"); // 'today' | 'upcoming' | 'all'
  const [completingId, setCompletingId] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  const { appointments, appointmentsLoading, appointmentsError } = useSelector(
    (state) => state.appointment
  );

  useEffect(() => {
    dispatch(fetchMyAppointments());
  }, [dispatch]);

  // Local timezone date for calculations
  const d = new Date();
  const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

  // Filter appointments
  const todaysAppointments = appointments.filter((a) => a.date === today);
  const activeTodaysAppointments = appointments.filter(
    (a) => a.date === today && a.status === "scheduled"
  );
  const upcomingAppointments = appointments.filter(
    (a) => a.date > today && a.status === "scheduled"
  );
  const uniquePatients = new Set(
    appointments.filter((a) => a.status !== "cancelled").map((a) => a.patient?._id)
  );

  const handleComplete = (id) => {
    setCompletingId(id);
    dispatch(completeAppointment(id)).finally(() => setCompletingId(null));
  };

  const handleCancel = (id) => {
    if (window.confirm("Are you sure you want to cancel this appointment?")) {
      setCancellingId(id);
      dispatch(cancelAppointment(id)).finally(() => setCancellingId(null));
    }
  };

  // Table filtering based on active tab
  const displayedAppointments = appointments.filter((a) => {
    if (viewTab === "today") return a.date === today;
    if (viewTab === "upcoming") return a.date > today && a.status === "scheduled";
    return true; // 'all'
  });

  if (appointmentsLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-violet-100 border-t-violet-700 rounded-full animate-spin mb-4"></div>
        <p className="text-gray-500 font-medium text-sm">Loading your dashboard...</p>
      </div>
    );
  }

  if (appointmentsError) {
    return (
      <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
        {appointmentsError.message || appointmentsError.error || appointmentsError}
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-4 space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Doctor Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Welcome back. Here is your overview and patient appointment schedule.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[
          {
            label: "Today's Scheduled",
            value: activeTodaysAppointments.length,
            icon: "📅",
            subtext: `${todaysAppointments.length} total today`,
            color: "text-violet-700 dark:text-violet-400",
            bg: "bg-violet-50/60 dark:bg-violet-950/60",
          },
          {
            label: "Upcoming Consultations",
            value: upcomingAppointments.length,
            icon: "🗓️",
            subtext: "Future bookings",
            color: "text-blue-600 dark:text-blue-400",
            bg: "bg-blue-50/60 dark:bg-blue-950/60",
          },
          {
            label: "Total Patients Treated",
            value: uniquePatients.size,
            icon: "👥",
            subtext: "Unique patients",
            color: "text-emerald-600 dark:text-emerald-400",
            bg: "bg-emerald-50/60 dark:bg-emerald-950/60",
          },
        ].map(({ label, value, icon, subtext, color, bg }) => (
          <div
            key={label}
            className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 shadow-xs hover:shadow-sm transition-all"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">{label}</span>
              <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center text-lg`}>
                {icon}
              </div>
            </div>
            <p className={`text-3xl font-black mt-3 ${color}`}>{value}</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{subtext}</p>
          </div>
        ))}
      </div>

      {/* Appointments Table Card */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-xs overflow-hidden">
        {/* Table Header with Tabs */}
        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-gray-900 dark:text-white">Patient Appointments</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              Manage patient consultations, mark attendance, and review symptoms.
            </p>
          </div>

          {/* View Filter Tabs */}
          <div className="flex items-center bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
            {[
              { id: "today", label: `Today (${todaysAppointments.length})` },
              { id: "upcoming", label: `Upcoming (${upcomingAppointments.length})` },
              { id: "all", label: `All (${appointments.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setViewTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  viewTab === tab.id
                    ? "bg-white dark:bg-gray-700 text-violet-700 dark:text-violet-300 shadow-xs"
                    : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-gray-50/75 dark:bg-gray-800/50 text-gray-500 dark:text-gray-400 text-xs font-bold uppercase tracking-wider border-b border-gray-100 dark:border-gray-800">
                <th className="px-6 py-3.5">Schedule</th>
                <th className="px-6 py-3.5">Patient Details</th>
                <th className="px-6 py-3.5">Age / Gender</th>
                <th className="px-6 py-3.5">Reported Symptoms</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {displayedAppointments.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-16 text-center text-gray-400 dark:text-gray-500">
                    <div className="w-12 h-12 bg-gray-50 dark:bg-gray-800 rounded-2xl flex items-center justify-center text-2xl mx-auto mb-2">
                      📅
                    </div>
                    <p className="text-sm font-semibold text-gray-600 dark:text-gray-300">No appointments found in this view.</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">Your schedule is currently clear.</p>
                  </td>
                </tr>
              ) : (
                displayedAppointments.map((appointment) => {
                  const isToday = appointment.date === today;

                  return (
                    <tr key={appointment._id} className="hover:bg-gray-50/70 dark:hover:bg-gray-800/40 transition-colors">
                      {/* Schedule */}
                      <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-gray-900 dark:text-white">{appointment.timeSlot}</span>
                        </div>
                        <span className={`text-xs ${isToday ? "text-violet-700 dark:text-violet-400 font-semibold" : "text-gray-400 dark:text-gray-500"}`}>
                          {isToday ? "Today" : appointment.date}
                        </span>
                      </td>

                      {/* Patient Name & Contact */}
                      <td className="px-6 py-4">
                        <p className="font-bold text-gray-900 dark:text-white">{appointment.patient?.name || "Patient"}</p>
                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{appointment.patient?.email || appointment.patient?.phno || ""}</p>
                      </td>

                      {/* Age & Gender */}
                      <td className="px-6 py-4 text-gray-600 dark:text-gray-300 text-xs font-medium">
                        {appointment.patient?.age && appointment.patient?.gender ? (
                          <span className="px-2.5 py-1 bg-gray-100 dark:bg-gray-800 rounded-lg text-gray-700 dark:text-gray-300">
                            {appointment.patient.age}Y • {appointment.patient.gender}
                          </span>
                        ) : appointment.patient?.age ? (
                          <span className="px-2.5 py-1 bg-gray-100 dark:bg-gray-800 rounded-lg text-gray-700 dark:text-gray-300">
                            {appointment.patient.age}Y
                          </span>
                        ) : appointment.patient?.gender ? (
                          <span className="px-2.5 py-1 bg-gray-100 dark:bg-gray-800 rounded-lg text-gray-700 dark:text-gray-300">
                            {appointment.patient.gender}
                          </span>
                        ) : (
                          <span className="text-gray-400 dark:text-gray-500 italic">Not specified</span>
                        )}
                      </td>

                      {/* Symptoms */}
                      <td className="px-6 py-4 text-gray-600 dark:text-gray-300 text-xs max-w-xs">
                        {appointment.symptoms ? (
                          <span className="line-clamp-2 italic text-gray-700 dark:text-gray-300">"{appointment.symptoms}"</span>
                        ) : (
                          <span className="text-gray-400 dark:text-gray-500">—</span>
                        )}
                      </td>

                      {/* Status Badge */}
                      <td className="px-6 py-4">
                        {appointment.status === "completed" && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                            Completed
                          </span>
                        )}
                        {appointment.status === "cancelled" && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                            Cancelled
                          </span>
                        )}
                        {appointment.status === "scheduled" && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-900">
                            <span className="w-1.5 h-1.5 rounded-full bg-violet-600"></span>
                            Scheduled
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 text-right">
                        {appointment.status === "scheduled" ? (
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleComplete(appointment._id)}
                              disabled={completingId === appointment._id}
                              className="px-3 py-1.5 text-xs font-bold bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 rounded-lg transition-colors cursor-pointer border border-emerald-200 dark:border-emerald-800 shadow-2xs disabled:opacity-50"
                            >
                              {completingId === appointment._id ? "Completing..." : "✓ Complete"}
                            </button>
                            <button
                              onClick={() => handleCancel(appointment._id)}
                              disabled={cancellingId === appointment._id}
                              className="px-2.5 py-1.5 text-xs font-bold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/60 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                            >
                              {cancellingId === appointment._id ? "..." : "Cancel"}
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;
