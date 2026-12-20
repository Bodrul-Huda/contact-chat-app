import express from 'express';
import cors from 'cors';
import authRouter from './routers/authRouter.js';
import chatRouter from './routers/chatRouter.js';
import messageRouter from './routers/messageRouter.js';
import http from 'http';
import { Server } from 'socket.io';


const allowedOrigins = [
  ...String(process.env.CLIENT_URL || '').split(','),
  'https://contact-chat-app-1.onrender.com',
  'http://localhost:5173',
].map((origin) => origin.trim().replace(/\/+$/, '')).filter(Boolean);

const app = express();

const server = http.createServer(app);

const corsOptions = {
  origin: allowedOrigins,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  credentials: true,
};

app.use(cors(corsOptions));

const io = new Server(server, {
  cors: corsOptions,
});
const onlineUsers = new Map();

function getOnlineUserIds() {
  return Array.from(onlineUsers.keys());
}

app.use(express.json({ limit: '2mb' }));

app.use('/api/auth', authRouter);
app.use('/api/chats', chatRouter);
app.use('/api/messages', messageRouter);

io.on('connection', (socket) => {
  socket.on('join-room', (userId) => {
    if (!userId) return;

    const userRoom = String(userId);
    socket.data.userId = userRoom;
    socket.join(userRoom);

    if (!onlineUsers.has(userRoom)) onlineUsers.set(userRoom, new Set());
    onlineUsers.get(userRoom).add(socket.id);
    io.emit('online-users', getOnlineUserIds());
  });

  socket.on('send-message', (message) => {
    if (!Array.isArray(message.members)) return;
    message.members
      .filter((memberId) => String(memberId) !== String(message.senderId))
      .forEach((memberId) => io.to(String(memberId)).emit('receive-message', message));
  });

  socket.on('typing', ({ chatId, senderId, members } = {}) => {
    if (!chatId || !senderId || !Array.isArray(members)) return;
    members
      .filter((memberId) => String(memberId) !== String(senderId))
      .forEach((memberId) => io.to(String(memberId)).emit('user-typing', { chatId, senderId }));
  });

  socket.on('stop-typing', ({ chatId, senderId, members } = {}) => {
    if (!chatId || !senderId || !Array.isArray(members)) return;
    members
      .filter((memberId) => String(memberId) !== String(senderId))
      .forEach((memberId) => io.to(String(memberId)).emit('user-stop-typing', { chatId, senderId }));
  });

  socket.on("clear-unread-messages", message =>{
    io.to(message.members[0]).to(message.members[1]).emit('message-count-cleared', message);
      
  })

  socket.on('disconnect', () => {
    const userRoom = socket.data.userId;
    if (!userRoom || !onlineUsers.has(userRoom)) return;

    const sessions = onlineUsers.get(userRoom);
    sessions.delete(socket.id);
    if (sessions.size === 0) onlineUsers.delete(userRoom);
    io.emit('online-users', getOnlineUserIds());
  });
});

export default server;