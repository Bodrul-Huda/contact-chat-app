import express from 'express';
import { createChat } from '../controllers/chatControllers.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// router.get('/', getAllChats);
router.post('/', authMiddleware, createChat);
// router.get('/:id', getChatById);

export default router;