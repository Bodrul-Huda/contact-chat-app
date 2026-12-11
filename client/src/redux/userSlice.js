import { createSlice } from "@reduxjs/toolkit";

const usersSlice = createSlice({
    name: 'user',
    initialState: { 
        user: null, 
        allUsers: [],
        allChats: [],
        selectedChat: null
    },
    reducers: {
        setUser: (state, action) => { state.user = action.payload; },
        setAllUsers: (state, action) => { state.allUsers = action.payload; },
        setAllChats: (state, action) => { state.allChats = action.payload; },
        setSelectedChat: (state, action) => { state.selectedChat = action.payload; },
        markChatRead: (state, action) => {
            state.allChats = state.allChats.map((chat) => chat._id === action.payload ? { ...chat, unreadCount: 0 } : chat);
            if (state.selectedChat?._id === action.payload) {
                state.selectedChat = { ...state.selectedChat, unreadCount: 0 };
            }
        }
    }
});

export const { setUser, setAllUsers, setAllChats, setSelectedChat, markChatRead } = usersSlice.actions;
export default usersSlice.reducer;