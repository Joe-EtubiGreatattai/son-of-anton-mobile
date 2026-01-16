import React, { useState, useRef, useEffect } from 'react';
import { View, FlatList, ScrollView, Text, KeyboardAvoidingView, Platform, Keyboard } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChatMessage } from '@/components/ChatMessage';
import { ChatInput } from '@/components/ChatInput';
import { ProductCard } from '@/components/ProductCard';
import SearchProgressLoader from '@/components/SearchProgressLoader';
import { chatApi } from '@/services/api';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  image?: string;
  deals?: any[];
}

export default function ChatScreen() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | undefined>(undefined);
  const flatListRef = useRef<FlatList>(null);

  const handleSend = async (text: string, image?: any) => {
    if (!text && !image) return;

    // Add user message to UI
    const newMessage: Message = {
      id: Date.now().toString(),
      text,
      isUser: true,
      image: image ? image.uri : undefined,
    };

    setMessages(prev => [...prev, newMessage]);
    setIsLoading(true); // Start "Thinking..."

    try {
      let response;

      if (image) {
        // Handle Vision Request
        const formData = new FormData();
        formData.append('image', {
          uri: image.uri,
          type: image.mimeType || 'image/jpeg',
          name: image.fileName || 'upload.jpg',
        } as any);
        if (text) formData.append('message', text);
        if (sessionId) formData.append('sessionId', sessionId);

        response = await chatApi.sendVisionMessage(formData);
      } else {
        // Handle Text Chat
        response = await chatApi.sendMessage(text, sessionId);
      }

      // Update Session ID
      if (response.sessionId) {
        setSessionId(response.sessionId);
      }

      // Parse AI Response
      let aiText = response.message || response.aiResponse || "Here is what I found:";
      let deals = response.results || response.deals || [];

      // Add AI Message to UI
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: aiText,
        isUser: false,
        deals: deals.length > 0 ? deals : undefined,
      };

      setMessages(prev => [...prev, aiMessage]);

    } catch (error) {
      console.error("Chat Error:", error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: "Sorry, something went wrong. Please try again.",
        isUser: false,
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // Auto-scroll to bottom when messages change or keyboard opens
  useEffect(() => {
    if (messages.length > 0) {
      // Small timeout to ensure layout is updated
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        <View className="flex-1">
          {messages.length === 0 ? (
            <View className="flex-1 justify-center items-center p-8">
              <Text className="text-3xl font-fredoka text-primary mb-2">Son of Anton</Text>
              <Text className="text-center text-muted-foreground font-fredoka text-lg">
                Ask me anything or upload an image to find products!
              </Text>
            </View>
          ) : (
            <FlatList
              ref={flatListRef}
              data={messages}
              keyExtractor={item => item.id}
              renderItem={({ item }) => (
                <View>
                  <ChatMessage
                    message={item.text}
                    isUser={item.isUser}
                    image={item.image}
                  />

                  {/* Horizontal Scroll for Deals */}
                  {item.deals && item.deals.length > 0 && (
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      className="pl-4 mb-4"
                    >
                      {item.deals.map((deal, index) => (
                        <ProductCard key={index} deal={deal} />
                      ))}
                      <View className="w-4" />
                    </ScrollView>
                  )}
                </View>
              )}
              contentContainerStyle={{ paddingVertical: 16 }}
              onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
            />
          )}
        </View>

        {/* Loading Indicator */}
        {isLoading && (
          <View className="p-4 bg-background border-t border-border">
            <SearchProgressLoader />
          </View>
        )}

        {/* Input Area */}
        <ChatInput onSend={handleSend} disabled={isLoading} />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
