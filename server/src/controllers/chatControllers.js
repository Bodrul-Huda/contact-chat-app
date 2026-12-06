import Chat from '../models/chat.js';

export const createChat = async (req, res) => {
    

    try {
        const newChat = new Chat(req.body);
        await newChat.save();
        res.status(201).json(newChat);
    } catch (error) {
        res.status(500).json({ message: 'Error creating chat', error });
    }
};