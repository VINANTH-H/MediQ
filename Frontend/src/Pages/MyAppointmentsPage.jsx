import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchMyAppointments } from "../Slices/appointmentSlice";

export default function  MyAppointmentsPage(){
const dispatch = useDispatch();

const {
  appointments,
  appointmentsLoading,
  appointmentsError,
} = useSelector((state) => state.appointment);

useEffect(() => {
  dispatch(fetchMyAppointments());
}, [dispatch]);

console.log("My Appointments:", appointments);
    return (
        <>
        <h2>MyAppointmentsPage</h2>
        </>
    )
}