import express from 'express';
import { createChat, getAllChats, clearUnreadMessages } from '../controllers/chatControllers.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', authMiddleware, getAllChats);
router.post('/', authMiddleware, createChat);
router.post('/clear-unread', authMiddleware, clearUnreadMessages);
// router.get('/:id', getChatById);

export default router;