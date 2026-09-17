import express from 'express';
import { 
    getAvailableSlots, 
    bookAppointment, 
    getMyAppointments,
    cancelAppointment,
    completeAppointment
} from '../controllers/appointmentController.js';
import { protect, restrictTo } from '../middleware/authMiddleware.js';

const router = express.Router();

// @route   GET /api/appointments/slots
// @desc    Get all slots for a doctor on a date
router.get('/slots', protect, getAvailableSlots); 

// @route   POST /api/appointments/book
// @desc    Book an appointment (Patients only)
router.post('/book', protect, restrictTo('user'), bookAppointment);

// @route   GET /api/appointments/my-appointments
// @desc    Get logged in user's appointments (Patients see doctors, Doctors see patients)
router.get('/my-appointments', protect, getMyAppointments);

// @route   PATCH /api/appointments/:id/cancel
// @desc    Cancel an appointment (Doctor or Patient)
router.patch('/:id/cancel', protect, cancelAppointment);

// @route   PATCH /api/appointments/:id/complete
// @desc    Complete an appointment (Doctor only)
router.patch('/:id/complete', protect, restrictTo('doctor'), completeAppointment);

export default router;
