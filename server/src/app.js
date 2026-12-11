import express from 'express';
import cors from 'cors';
import authRouter from './routers/authRouter.js';
import chatRouter from './routers/chatRouter.js';
import messageRouter from './routers/messageRouter.js';


const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '2mb' }));

app.use('/api/auth', authRouter);
app.use('/api/chats', chatRouter);
app.use('/api/messages', messageRouter);

export default app;