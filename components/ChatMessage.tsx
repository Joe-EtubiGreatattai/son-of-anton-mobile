import React from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { ThumbsDown, ThumbsUp } from 'lucide-react-native';
import { clsx } from 'clsx';

interface ChatMessageProps {
    message: string;
    isUser: boolean;
    image?: string;
    timestamp?: string;
    feedback?: boolean | null;
    onFeedback?: (isPositive: boolean) => void;
}

export const ChatMessage = ({ message, isUser, image, timestamp, feedback, onFeedback }: ChatMessageProps) => {
    return (
        <View
            className={clsx(
                "flex-row w-full mb-4 px-4",
                isUser ? "justify-end" : "justify-start"
            )}
        >
            <View
                className={clsx(
                    "max-w-[80%] rounded-2xl p-4",
                    isUser
                        ? "bg-chat-bubble-user rounded-tr-none"
                        : "bg-chat-bubble-ai border border-border rounded-tl-none"
                )}
            >
                {image && (
                    <Image
                        source={{ uri: image }}
                        className="w-full h-48 rounded-lg mb-2 bg-muted"
                        resizeMode="cover"
                    />
                )}
                <Text className={clsx(
                    "text-base leading-6 font-fredoka",
                    isUser ? "text-chat-bubble-user-foreground" : "text-chat-bubble-ai-foreground"
                )}>
                    {message}
                </Text>
                <View className={clsx("flex-row items-center mt-2", isUser ? "justify-end" : "justify-between")}>
                    {!!timestamp && (
                        <Text className={clsx("text-[10px] font-fredoka", isUser ? "text-white/70" : "text-muted-foreground")}>
                            {timestamp}
                        </Text>
                    )}
                    {!isUser && onFeedback && (
                        <View className="flex-row items-center ml-3 gap-2">
                            <TouchableOpacity onPress={() => onFeedback(true)} className="p-1">
                                <ThumbsUp
                                    size={15}
                                    color={feedback === true ? '#16a34a' : 'hsl(240 4% 46%)'}
                                    fill={feedback === true ? '#16a34a' : 'transparent'}
                                />
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => onFeedback(false)} className="p-1">
                                <ThumbsDown
                                    size={15}
                                    color={feedback === false ? '#dc2626' : 'hsl(240 4% 46%)'}
                                    fill={feedback === false ? '#dc2626' : 'transparent'}
                                />
                            </TouchableOpacity>
                        </View>
                    )}
                </View>
            </View>
        </View>
    );
};
