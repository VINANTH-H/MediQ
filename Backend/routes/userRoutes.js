import express from 'express';
import { checkSchema } from 'express-validator';
import { registerUser, loginUser, getUserProfile, updateUserProfile } from '../controllers/userController.js';
import { protect, restrictTo } from '../middleware/authMiddleware.js';
import { userRegisterSchema, userLoginSchema } from '../validators/userValidation.js';
import { validate } from '../validators/validationMiddleware.js';

const router = express.Router();

// @route   POST /api/users/register
router.post('/register', checkSchema(userRegisterSchema), validate, registerUser);

// @route   POST /api/users/login
router.post('/login', checkSchema(userLoginSchema), validate, loginUser);

// Profile routes (Protected, accessible only by 'user' role)
router.get('/profile', protect, restrictTo('user'), getUserProfile);
router.patch('/profile', protect, restrictTo('user'), updateUserProfile);

export default router;
