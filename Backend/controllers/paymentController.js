import Razorpay from 'razorpay';
import crypto from 'crypto';
import Doctor from '../models/Doctor.js';
import Appointment from '../models/Appointment.js';
import { generateHourlySlots } from '../utils/timeUtils.js';


// Helper to initialize Razorpay
const getRazorpayInstance = () => {
    return new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
};

// @route   POST /api/payments/create-order
// @desc    Validate slot and create Razorpay Order for doctor consultation
// @access  Private (Patient only)
export const createPaymentOrder = async (req, res) => {
    try {
        const { doctorId, date, timeSlot } = req.body;

        if (!doctorId || !date || !timeSlot) {
            return res.status(400).json({ error: 'Doctor ID, Date, and Time Slot are required' });
        }

        // 1. Check if doctor exists and is approved
        const doctor = await Doctor.findById(doctorId);
        if (!doctor || doctor.status !== 'approved') {
            return res.status(404).json({ error: 'Doctor not found or not currently active' });
        }

        // 2. Check if doctor is on leave on this date
        if (doctor.leaves && doctor.leaves.includes(date)) {
            return res.status(400).json({ error: 'Doctor is on leave on the selected date' });
        }

        // 3. Check if the requested slot is within doctor's working hours
        let allSlots = [];
        if (doctor.availableTime && doctor.availableTime.length > 0) {
            doctor.availableTime.forEach(range => {
                allSlots = allSlots.concat(generateHourlySlots(range));
            });
        }

        if (allSlots.length > 0 && !allSlots.includes(timeSlot)) {
            return res.status(400).json({ error: `Invalid slot. The doctor does not work during ${timeSlot}` });
        }

        // 4. Check if the slot is already booked
        const existingBooking = await Appointment.findOne({
            doctor: doctorId,
            date,
            timeSlot,
            status: 'scheduled'
        });

        if (existingBooking) {
            return res.status(400).json({ error: 'This time slot has already been booked by another patient' });
        }

        // 5. Consultation Fee
        const fee = doctor.fee || 300;

        // 6. Create Razorpay order (amount in paise)
        const patientId = (req.user?.id || req.user?._id || '').toString();
        const razorpay = getRazorpayInstance();
        const options = {
            amount: fee * 100, // paise
            currency: 'INR',
            receipt: `rcpt_${Date.now()}`,
            notes: {
                doctorId: doctor._id.toString(),
                patientId,
                date,
                timeSlot
            }
        };

        const order = await razorpay.orders.create(options);

        res.status(200).json({
            success: true,
            orderId: order.id,
            amount: order.amount,
            currency: order.currency,
            keyId: process.env.RAZORPAY_KEY_ID,
            doctorName: doctor.name,
            specialization: doctor.specialization,
            fee
        });
    } catch (error) {
        console.error('Error creating payment order:', error);
        res.status(500).json({ error: error.message || 'Failed to create payment order' });
    }
};

// @route   POST /api/payments/verify-payment
// @desc    Verify Razorpay payment signature and confirm appointment
// @access  Private (Patient only)
export const verifyPaymentAndBook = async (req, res) => {
    try {
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            doctorId,
            date,
            timeSlot,
            symptoms
        } = req.body;

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return res.status(400).json({ error: 'Missing payment verification parameters' });
        }

        // 1. Cryptographic HMAC-SHA256 signature verification
        const body = razorpay_order_id + '|' + razorpay_payment_id;
        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(body)
            .digest('hex');

        const isAuthentic = expectedSignature === razorpay_signature;

        if (!isAuthentic) {
            return res.status(400).json({ error: 'Payment verification failed: Invalid digital signature' });
        }

        // 2. Fetch doctor for fee info
        const doctor = await Doctor.findById(doctorId);
        const fee = doctor ? (doctor.fee || 300) : 300;
        const patientId = req.user?.id || req.user?._id;

        // 3. Create confirmed appointment
        const appointment = new Appointment({
            patient: patientId,
            doctor: doctorId,
            date,
            timeSlot,
            symptoms: symptoms || 'General Consultation',
            status: 'scheduled',
            paymentStatus: 'paid',
            amount: fee,
            razorpayOrderId: razorpay_order_id,
            razorpayPaymentId: razorpay_payment_id
        });

        await appointment.save();

        const populatedAppointment = await Appointment.findById(appointment._id)
            .populate('doctor', 'name specialization hospital address fee')
            .populate('patient', 'name email phno');

        res.status(201).json({
            success: true,
            message: 'Payment verified and appointment booked successfully!',
            appointment: populatedAppointment
        });
    } catch (error) {
        console.error('Error verifying payment:', error);
        res.status(500).json({ error: error.message || 'Payment verification failed' });
    }
};
