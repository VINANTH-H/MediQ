import express from 'express';
import { createPaymentOrder, verifyPaymentAndBook } from '../controllers/paymentController.js';
import { protect, restrictTo } from '../middleware/authMiddleware.js';

const router = express.Router();

// @route   POST /api/payments/create-order
// @desc    Validate slot and generate a Razorpay order
// @access  Private (Patient only)
router.post('/create-order', protect, restrictTo('user'), createPaymentOrder);

// @route   POST /api/payments/verify-payment
// @desc    Verify Razorpay payment signature & confirm appointment
// @access  Private (Patient only)
router.post('/verify-payment', protect, restrictTo('user'), verifyPaymentAndBook);

export default router;
