import mongoose from 'mongoose';


export const messageSchema = new mongoose.Schema(
    {
        chatId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Chat',
            required: true,
        },
        senderId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        text: {
            type: String,
            default: '',
        },
        image:{
            type: String,
            required: false,
        },
        

        replyTo: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Message',
        },
        forwardedFrom: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Message',
        },
        delivered: {
            type: Boolean,
            default: false,
        },
        read: {
            type: Boolean,
            default: false,
        },      
        
    },
    { timestamps: true }
);

const Message = mongoose.model('Message', messageSchema);

export default Message;