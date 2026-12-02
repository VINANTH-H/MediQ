import express from 'express';
import {
    chat,
    listUserConversations,
    getSingleConversation,
    removeConversation
} from '../controllers/ragController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// AI Chat interaction
router.post('/chat', protect, chat);

// User Conversation History Management
router.get('/conversations', protect, listUserConversations);
router.get('/conversations/:id', protect, getSingleConversation);
router.delete('/conversations/:id', protect, removeConversation);

export default router;
