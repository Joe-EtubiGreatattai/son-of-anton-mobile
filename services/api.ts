import axios from 'axios';

const API_URL = 'https://son-of-anton-backend-1n0j.onrender.com/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const chatApi = {
    sendMessage: async (message: string, sessionId?: string) => {
        const response = await api.post('/chat', { message, sessionId });
        return response.data;
    },

    sendVisionMessage: async (formData: FormData) => {
        const response = await api.post('/chat/vision', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    search: async (query: string) => {
        const response = await api.get('/search', { params: { q: query } });
        return response.data;
    }
};

export default api;
