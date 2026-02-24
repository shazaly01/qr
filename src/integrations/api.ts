import axios from 'axios';

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

export const api = axios.create({
    baseURL: API_URL,
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        // Optionally handle generic errors like 401 unauthorized
        if (error.response && error.response.status === 401) {
            localStorage.removeItem('access_token');
            // window.location.href = '/login'; // depending on routing strategy
        }
        return Promise.reject(error);
    }
);
