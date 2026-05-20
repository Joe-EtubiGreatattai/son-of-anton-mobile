import React, { useEffect, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ChevronLeft, ChevronRight, Clock, MessageSquare } from 'lucide-react-native';
import { chatApi } from '../services/api';
import { MobileChatHeader } from '../components/MobileChatHeader';

interface Conversation {
    _id?: string;
    sessionId: string;
    title?: string;
    messages: Array<{
        role: string;
        content: string;
        timestamp: string;
        metadata?: any;
    }>;
    createdAt: string;
    updatedAt: string;
}

const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

const getPreview = (conversation: Conversation) => {
    const lastMessage = conversation.messages[conversation.messages.length - 1];
    if (!lastMessage?.content) return 'No messages';
    return lastMessage.content.length > 90 ? `${lastMessage.content.slice(0, 90)}...` : lastMessage.content;
};

const mapMessages = (conversation: Conversation) =>
    conversation.messages.map((msg, index) => ({
        id: `${conversation.sessionId}-${index}`,
        text: msg.content,
        isUser: msg.role === 'user',
        timestamp: msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '',
        type: msg.metadata?.type,
        deals: msg.metadata?.deals || [],
        recommendation: msg.metadata?.recommendation,
        comparisonData: msg.metadata?.comparisonData,
        searchQuery: msg.metadata?.searchQuery,
        searchParties: msg.metadata?.searchParties,
        image: msg.metadata?.image,
        feedback: msg.metadata?.feedback,
    }));

export default function HistoryScreen() {
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

    useEffect(() => {
        fetchHistory();
    }, []);

    const fetchHistory = async () => {
        try {
            setIsLoading(true);
            const data = await chatApi.getConversations();
            setConversations(Array.isArray(data) ? data : data.conversations || []);
        } catch (error) {
            console.error('Error fetching history:', error);
        } finally {
            setIsLoading(false);
            setIsRefreshing(false);
        }
    };

    const handleContinueConversation = async (conversation: Conversation) => {
        await AsyncStorage.setItem('chat_messages', JSON.stringify(mapMessages(conversation)));
        await AsyncStorage.setItem('chat_session_id', conversation.sessionId);
        if (conversation.title) {
            await AsyncStorage.setItem('chat_conversation_title', conversation.title);
        } else {
            await AsyncStorage.setItem('chat_conversation_title', `Conversation from ${formatDate(conversation.updatedAt)}`);
        }
        router.replace('/(tabs)');
    };

    if (selectedConversation) {
        return (
            <View className="flex-1 bg-background">
                <MobileChatHeader showBackButton={true} />
                <View className="flex-row items-center justify-between px-4 py-4 border-b border-border">
                    <TouchableOpacity
                        onPress={() => setSelectedConversation(null)}
                        className="flex-row items-center bg-secondary rounded-full px-3 py-2"
                    >
                        <ChevronLeft size={18} color="hsl(240 10% 10%)" />
                        <Text className="ml-1 font-bold text-foreground font-fredoka">Back</Text>
                    </TouchableOpacity>
                    <Text className="font-bold text-lg text-foreground font-fredoka">Chat Details</Text>
                </View>

                <ScrollView className="flex-1 px-4 py-4">
                    {selectedConversation.messages.map((message, index) => (
                        <View
                            key={`${selectedConversation.sessionId}-${index}`}
                            className={`p-4 rounded-2xl mb-4 max-w-[88%] border ${
                                message.role === 'user'
                                    ? 'bg-primary/10 border-primary/20 self-end rounded-tr-none'
                                    : 'bg-card border-border self-start rounded-tl-none'
                            }`}
                        >
                            <View className={`flex-row items-center mb-2 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <Text className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold font-fredoka">
                                    {message.role === 'user' ? 'You' : 'Son of Anton'} - {formatDate(message.timestamp)}
                                </Text>
                            </View>
                            <Text className="text-foreground font-fredoka leading-6">{message.content}</Text>
                        </View>
                    ))}
                    <View className="h-24" />
                </ScrollView>

                <View className="p-4 border-t border-border bg-background">
                    <TouchableOpacity
                        onPress={() => handleContinueConversation(selectedConversation)}
                        className="bg-primary rounded-2xl py-4 items-center"
                    >
                        <Text className="text-white font-bold text-base font-fredoka">Continue this Chat</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    return (
        <View className="flex-1 bg-background">
            <MobileChatHeader showBackButton={true} />

            {isLoading && !isRefreshing ? (
                <View className="flex-1 justify-center items-center">
                    <ActivityIndicator size="large" color="hsl(25 95% 53%)" />
                    <Text className="mt-3 text-muted-foreground font-fredoka">Loading history...</Text>
                </View>
            ) : (
                <ScrollView
                    className="flex-1 px-4 pt-5"
                    refreshControl={
                        <RefreshControl refreshing={isRefreshing} onRefresh={() => {
                            setIsRefreshing(true);
                            fetchHistory();
                        }} />
                    }
                >
                    <View className="flex-row items-center justify-between mb-6">
                        <View>
                            <Text className="text-3xl font-bold text-foreground font-fredoka">History</Text>
                            <Text className="text-muted-foreground font-fredoka">Your journey with Son of Anton</Text>
                        </View>
                        {conversations.length > 0 && (
                            <View className="bg-secondary rounded-full px-3 py-1">
                                <Text className="text-xs font-bold text-muted-foreground font-fredoka">{conversations.length} chats</Text>
                            </View>
                        )}
                    </View>

                    {conversations.length === 0 ? (
                        <View className="items-center justify-center mt-20 opacity-60">
                            <MessageSquare size={64} color="hsl(240 4% 46%)" />
                            <Text className="text-lg font-bold mt-4 font-fredoka text-foreground">No History Yet</Text>
                            <Text className="text-center text-muted-foreground mt-2 font-fredoka">
                                Your past conversations will appear here.
                            </Text>
                        </View>
                    ) : (
                        conversations.map((conversation) => (
                            <TouchableOpacity
                                key={conversation._id || conversation.sessionId}
                                onPress={() => setSelectedConversation(conversation)}
                                className="p-5 mb-4 bg-card rounded-2xl border border-border shadow-sm"
                            >
                                <View className="flex-row items-start">
                                    <View className="h-12 w-12 rounded-2xl bg-primary/10 items-center justify-center mr-4">
                                        <MessageSquare size={23} color="hsl(25 95% 53%)" />
                                    </View>
                                    <View className="flex-1">
                                        <View className="flex-row items-center mb-2">
                                            <Clock size={12} color="hsl(240 4% 46%)" />
                                            <Text className="text-xs text-muted-foreground ml-1 font-fredoka">
                                                {formatDate(conversation.updatedAt)}
                                            </Text>
                                        </View>
                                        <Text className="text-foreground font-fredoka leading-5" numberOfLines={3}>
                                            {getPreview(conversation)}
                                        </Text>
                                        <Text className="text-[10px] font-bold text-muted-foreground uppercase mt-3 font-fredoka">
                                            {conversation.messages.length} messages
                                        </Text>
                                    </View>
                                    <ChevronRight size={20} color="hsl(240 4% 46%)" />
                                </View>
                            </TouchableOpacity>
                        ))
                    )}
                    <View className="h-10" />
                </ScrollView>
            )}
        </View>
    );
}
