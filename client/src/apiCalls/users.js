import { axiosInstance, url } from "./index";

export const getLoggedUser = async () => {
    const response = await axiosInstance.get(`${url}/api/auth/profile`);
    return response.data;
}

export const getAllUsers = async () => {
    const response = await axiosInstance.get(`${url}/api/auth/all-users`);
    return response.data;
}

export const uploadProfilePic = async (image) => {
    const response = await axiosInstance.patch(`${url}/api/auth/profile`, { profilePicture: image });
    return response.data;
}

export const updateUserProfile = async (updates) => {
    const response = await axiosInstance.patch(`${url}/api/auth/profile`, updates);
    return response.data;
}