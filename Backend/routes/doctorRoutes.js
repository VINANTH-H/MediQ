import express from 'express';
import { checkSchema } from 'express-validator';
import { registerDoctor, updateDoctorProfile, getApprovedDoctors, getDoctorById, getMyDoctorProfile, blockDate, unblockDate } from '../controllers/doctorController.js';
import { doctorRegisterSchema, doctorUpdateSchema } from '../validators/doctorValidation.js';
import { validate } from '../validators/validationMiddleware.js';
import { protect, restrictTo } from '../middleware/authMiddleware.js';

const router = express.Router();

// @route   GET /api/doctors (Public catalog: GET /api/doctors or GET /api/doctors?specialization=Orthopedic)
router.get('/', protect, getApprovedDoctors);

// @route   GET /api/doctors/me (must be BEFORE /:id to prevent 'me' being treated as an ObjectId)
router.get('/me', protect, restrictTo('doctor'), getMyDoctorProfile);

// @route   GET /api/doctors/:id
router.get('/:id', protect, getDoctorById);

// @route   POST /api/doctors/register
router.post('/register', checkSchema(doctorRegisterSchema), validate, registerDoctor);

// @route   PATCH /api/doctors/profile
router.patch('/profile', protect, restrictTo('doctor'), checkSchema(doctorUpdateSchema), validate, updateDoctorProfile);

// @route   POST /api/doctors/block-date
// @desc    Doctor blocks a date (marks as leave)
router.post('/block-date', protect, restrictTo('doctor'), blockDate);

// @route   DELETE /api/doctors/unblock-date
// @desc    Doctor unblocks a date (removes from leave)
router.delete('/unblock-date', protect, restrictTo('doctor'), unblockDate);

export default router;

