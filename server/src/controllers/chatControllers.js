import Chat from '../models/chat.js';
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
        const chats = await Chat.find({ members: req.body.userId })
            .populate('members', 'username email profilePicture')
            .populate('lastMessage')
            .sort({ updatedAt: -1 });
        return res.status(200).json({ success: true, chats });
    } catch (error) {
        console.error('Fetch chats error:', error);
        return res.status(500).json({ success: false, message: 'Unable to load conversations' });
    }
};


export const clearUnreadMessages = async (req, res) => {
    try {
        const { chatId } = req.body.chatId;
        const userId = req.body.userId;

        const chat = await Chat.findById(chatId);
        if (!chat || !chat.members.some(member => member.equals(userId))) {
            return res.status(404).json({ success: false, message: 'Conversation not found' });
        }

        const updatedChat = await Chat.findByIdAndUpdate(chatId, { $pull: { unreadMessages: userId } }, 
            {unreadMessages: 0}, { new: true }).populate('members').populate('lastMessage');

        
            await Message.updateMany({ chatId, read: false, senderId: { $ne: userId } }, { $set: { read: true } });

        return res.status(200).json({ success: true, message: 'Unread messages cleared', chat: updatedChat });
    } catch (error) {
        console.error('Clear unread messages error:', error);
        return res.status(500).json({ success: false, message: 'Unable to clear unread messages' });
    }
};