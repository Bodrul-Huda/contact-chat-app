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


export const getAllChats = async (req, res) => {
    try {
        const chats = await Chat.find({members: { $in: req.body.userId  }});
        res.status(200).json(chats);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching chats', error });
    }
};