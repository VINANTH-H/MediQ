import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchMyAppointments,
  cancelAppointment,
  completeAppointment,
} from "../../Slices/appointmentSlice";

const DoctorDashboard = () => {
  const dispatch = useDispatch();

  const { appointments, appointmentsLoading, appointmentsError } = useSelector(
    (state) => state.appointment
  );

  useEffect(() => {
    dispatch(fetchMyAppointments());
  }, [dispatch]);

  // Use local timezone date (YYYY-MM-DD) instead of UTC to fix midnight rollover bugs
  const d = new Date();
  const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

  const todaysAppointments = appointments.filter((a) => a.date === today);
  const upcomingAppointments = appointments.filter((a) => a.date > today);
  const uniquePatients = new Set(appointments.map((a) => a.patient?._id));

  if (appointmentsLoading) {
    return (
      <div className="flex items-center justify-center h-48">
        <p className="text-gray-500">Loading appointments...</p>
      </div>
    );
  }

  if (appointmentsError) {
    return (
      <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
        {appointmentsError}
      </div>
    );
  }

  const statusColors = {
    scheduled: "bg-violet-50 text-violet-700",
    completed: "bg-green-50 text-green-700",
    cancelled: "bg-red-50 text-red-600",
  };

  return (
    <div>

      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-gray-500">Welcome back, Doctor. Here's your overview for today.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        {[
          { label: "Today's Appointments", value: todaysAppointments.length, icon: "📅", color: "text-violet-700" },
          { label: "Upcoming Appointments", value: upcomingAppointments.length, icon: "🗓️", color: "text-blue-600" },
          { label: "Total Patients", value: uniquePatients.size, icon: "👥", color: "text-green-600" },
        ].map(({ label, value, icon, color }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500 font-medium">{label}</p>
              <span className="text-2xl">{icon}</span>
            </div>
            <p className={`text-3xl font-bold mt-3 ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Today's Appointments Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-900">Today's Appointments</h2>
          <p className="text-sm text-gray-500 mt-0.5">{today}</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs font-semibold uppercase tracking-wider">
                <th className="px-6 py-3">Time Slot</th>
                <th className="px-6 py-3">Patient</th>
                <th className="px-6 py-3">Age / Gender</th>
                <th className="px-6 py-3">Symptoms</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {todaysAppointments.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-gray-400">
                    No appointments scheduled for today.
                  </td>
                </tr>
              ) : (
                todaysAppointments.map((appointment) => (
                  <tr key={appointment._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-900">{appointment.timeSlot}</td>
                    <td className="px-6 py-4 font-medium text-gray-900">{appointment.patient?.name}</td>
                    <td className="px-6 py-4 text-gray-500">
                      {appointment.patient?.age ? `${appointment.patient.age}Y` : "N/A"}{" "}
                      {appointment.patient?.gender ? appointment.patient.gender.charAt(0) : ""}
                    </td>
                    <td className="px-6 py-4 text-gray-500">
                      {appointment.symptoms || "—"}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${statusColors[appointment.status] || "bg-gray-100 text-gray-600"}`}>
                        {appointment.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {appointment.status === "scheduled" && (
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => dispatch(completeAppointment(appointment._id))}
                            className="text-emerald-600 hover:text-emerald-800 font-semibold text-xs bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-md transition-colors cursor-pointer"
                          >
                            ✓ Complete
                          </button>
                          <button
                            onClick={() => dispatch(cancelAppointment(appointment._id))}
                            className="text-red-500 hover:text-red-700 font-medium text-xs hover:underline transition-colors cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default DoctorDashboard;
