import Appointment from '../models/Appointment.js';
import Doctor from '../models/Doctor.js';
import User from '../models/User.js';
import Review from '../models/Review.js';
import { generateHourlySlots } from '../utils/timeUtils.js';

// @desc    Get all available time slots for a doctor on a specific date
// @route   GET /api/appointments/slots
// @access  Private (Registered users/patients)
export const getAvailableSlots = async (req, res) => {
    try {
        const { doctorId, date } = req.query;

        if (!doctorId || !date) {
            return res.status(400).json({ error: 'Doctor ID and Date are required' });
        }

        // 1. Fetch the doctor's availability ranges
        const doctor = await Doctor.findById(doctorId);
        if (!doctor) {
            return res.status(404).json({ error: 'Doctor not found' });
        }

        if (doctor.status !== 'approved') {
            return res.status(400).json({ error: 'Doctor is not approved to take appointments' });
        }

        // 2a. Check if the doctor has blocked this date (on leave)
        if (doctor.blockedDates && doctor.blockedDates.includes(date)) {
            return res.json({
                date,
                doctorName: doctor.name,
                onLeave: true,
                totalSlots: 0,
                freeSlotsCount: 0,
                slots: [],
                message: 'Doctor is on leave on this date'
            });
        }


        // 2. Generate all possible hourly slots for the doctor
        let allSlots = [];
        doctor.availableTime.forEach(range => {
            allSlots = allSlots.concat(generateHourlySlots(range));
        });

        // 3. Find already booked appointments for this doctor on this date
        const bookedAppointments = await Appointment.find({
            doctor: doctorId,
            date,
            status: 'scheduled'
        });

        const bookedSlots = bookedAppointments.map(app => app.timeSlot);

        // 4. Format all slots with isBooked boolean flag for Red/Green UI rendering
        const formattedSlots = allSlots.map(timeSlot => ({
            timeSlot,
            isBooked: bookedSlots.includes(timeSlot)
        }));

        res.json({
            date,
            doctorName: doctor.name,
            totalSlots: allSlots.length,
            freeSlotsCount: allSlots.length - bookedSlots.length,
            slots: formattedSlots
        });
    } catch (error) {
        console.error('Error fetching available slots:', error);
        res.status(500).json({ error: 'Failed to fetch available slots' });
    }
};

// @desc    Book an appointment with a doctor
// @route   POST /api/appointments/book
// @access  Private (Patient only)
export const bookAppointment = async (req, res) => {
    try {
        const patientId = req.user.id;
        const { doctorId, date, timeSlot, symptoms } = req.body;

        if (!doctorId || !date || !timeSlot) {
            return res.status(400).json({ error: 'Doctor ID, Date, and Time Slot are required' });
        }

        // 1. Check if doctor exists and is approved
        const doctor = await Doctor.findById(doctorId);
        if (!doctor || doctor.status !== 'approved') {
            return res.status(404).json({ error: 'Doctor not found or not active' });
        }

        // 2. Check if the requested slot is valid for this doctor
        let allSlots = [];
        doctor.availableTime.forEach(range => {
            allSlots = allSlots.concat(generateHourlySlots(range));
        });

        if (!allSlots.includes(timeSlot)) {
            return res.status(400).json({ error: `Invalid slot. The doctor does not work during ${timeSlot}` });
        }

        // 3. Double-check if the slot is already booked
        const existingBooking = await Appointment.findOne({
            doctor: doctorId,
            date,
            timeSlot,
            status: 'scheduled'
        });

        if (existingBooking) {
            return res.status(400).json({ error: 'This time slot has already been booked by another patient' });
        }

        // 4. Create the appointment
        const appointment = await Appointment.create({
            patient: patientId,
            doctor: doctorId,
            date,
            timeSlot,
            symptoms,
            status: 'scheduled'
        });

        res.status(201).json({
            message: 'Appointment booked successfully',
            appointment
        });
    } catch (error) {
        console.error('Error booking appointment:', error);
        res.status(500).json({ error: 'Failed to book appointment' });
    }
};

// @desc    Get user's appointments (Patient sees their bookings, Doctor sees bookings with them)
// @route   GET /api/appointments/my-appointments
// @access  Private (Doctor or Patient)
export const getMyAppointments = async (req, res) => {
    try {
        const userId = req.user.id;
        const role = req.user.role;

        let query = {};
        let populateField = '';
        let selectFields = '';

        if (role === 'doctor') {
            query = { doctor: userId };
            populateField = 'patient'; // Populate patient details
            selectFields = 'name email phno age gender bloodGroup';
        } else {
            query = { patient: userId };
            populateField = 'doctor'; // Populate doctor details
            selectFields = 'name email specialization phone hospital experience fee address rating totalReviews';
        }

        const appointments = await Appointment.find(query)
            .populate(populateField, selectFields)
            .sort({ date: -1, timeSlot: -1 });

        let formattedAppointments = appointments;

        // If patient, attach review information if they've rated this appointment
        if (role === 'user' && appointments.length > 0) {
            const appointmentIds = appointments.map(a => a._id);
            const reviews = await Review.find({ appointment: { $in: appointmentIds } });
            
            const reviewMap = {};
            reviews.forEach(r => {
                reviewMap[r.appointment.toString()] = {
                    _id: r._id,
                    rating: r.rating,
                    comment: r.comment,
                    createdAt: r.createdAt
                };
            });

            formattedAppointments = appointments.map(app => {
                const appObj = app.toObject();
                appObj.review = reviewMap[app._id.toString()] || null;
                appObj.isRated = !!reviewMap[app._id.toString()];
                return appObj;
            });
        }

        res.json({
            count: formattedAppointments.length,
            appointments: formattedAppointments
        });
    } catch (error) {
        console.error('Error fetching appointments:', error);
        res.status(500).json({ error: 'Failed to fetch appointments' });
    }
};

// @desc    Mark an appointment as completed
// @route   PATCH /api/appointments/:id/complete
// @access  Private (Doctor only)
export const completeAppointment = async (req, res) => {
    try {
        const appointmentId = req.params.id;
        const doctorId = req.user.id;

        const appointment = await Appointment.findById(appointmentId);

        if (!appointment) {
            return res.status(404).json({ error: 'Appointment not found' });
        }

        if (appointment.doctor.toString() !== doctorId) {
            return res.status(403).json({ error: 'Not authorized to update this appointment' });
        }

        if (appointment.status === 'completed') {
            return res.status(400).json({ error: 'Appointment is already marked as completed' });
        }

        appointment.status = 'completed';
        await appointment.save();

        res.json({
            message: 'Appointment marked as completed successfully',
            appointment
        });
    } catch (error) {
        console.error('Error completing appointment:', error);
        if (error.kind === 'ObjectId') {
            return res.status(404).json({ error: 'Appointment not found' });
        }
        res.status(500).json({ error: 'Failed to complete appointment' });
    }
};

// @desc    Cancel an appointment
// @route   PATCH /api/appointments/:id/cancel
// @access  Private (Doctor or Patient)
export const cancelAppointment = async (req, res) => {
    try {
        const appointmentId = req.params.id;
        const userId = req.user.id;
        const role = req.user.role;

        const appointment = await Appointment.findById(appointmentId);

        if (!appointment) {
            return res.status(404).json({ error: 'Appointment not found' });
        }

        if (appointment.status === 'cancelled') {
            return res.status(400).json({ error: 'Appointment is already cancelled' });
        }

        // Check Authorization: Only the patient who booked it OR the doctor who it's booked with can cancel it
        if (role === 'doctor' && appointment.doctor.toString() !== userId) {
            return res.status(403).json({ error: 'Not authorized to cancel this appointment' });
        } else if (role === 'user' && appointment.patient.toString() !== userId) {
            return res.status(403).json({ error: 'Not authorized to cancel this appointment' });
        }

        // Perform cancellation
        appointment.status = 'cancelled';
        await appointment.save();

        res.json({
            message: 'Appointment cancelled successfully',
            appointment
        });
    } catch (error) {
        console.error('Error cancelling appointment:', error);
        
        if (error.kind === 'ObjectId') {
            return res.status(404).json({ error: 'Appointment not found' });
        }
        
        res.status(500).json({ error: 'Failed to cancel appointment' });
    }
};
