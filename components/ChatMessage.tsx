import React from 'react';
import { View, Text, Image } from 'react-native';
import { clsx } from 'clsx';

interface ChatMessageProps {
    message: string;
    isUser: boolean;
    image?: string;
}

export const ChatMessage = ({ message, isUser, image }: ChatMessageProps) => {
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
            </View>
        </View>
    );
};
