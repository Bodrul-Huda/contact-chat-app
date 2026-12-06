import express from 'express';
import authRouter from './routers/authRouter.js';
import chatRouter from './routers/chatRouter.js';


const app = express();

app.use(express.json());

app.use('/api/auth', authRouter);
app.use('/api/chats', chatRouter);

export default app;