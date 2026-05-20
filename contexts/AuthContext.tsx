import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';

interface User {
    id: string;
    username: string;
    email: string;
}

interface AuthContextType {
    user: User | null;
    token: string | null;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (username: string, email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_TOKEN_KEY = 'auth_token';
const USER_KEY = 'user_data';

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadAuthState();
    }, []);

    const loadAuthState = async () => {
        try {
            const persistedToken = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
            const persistedUser = await AsyncStorage.getItem(USER_KEY);

            if (persistedToken && persistedUser) {
                setToken(persistedToken);
                setUser(JSON.parse(persistedUser));
                console.log('[Auth] Session restored successfully');
            } else {
                console.log('[Auth] No persisted session found');
            }
        } catch (error) {
            console.error('Error loading auth state:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const login = async (email: string, password: string) => {
        try {
            const response = await api.post('/auth/login', { email, password });
            const { token: newToken, user: newUser } = response.data;

            await AsyncStorage.setItem(AUTH_TOKEN_KEY, newToken);
            await AsyncStorage.setItem(USER_KEY, JSON.stringify(newUser));

            setToken(newToken);
            setUser(newUser);
        } catch (error: any) {
            throw new Error(error.response?.data?.error || 'Login failed');
        }
    };

    const register = async (username: string, email: string, password: string) => {
        try {
            const response = await api.post('/auth/register', { username, email, password });
            const { token: newToken, user: newUser } = response.data;

            await AsyncStorage.setItem(AUTH_TOKEN_KEY, newToken);
            await AsyncStorage.setItem(USER_KEY, JSON.stringify(newUser));

            setToken(newToken);
            setUser(newUser);
        } catch (error: any) {
            throw new Error(error.response?.data?.error || 'Registration failed');
        }
    };

    const logout = async () => {
        try {
            await AsyncStorage.removeItem(AUTH_TOKEN_KEY);
            await AsyncStorage.removeItem(USER_KEY);
            setToken(null);
            setUser(null);
        } catch (error) {
            console.error('Error during logout:', error);
        }
    };

    return (
        <AuthContext.Provider value={{ user, token, isLoading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
