import Message from '../models/messageModel.js';
import Chat from '../models/chat.js';


export const createMessage = async (req, res) => {
    try {
        const newMessage = new Message(req.body);
        const savedMessage = await newMessage.save();

        // Update the chat's lastMessage field
        await Chat.findByIdAndUpdate(req.body.chatId, { lastMessage: savedMessage._id, $inc: { unreadMessages: 1 } });
        res.status(201).json(savedMessage);
    } catch (error) {
        res.status(500).json({ message: 'Error creating message', error });
    }
};