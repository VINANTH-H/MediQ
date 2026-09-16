import express from 'express';
import { protect, restrictTo } from '../middleware/authMiddleware.js';
import {
    getPendingDoctors,
    approveDoctor,
    rejectDoctor,
    createDoctor,
    addKbRule,
    getDashboardStats
} from '../controllers/adminController.js';

const router = express.Router();

// Protect ALL routes below this line, and restrict them strictly to the 'admin' role
router.use(protect, restrictTo('admin'));

router.get('/pending-doctors', getPendingDoctors);
router.patch('/approve-doctor/:id', approveDoctor);
router.patch('/reject-doctor/:id', rejectDoctor);
router.post('/doctors', createDoctor);
router.post('/kb-rules', addKbRule);
router.get('/dashboard-stats', getDashboardStats);

export default router;
