import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const API_URL = 'https://backend.sonofanton.live/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add a request interceptor
api.interceptors.request.use(
    async (config) => {
        const token = await AsyncStorage.getItem('auth_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export const chatApi = {
    sendMessage: async (message: string, sessionId?: string) => {
        const startTime = Date.now();
        console.log(`[API Request] ${new Date().toISOString()} - POST ${API_URL}/chat:`, { message, sessionId });
        try {
            const response = await api.post('/chat', { message, sessionId });
            console.log(`[API Response] ${new Date().toISOString()} - ${API_URL}/chat success (${Date.now() - startTime}ms):`, response.data);
            return response.data;
        } catch (error: any) {
            console.log(`[API Error] ${new Date().toISOString()} - ${API_URL}/chat failed (${Date.now() - startTime}ms):`, error.response?.data || error.message);
            throw error;
        }
    },

    sendVisionMessage: async (formData: FormData) => {
        const startTime = Date.now();
        console.log(`[API Request] ${new Date().toISOString()} - POST ${API_URL}/chat/vision`);
        try {
            const response = await api.post('/chat/vision', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            console.log(`[API Response] ${new Date().toISOString()} - ${API_URL}/chat/vision success (${Date.now() - startTime}ms):`, response.data);
            return response.data;
        } catch (error: any) {
            console.log(`[API Error] ${new Date().toISOString()} - ${API_URL}/chat/vision failed (${Date.now() - startTime}ms):`, error.response?.data || error.message);
            throw error;
        }
    },

    fetchDeals: async (searchQuery: string) => {
        const startTime = Date.now();
        console.log(`[API Request] ${new Date().toISOString()} - POST ${API_URL}/search:`, { searchQuery });
        try {
            const response = await api.post('/search', { searchQuery });
            console.log(`[API Response] ${new Date().toISOString()} - ${API_URL}/search success (${Date.now() - startTime}ms)`);
            return response.data;
        } catch (error: any) {
            console.log(`[API Error] ${new Date().toISOString()} - ${API_URL}/search failed (${Date.now() - startTime}ms):`, error.response?.data || error.message);
            throw error;
        }
    },

    search: async (query: string) => {
        const response = await api.post('/search', { searchQuery: query });
        return response.data;
    },

    getUserData: async () => {
        try {
            const response = await api.get('/user/data');
            return response.data;
        } catch (error: any) {
            console.error('Error fetching user data:', error.message);
            throw error;
        }
    },

    getConversations: async () => {
        try {
            const response = await api.get('/conversations');
            return response.data;
        } catch (error: any) {
            console.error('Error fetching conversations:', error.message);
            throw error;
        }
    },

    getConversation: async (sessionId: string) => {
        try {
            const response = await api.get(`/conversations/${sessionId}`);
            return response.data;
        } catch (error: any) {
            console.error('Error fetching conversation:', error.message);
            throw error;
        }
    },

    syncConversation: async (sessionId: string, messages: any[], conversationTitle?: string | null) => {
        try {
            const response = await api.post('/user/sync', {
                sessionId,
                messages,
                conversationTitle,
            });
            return response.data;
        } catch (error: any) {
            console.error('Error syncing conversation:', error.message);
            throw error;
        }
    },

    resetConversation: async (sessionId?: string) => {
        try {
            const response = await api.post('/reset', { sessionId });
            return response.data;
        } catch (error: any) {
            console.error('Error resetting conversation:', error.message);
            throw error;
        }
    },

    getSearchParties: async () => {
        try {
            const response = await api.get('/search-parties');
            return response.data;
        } catch (error: any) {
            console.error('Error fetching search parties:', error.message);
            throw error;
        }
    },

    toggleSearchParty: async (id: string) => {
        try {
            const response = await api.put(`/search-parties/${id}/toggle`);
            return response.data;
        } catch (error: any) {
            console.error('Error toggling search party:', error.message);
            throw error;
        }
    },

    updateUserPreferences: async (preferences: Record<string, any>) => {
        try {
            const response = await api.put('/user/preferences', preferences);
            return response.data;
        } catch (error: any) {
            console.error('Error updating preferences:', error.message);
            throw error;
        }
    },

    submitFeedback: async (payload: {
        messageId: string;
        query?: string;
        isPositive: boolean;
        feedbackText?: string;
    }) => {
        try {
            const response = await api.post('/feedback', payload);
            return response.data;
        } catch (error: any) {
            console.error('Error submitting feedback:', error.message);
            throw error;
        }
    },

    executeSearchStream: async (
        searchQuery: string,
        sessionId: string | undefined,
        onEvent: (event: string, data: any) => void
    ) => {
        const token = await AsyncStorage.getItem('auth_token');
        const response = await fetch(`${API_URL}/execute-search-stream`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: JSON.stringify({ searchQuery, sessionId }),
        });

        if (!response.ok) {
            throw new Error(`Search stream failed (${response.status})`);
        }

        if (!response.body || typeof (response.body as any).getReader !== 'function') {
            const fallback = await chatApi.fetchDeals(searchQuery);
            if (fallback?.deals?.length) onEvent('deals', fallback.deals);
            onEvent('done', {
                aiDealSummary: fallback?.aiResponse,
                totalValid: fallback?.deals?.length || 0,
                noResultsMessage: fallback?.message,
            });
            return;
        }

        const reader = (response.body as any).getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const parts = buffer.split('\n\n');
            buffer = parts.pop() || '';

            for (const part of parts) {
                if (!part.trim()) continue;
                const eventMatch = part.match(/^event: (.+)$/m);
                const dataMatch = part.match(/^data: (.+)$/m);
                if (!eventMatch || !dataMatch) continue;

                onEvent(eventMatch[1].trim(), JSON.parse(dataMatch[1].trim()));
            }
        }
    },

    compareProducts: async (products: any[]) => {
        const startTime = Date.now();
        console.log(`[API Request] ${new Date().toISOString()} - POST ${API_URL}/compare:`, { count: products.length });
        try {
            const response = await api.post('/compare', { products });
            console.log(`[API Response] ${new Date().toISOString()} - ${API_URL}/compare success (${Date.now() - startTime}ms)`);
            return response.data;
        } catch (error: any) {
            console.log(`[API Error] ${new Date().toISOString()} - ${API_URL}/compare failed (${Date.now() - startTime}ms):`, error.response?.data || error.message);
            throw error;
        }
    }
};

export const authApi = {
    forgotPassword: async (email: string) => {
        try {
            const response = await api.post('/auth/forgot-password', { email });
            return response.data;
        } catch (error: any) {
            console.error('Forgot password error:', error.message);
            throw error;
        }
    },

    resetPassword: async (token: string, password: string) => {
        try {
            const response = await api.post('/auth/reset-password', { token, password });
            return response.data;
        } catch (error: any) {
            console.error('Reset password error:', error.message);
            throw error;
        }
    },
};

export default api;
