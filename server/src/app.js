import express from 'express';
import cors from 'cors';
import authRouter from './routers/authRouter.js';
import chatRouter from './routers/chatRouter.js';
import messageRouter from './routers/messageRouter.js';
import http from 'http';
import { Server } from 'socket.io';
import io from '../../client/node_modules/socket.io-client/build/esm/browser-entrypoint';


const app = express();

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
});

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '2mb' }));

app.use('/api/auth', authRouter);
app.use('/api/chats', chatRouter);
app.use('/api/messages', messageRouter);

io.on('connection', (socket) => {
  socket.on('join-room', (userId) => {
    socket.join(userId);
  });

  socket.on('send-message', (message) => {
    message.members.forEach((memberId) => {
      io.to(message.members[0]).to(message.members[1]).emit('receive-message', message);
      console.log(`Message sent to user ${memberId}:`, message);
    });
  });
});

export default server;