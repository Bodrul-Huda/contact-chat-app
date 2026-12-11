import express from 'express';

import {createMessage, getAllMessages} from '../controllers/messageController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();


router.post('/', authMiddleware, createMessage);
router.get('/:chatId', authMiddleware, getAllMessages);

export default router;