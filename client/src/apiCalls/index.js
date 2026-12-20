import axios from "axios";

export const url = import.meta.env.VITE_API_URL || "https://contact-chat-app.onrender.com";

export const axiosInstance = axios.create({
    headers: { "Content-Type": "application/json" },
});

axiosInstance.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    } else {
        delete config.headers.Authorization;
    }
    return config;
});