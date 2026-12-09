import { axiosInstance, url } from './index';

export const getAllChats = async () => {
    const response = await axiosInstance.get(`${url}/api/chats`);
    return response.data;
}

export const createNewChat = async ( members ) => {
    const recipientId = Array.isArray(members) ? members[members.length - 1] : members;
    const response = await axiosInstance.post(`${url}/api/chats`, { recipientId });
    return response.data;
}

export const clearUnreadMessageCount = async ( chatId ) => {
    try{
        const response = await axiosInstance.post(url + 'api/chat/clear-unread-message', { chatId: chatId });
        return response.data;
    }catch(error){
        return error;
    }
}