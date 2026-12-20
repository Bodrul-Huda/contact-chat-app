import mongoose from 'mongoose';
import Message from '../models/message.js';
import Chat from '../models/chat.js';
import { v2 as cloudinary } from 'cloudinary';


export const createMessage = async (req, res) => {
    try {
        const { chatId, text, image, replyTo, forwardedFrom } = req.body;
        const chat = await Chat.findById(chatId);
        if (!chat || !chat.members.some(member => member.equals(req.body.userId))) {
            return res.status(404).json({ success: false, message: 'Conversation not found' });
        }

        if (replyTo && forwardedFrom) {
            return res.status(400).json({ success: false, message: 'A message cannot be both a reply and a forward' });
        }

        if (forwardedFrom && image) {
            return res.status(400).json({ success: false, message: 'A forwarded message cannot include a new image' });
        }

        let messageText = typeof text === 'string' ? text.trim() : '';
        let messageImage = '';
        if (replyTo) {
            if (!mongoose.isValidObjectId(replyTo)) {
                return res.status(400).json({ success: false, message: 'Invalid reply message' });
            }
            const repliedMessage = await Message.findOne({ _id: replyTo, chatId });
            if (!repliedMessage) {
                return res.status(404).json({ success: false, message: 'Reply target not found in this conversation' });
            }
        }

        if (forwardedFrom) {
            if (!mongoose.isValidObjectId(forwardedFrom)) {
                return res.status(400).json({ success: false, message: 'Invalid forwarded message' });
            }
            const sourceMessage = await Message.findById(forwardedFrom);
            const sourceChat = sourceMessage ? await Chat.findById(sourceMessage.chatId) : null;
            if (!sourceMessage || !sourceChat || !sourceChat.members.some(member => member.equals(req.body.userId))) {
                return res.status(404).json({ success: false, message: 'Forwarded message not found' });
            }
            messageText = sourceMessage.text || '';
            messageImage = sourceMessage.image || '';
        }

        if (image !== undefined) {
            if (typeof image !== 'string' || !/^data:image\/(?:jpeg|png|gif|webp);base64,/i.test(image)) {
                return res.status(400).json({ success: false, message: 'Choose a valid image file' });
            }
            if (image.length > 1_400_000) {
                return res.status(400).json({ success: false, message: 'Choose an image smaller than 1 MB' });
            }

            const uploadedImage = await cloudinary.uploader.upload(image, {
                folder: 'chat-app/messages',
                resource_type: 'image',
            });
            messageImage = uploadedImage.secure_url;
        }

        if (!messageText && !messageImage) {
            return res.status(400).json({ success: false, message: 'Message cannot be empty' });
        }

        const savedMessage = await Message.create({
            chatId,
            senderId: req.body.userId,
            text: messageText,
            ...(messageImage ? { image: messageImage } : {}),
            ...(replyTo ? { replyTo } : {}),
            ...(forwardedFrom ? { forwardedFrom } : {}),
        });
        await savedMessage.populate([
            { path: 'replyTo', select: 'text image senderId' },
            { path: 'forwardedFrom', select: 'text image senderId' },
        ]);
        chat.lastMessage = savedMessage._id;
        await chat.save();

        return res.status(201).json({ success: true, message: savedMessage });
    } catch (error) {
        console.error('Create message error:', error);
        return res.status(500).json({ success: false, message: 'Unable to send message' });
    }
};

export const getAllMessages = async (req, res) => {
    try {
        const chat = await Chat.findById(req.params.chatId);
        if (!chat || !chat.members.some(member => member.equals(req.body.userId))) {
            return res.status(404).json({ success: false, message: 'Conversation not found' });
        }
        await Message.updateMany(
            { chatId: req.params.chatId, senderId: { $ne: req.body.userId }, delivered: false },
            { $set: { delivered: true } }
        );
        const messages = await Message.find({ chatId: req.params.chatId })
            .populate('replyTo', 'text image senderId')
            .populate('forwardedFrom', 'text image senderId')
            .sort({ createdAt: 1 });
        return res.status(200).json({ success: true, messages });
    } catch (error) {
        console.error('Fetch messages error:', error);
        return res.status(500).json({ success: false, message: 'Unable to load messages' });
    }
};