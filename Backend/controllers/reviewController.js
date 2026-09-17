import Review from '../models/Review.js';
import Appointment from '../models/Appointment.js';
import Doctor from '../models/Doctor.js';

// @desc    Submit or update a rating/review for an appointment
// @route   POST /api/reviews
// @access  Private (Patient only)
export const submitReview = async (req, res) => {
    try {
        const patientId = req.user.id;
        const { appointmentId, rating, comment } = req.body;

        if (!appointmentId || !rating) {
            return res.status(400).json({ error: 'Appointment ID and Rating (1-5) are required' });
        }

        const numericRating = Number(rating);
        if (isNaN(numericRating) || numericRating < 1 || numericRating > 5) {
            return res.status(400).json({ error: 'Rating must be a number between 1 and 5' });
        }

        // 1. Verify appointment exists and belongs to this patient
        const appointment = await Appointment.findById(appointmentId);
        if (!appointment) {
            return res.status(404).json({ error: 'Appointment not found' });
        }

        if (appointment.patient.toString() !== patientId) {
            return res.status(403).json({ error: 'You are not authorized to rate this appointment' });
        }

        if (appointment.status === 'cancelled') {
            return res.status(400).json({ error: 'Cannot rate a cancelled appointment' });
        }

        const doctorId = appointment.doctor;

        // 2. Check for existing review for this appointment
        let review = await Review.findOne({ appointment: appointmentId });

        if (review) {
            // Update existing review
            review.rating = numericRating;
            review.comment = comment !== undefined ? comment : review.comment;
            await review.save();
        } else {
            // Create new review
            review = await Review.create({
                patient: patientId,
                doctor: doctorId,
                appointment: appointmentId,
                rating: numericRating,
                comment: comment || ''
            });
        }

        // 3. Recalculate average rating for the doctor
        const allDoctorReviews = await Review.find({ doctor: doctorId });
        const totalRatingSum = allDoctorReviews.reduce((sum, item) => sum + item.rating, 0);
        const avgRating = Number((totalRatingSum / allDoctorReviews.length).toFixed(1));

        await Doctor.findByIdAndUpdate(doctorId, {
            rating: avgRating,
            totalReviews: allDoctorReviews.length
        });

        res.status(200).json({
            message: 'Thank you! Rating submitted successfully',
            review,
            doctorRating: avgRating,
            totalReviews: allDoctorReviews.length
        });
    } catch (error) {
        console.error('Error submitting review:', error);
        res.status(500).json({ error: 'Failed to submit review' });
    }
};

// @desc    Get all reviews for a doctor
// @route   GET /api/reviews/doctor/:doctorId
// @access  Public
export const getDoctorReviews = async (req, res) => {
    try {
        const { doctorId } = req.params;

        const reviews = await Review.find({ doctor: doctorId })
            .populate('patient', 'name')
            .sort({ createdAt: -1 });

        res.json({
            count: reviews.length,
            reviews
        });
    } catch (error) {
        console.error('Error fetching doctor reviews:', error);
        res.status(500).json({ error: 'Failed to fetch doctor reviews' });
    }
};
