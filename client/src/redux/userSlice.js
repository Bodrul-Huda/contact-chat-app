import { createSlice } from "@reduxjs/toolkit";

const usersSlice = createSlice({
    name: 'user',
    initialState: { 
        user: null, 
        allUsers: [],
        allChats: [],
        onlineUsers: [],
        selectedChat: null
    },
    reducers: {
        setUser: (state, action) => { state.user = action.payload; },
        setAllUsers: (state, action) => { state.allUsers = action.payload; },
        setAllChats: (state, action) => { state.allChats = action.payload; },
        setOnlineUsers: (state, action) => { state.onlineUsers = action.payload; },
        setSelectedChat: (state, action) => { state.selectedChat = action.payload; },
        updateChatFromMessage: (state, action) => {
            const { message, incrementUnread = false } = action.payload;
            const chat = state.allChats.find((item) => String(item._id) === String(message.chatId));
            if (chat) {
                chat.lastMessage = message;
                chat.updatedAt = message.createdAt || new Date().toISOString();
                if (incrementUnread) chat.unreadCount = (chat.unreadCount || 0) + 1;
            }
            if (state.selectedChat && String(state.selectedChat._id) === String(message.chatId)) {
                state.selectedChat.lastMessage = message;
                state.selectedChat.updatedAt = message.createdAt || new Date().toISOString();
            }
            state.allChats.sort((first, second) => {
                const firstTime = first.lastMessage?.createdAt || first.updatedAt;
                const secondTime = second.lastMessage?.createdAt || second.updatedAt;
                return new Date(secondTime) - new Date(firstTime);
            });
        },
        markChatRead: (state, action) => {
            state.allChats = state.allChats.map((chat) => chat._id === action.payload ? { ...chat, unreadCount: 0 } : chat);
            if (state.selectedChat?._id === action.payload) {
                state.selectedChat = { ...state.selectedChat, unreadCount: 0 };
            }
        }
    }
});

export const { setUser, setAllUsers, setAllChats, setOnlineUsers, setSelectedChat, updateChatFromMessage, markChatRead } = usersSlice.actions;
export default usersSlice.reducer;