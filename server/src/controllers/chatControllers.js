import mongoose from 'mongoose';
import Chat from '../models/chat.js';
import Message from '../models/message.js';
import { User } from '../models/user.js';

export const createChat = async (req, res) => {
    try {
        const { recipientId } = req.body;
        const currentUserId = req.body.userId;

        if (!recipientId || recipientId === currentUserId) {
            return res.status(400).json({ success: false, message: 'Choose a valid contact' });
        }

        const recipient = await User.findById(recipientId);
        if (!recipient) {
            return res.status(404).json({ success: false, message: 'Contact not found' });
        }

        let chat = await Chat.findOne({ members: { $all: [currentUserId, recipientId], $size: 2 } })
            .populate('members', 'username email profilePicture')
            .populate('lastMessage');

        if (!chat) {
            chat = await Chat.create({ members: [currentUserId, recipientId] });
            chat = await chat.populate('members', 'username email profilePicture');
        }

        return res.status(200).json({ success: true, chat });
    } catch (error) {
        console.error('Create chat error:', error);
        return res.status(500).json({ success: false, message: 'Unable to open conversation' });
    }
};


export const getAllChats = async (req, res) => {
    try {
        const userId = new mongoose.Types.ObjectId(req.body.userId);
        const chatIds = await Chat.find({ members: userId }).distinct('_id');
        await Message.updateMany(
            { chatId: { $in: chatIds }, senderId: { $ne: userId }, delivered: false },
            { $set: { delivered: true } }
        );
        const chats = await Chat.find({ members: userId })
            .populate('members', 'username email profilePicture')
            .populate('lastMessage')
            .sort({ updatedAt: -1 });
        const unreadCounts = await Message.aggregate([
            { $match: { chatId: { $in: chats.map(chat => chat._id) }, senderId: { $ne: userId }, read: false } },
            { $group: { _id: '$chatId', count: { $sum: 1 } } },
        ]);
        const unreadByChat = new Map(unreadCounts.map(({ _id, count }) => [String(_id), count]));
        const chatsWithUnreadCounts = chats.map(chat => ({
            ...chat.toObject(),
            unreadCount: unreadByChat.get(String(chat._id)) || 0,
        }));
        return res.status(200).json({ success: true, chats: chatsWithUnreadCounts });
    } catch (error) {
        console.error('Fetch chats error:', error);
        return res.status(500).json({ success: false, message: 'Unable to load conversations' });
    }
};


export const clearUnreadMessages = async (req, res) => {
    try {
        const { chatId } = req.params;
        const userId = req.body.userId;

        const chat = await Chat.findById(chatId);
        if (!chat || !chat.members.some(member => member.equals(userId))) {
            return res.status(404).json({ success: false, message: 'Conversation not found' });
        }

        await Message.updateMany(
            { chatId, read: false, senderId: { $ne: userId } },
            { $set: { read: true } }
        );

        return res.status(200).json({ success: true, message: 'Unread messages cleared' });
    } catch (error) {
        console.error('Clear unread messages error:', error);
        return res.status(500).json({ success: false, message: 'Unable to clear unread messages' });
    }
};