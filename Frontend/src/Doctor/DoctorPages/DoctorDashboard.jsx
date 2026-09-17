import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchMyAppointments,
  cancelAppointment,
} from "../../Slices/appointmentSlice";

const DoctorDashboard = () => {
  const dispatch = useDispatch();

  const { appointments, appointmentsLoading, appointmentsError } = useSelector(
    (state) => state.appointment,
  );

  useEffect(() => {
    dispatch(fetchMyAppointments());
  }, [dispatch]);

  // Use local timezone date (YYYY-MM-DD) instead of UTC to fix midnight rollover bugs
  const d = new Date();
  const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  // todaysAppointments
  const todaysAppointments = appointments.filter(
    (appointment) => appointment.date === today,
  );

  // upcomingAppointments
  const upcomingAppointments = appointments.filter(
    (appointment) => appointment.date > today,
  );

  // Total Unique patients
  const uniquePatients = new Set(
    appointments.map((appointment) => appointment.patient?._id),
  );

  if (appointmentsLoading) {
    return <p>Loading appointments...</p>;
  }

  if (appointmentsError) {
    return <p className="text-red-600">{appointmentsError}</p>;
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>

      <p className="mt-2 text-gray-600">Welcome back, Doctor.</p>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <p className="text-gray-500">Today's Appointments</p>
          <h2 className="text-3xl font-bold mt-2">
            {todaysAppointments.length}
          </h2>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm">
          <p className="text-gray-500">Upcoming Appointments</p>
          <h2 className="text-3xl font-bold mt-2">
            {upcomingAppointments.length}
          </h2>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm">
          <p className="text-gray-500">Total Patients</p>
          <h2 className="text-3xl font-bold mt-2">{uniquePatients.size}</h2>
        </div>
      </div>

      {/* Today's Patient Queue */}
      <div className="bg-white rounded-xl shadow-sm mt-8 p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-6">
          Today's Appointments
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b text-gray-500">
                <th className="pb-3">Time Slot</th>
                <th className="pb-3">Patient</th>
                <th className="pb-3">Age/Gender</th>
                <th className="pb-3">Symptoms</th>
                <th className="pb-3">Status</th>
                <th className="pb-3">Action</th>
              </tr>
            </thead>

            <tbody>
              {todaysAppointments.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-8 text-center text-gray-500">
                    No appointments scheduled for today.
                  </td>
                </tr>
              ) : (
                todaysAppointments.map((appointment) => (
                  <tr key={appointment._id} className="border-b">
                    <td className="py-4">{appointment.timeSlot}</td>

                    <td className="py-4">{appointment.patient?.name}</td>

                    <td className="py-4 text-sm text-gray-600">
                      {appointment.patient?.age ? `${appointment.patient.age}Y` : "N/A"} 
                      {appointment.patient?.gender ? appointment.patient.gender.charAt(0) : "N/A"}
                    </td>

                    <td className="py-4">
                      {appointment.symptoms || "No symptoms mentioned"}
                    </td>

                    <td className="py-4">
                      <span className="px-3 py-1 rounded-full text-sm">
                        {appointment.status}
                      </span>
                    </td>

                    <td className="py-4">
                      {appointment.status === "scheduled" && (
                        <button
                          onClick={() =>
                            dispatch(cancelAppointment(appointment._id))
                          }
                          className="text-red-600 hover:underline"
                        >
                          Cancel
                        </button>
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
