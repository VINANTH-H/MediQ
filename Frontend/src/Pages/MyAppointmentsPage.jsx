import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchMyAppointments } from "../Slices/appointmentSlice";

export default function MyAppointmentsPage() {
  const dispatch = useDispatch();
  const [filter, setFilter] = useState("all");

  const { appointments, appointmentsLoading, appointmentsError } = useSelector(
    (state) => state.appointment,
  );

  useEffect(() => {
    dispatch(fetchMyAppointments());
  }, [dispatch]);

  console.log("My Appointments:", appointments);
  if (appointmentsLoading) {
    return <p>Loading appointments...</p>;
  }

  if (appointmentsError) {
    return <p>{appointmentsError}</p>;
  }

  const filteredAppointments = appointments.filter((appointment) => {
    if (filter === "scheduled") {
      return true;
    }

    if (filter === "completed") {
      return appointment.status === "completed";
    }

    if (filter === "cancelled") {
      return appointment.status === "cancelled";
    }

    return true;
  });
  return (
    <>
      <h2>MyAppointments</h2>

      <div>
        {/* <button onClick={() => setFilter("all")}>All</button> */}

        <button onClick={() => setFilter("scheduled")}>Scheduled</button>

        <button onClick={() => setFilter("completed")}>Completed</button>

        <button onClick={() => setFilter("cancelled")}>Cancelled</button>
      </div>
      <div>
        {filteredAppointments.map((appointment) => {
          return (
            <div key={appointment._id}>
              <p>{appointment.doctor.name}</p>
              <p>Specialization: {appointment.doctor?.specialization}</p>
              <p>Date: {appointment.date}</p>
              <p>Time: {appointment.timeSlot}</p>
              <p>Symptoms: {appointment.symptoms || "None"}</p>
              <p>Status: {appointment.status}</p>
            </div>
          );
        })}
      </div>
    </>
  );
}
