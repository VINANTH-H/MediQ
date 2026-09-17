import express from 'express';
import { submitReview, getDoctorReviews } from '../controllers/reviewController.js';
import { protect, restrictTo } from '../middleware/authMiddleware.js';

const router = express.Router();

// @route   POST /api/reviews
// @desc    Submit or update rating for an appointment (Patient only)
router.post('/', protect, restrictTo('user'), submitReview);

// @route   GET /api/reviews/doctor/:doctorId
// @desc    Get all reviews for a doctor (Public)
router.get('/doctor/:doctorId', getDoctorReviews);

export default router;
