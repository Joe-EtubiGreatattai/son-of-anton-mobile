import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Linking,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Bell, Camera, Sparkles, X } from 'lucide-react-native';
import { ChatMessage } from '@/components/ChatMessage';
import { ChatInput } from '@/components/ChatInput';
import { ProductCard } from '@/components/ProductCard';
import { MobileChatHeader } from '@/components/MobileChatHeader';
import SearchProgressLoader from '@/components/SearchProgressLoader';
import { ThinkingLoader } from '@/components/ThinkingLoader';
import { ComparisonModal } from '@/components/ComparisonModal';
import { chatApi } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';

interface Deal {
  id?: string;
  title: string;
  price: number;
  source: string;
  link: string;
  rating?: string | number;
  reviews?: string | number;
  image?: string;
  thumbnail?: string;
}

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: string;
  image?: string;
  type?: 'message' | 'recommendation' | 'search_parties_list' | 'comparison_result';
  deals?: Deal[];
  recommendation?: {
    deal: Deal;
    reason: string;
  };
  comparisonData?: any;
  searchQuery?: string;
  searchParties?: any[];
  feedback?: boolean | null;
}

const STORAGE_KEYS = {
  MESSAGES: 'chat_messages',
  SESSION_ID: 'chat_session_id',
  CONVERSATION_TITLE: 'chat_conversation_title',
  SEARCH_COUNT: 'chat_search_count',
};

const nowTime = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

const normalizeDeal = (deal: any, prefix: string, index: number): Deal => ({
  ...deal,
  id: deal.id || `${prefix}-${Date.now()}-${index}`,
  image: deal.image || deal.thumbnail,
});

const toStoredBackendMessage = (message: Message) => ({
  role: message.isUser ? 'user' : 'assistant',
  content: message.text,
  timestamp: new Date().toISOString(),
  metadata: {
    type: message.type,
    deals: message.deals,
    recommendation: message.recommendation,
    comparisonData: message.comparisonData,
    searchQuery: message.searchQuery,
    searchParties: message.searchParties,
    image: message.image,
    feedback: message.feedback,
  },
});

const fromBackendMessage = (msg: any, sessionId: string, index: number): Message => ({
  id: `${sessionId}-${index}`,
  text: msg.content || msg.text || '',
  isUser: msg.role === 'user' || msg.isUser === true,
  timestamp: msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : nowTime(),
  type: msg.type || msg.metadata?.type,
  deals: msg.deals || msg.metadata?.deals,
  recommendation: msg.recommendation || msg.metadata?.recommendation,
  comparisonData: msg.comparisonData || msg.metadata?.comparisonData,
  searchQuery: msg.searchQuery || msg.metadata?.searchQuery,
  searchParties: msg.searchParties || msg.metadata?.searchParties,
  image: msg.image || msg.metadata?.image,
  feedback: msg.feedback ?? msg.metadata?.feedback,
});

export default function ChatScreen() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchStatus, setSearchStatus] = useState('');
  const [resultsFound, setResultsFound] = useState(0);
  const [sessionId, setSessionId] = useState<string | undefined>(undefined);
  const [loadedConversationTitle, setLoadedConversationTitle] = useState<string | null>(null);
  const [selectedProducts, setSelectedProducts] = useState<Deal[]>([]);
  const [isComparisonVisible, setIsComparisonVisible] = useState(false);
  const flatListRef = useRef<FlatList>(null);
  const syncTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { token } = useAuth();

  const loadPersistedState = useCallback(async () => {
    try {
      const [savedMessages, savedSessionId, savedTitle] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.MESSAGES),
        AsyncStorage.getItem(STORAGE_KEYS.SESSION_ID),
        AsyncStorage.getItem(STORAGE_KEYS.CONVERSATION_TITLE),
      ]);

      const parsedMessages = savedMessages ? JSON.parse(savedMessages) : [];
      setMessages(Array.isArray(parsedMessages) ? parsedMessages : []);
      setSessionId(savedSessionId || undefined);
      setLoadedConversationTitle(savedTitle);

      if (token && (!parsedMessages || parsedMessages.length === 0)) {
        const data = await chatApi.getUserData();
        const lastConversation = data.conversations?.[0];
        if (lastConversation) {
          setMessages(lastConversation.messages.map((msg: any, index: number) => fromBackendMessage(msg, lastConversation.sessionId, index)));
          setSessionId(lastConversation.sessionId);
          setLoadedConversationTitle(lastConversation.title || null);
        }
      }
    } catch (error) {
      console.error('Error loading persisted state:', error);
    }
  }, [token]);

  useFocusEffect(
    useCallback(() => {
      loadPersistedState();
    }, [loadPersistedState])
  );

  useEffect(() => {
    const persistMessages = async () => {
      try {
        await AsyncStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(messages));
        if (sessionId) await AsyncStorage.setItem(STORAGE_KEYS.SESSION_ID, sessionId);
        if (loadedConversationTitle) {
          await AsyncStorage.setItem(STORAGE_KEYS.CONVERSATION_TITLE, loadedConversationTitle);
        } else {
          await AsyncStorage.removeItem(STORAGE_KEYS.CONVERSATION_TITLE);
        }
      } catch (error) {
        console.error('Error persisting messages:', error);
      }
    };

    persistMessages();
  }, [messages, sessionId, loadedConversationTitle]);

  useEffect(() => {
    if (!token || !sessionId || messages.length === 0) return;
    if (syncTimer.current) clearTimeout(syncTimer.current);

    syncTimer.current = setTimeout(() => {
      chatApi
        .syncConversation(sessionId, messages.map(toStoredBackendMessage), loadedConversationTitle)
        .catch((error) => console.error('Background chat sync failed:', error.message));
    }, 1000);

    return () => {
      if (syncTimer.current) clearTimeout(syncTimer.current);
    };
  }, [messages, sessionId, token, loadedConversationTitle]);

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [messages, isLoading, isSearching]);

  const handleReset = async () => {
    try {
      await chatApi.resetConversation(sessionId);
    } catch (error) {
      console.error('Reset API failed:', error);
    }

    setMessages([]);
    setSessionId(undefined);
    setLoadedConversationTitle(null);
    setSelectedProducts([]);
    await Promise.all([
      AsyncStorage.removeItem(STORAGE_KEYS.MESSAGES),
      AsyncStorage.removeItem(STORAGE_KEYS.SESSION_ID),
      AsyncStorage.removeItem(STORAGE_KEYS.CONVERSATION_TITLE),
    ]);
  };

  const handleFeedback = async (messageId: string, isPositive: boolean) => {
    const target = messages.find((msg) => msg.id === messageId);
    setMessages((prev) => prev.map((msg) => (msg.id === messageId ? { ...msg, feedback: isPositive } : msg)));

    try {
      await chatApi.submitFeedback({
        messageId,
        query: target?.searchQuery,
        isPositive,
        feedbackText: isPositive ? 'Thumbs Up' : 'Thumbs Down',
      });
    } catch (error) {
      setMessages((prev) => prev.map((msg) => (msg.id === messageId ? { ...msg, feedback: undefined } : msg)));
      Alert.alert('Feedback failed', 'Please try again.');
    }
  };

  const toggleProductSelection = (deal: Deal) => {
    setSelectedProducts((prev) => {
      const key = deal.id || `${deal.title}-${deal.source}`;
      const isSelected = prev.some((item) => (item.id || `${item.title}-${item.source}`) === key);
      return isSelected ? prev.filter((item) => (item.id || `${item.title}-${item.source}`) !== key) : [...prev, deal];
    });
  };

  const handlePinComparison = (winner: Deal, summary: string) => {
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        text: `Comparison Result\n\n${summary}`,
        isUser: false,
        timestamp: nowTime(),
        deals: [winner],
        type: 'comparison_result',
      },
    ]);
    setSelectedProducts([]);
  };

  const maybePromptSearchParty = (query: string, hasPhone: boolean) => {
    Alert.alert(
      'Keep watching?',
      hasPhone
        ? `No strong matches yet. Son of Anton can keep checking for "${query}" and notify you.`
        : `No strong matches yet. Add your phone number on the web app to receive search-party alerts for "${query}".`,
      [{ text: 'OK' }]
    );
  };

  const runStreamingSearch = async (searchQuery: string, targetMessageId: string, activeSessionId?: string) => {
    let accumulatedDeals: Deal[] = [];
    setIsSearching(true);
    setSearchStatus('Initializing secure search...');
    setResultsFound(0);

    try {
      await chatApi.executeSearchStream(searchQuery, activeSessionId, (event, eventData) => {
        if (event === 'search-start') {
          setSearchStatus('Initializing secure search...');
          setResultsFound(0);
        }

        if (event === 'search-progress') {
          setSearchStatus(eventData.message || 'Searching stores...');
          if (typeof eventData.resultsFound === 'number') setResultsFound(eventData.resultsFound);
        }

        if (event === 'deals') {
          const newDeals = (Array.isArray(eventData) ? eventData : []).map((deal: any, index: number) => normalizeDeal(deal, 'stream', index));
          accumulatedDeals = [...accumulatedDeals, ...newDeals];
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === targetMessageId
                ? {
                    ...msg,
                    type: 'recommendation',
                    deals: accumulatedDeals,
                    searchQuery,
                  }
                : msg
            )
          );
        }

        if (event === 'local-status' && eventData.found === 0) {
          maybePromptSearchParty(searchQuery, !!eventData.userHasPhone);
        }

        if (event === 'done') {
          setMessages((prev) =>
            prev.map((msg) => {
              if (msg.id !== targetMessageId) return msg;

              if (accumulatedDeals.length === 0) {
                return {
                  ...msg,
                  text:
                    eventData.noResultsMessage ||
                    "I couldn't find matching products right now. Try a shorter product name, or set up a search party to keep watching.",
                  type: 'message',
                  deals: [],
                  searchQuery,
                };
              }

              const bestDeal = [...accumulatedDeals].sort((a, b) => Number(a.price || Infinity) - Number(b.price || Infinity))[0];
              return {
                ...msg,
                text: 'Here are the results I found!',
                type: 'recommendation',
                deals: accumulatedDeals,
                recommendation: {
                  deal: bestDeal,
                  reason: eventData.aiDealSummary || 'Best match from the current results.',
                },
                searchQuery,
              };
            })
          );
        }
      });

      const currentCount = Number((await AsyncStorage.getItem(STORAGE_KEYS.SEARCH_COUNT)) || '0') + 1;
      await AsyncStorage.setItem(STORAGE_KEYS.SEARCH_COUNT, String(currentCount));
      if (currentCount % 3 === 0) {
        Alert.alert('Quick feedback', 'Were these search results useful?', [
          { text: 'No', onPress: () => chatApi.submitFeedback({ messageId: `global_${Date.now()}`, query: searchQuery, isPositive: false, feedbackText: 'Global: No' }) },
          { text: 'Yes', onPress: () => chatApi.submitFeedback({ messageId: `global_${Date.now()}`, query: searchQuery, isPositive: true, feedbackText: 'Global: Yes' }) },
        ]);
      }
    } catch (error) {
      console.error('Search streaming failed:', error);
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === targetMessageId
            ? { ...msg, text: "I couldn't complete the product search. Please try again.", type: 'message' }
            : msg
        )
      );
    } finally {
      setIsSearching(false);
      setSearchStatus('');
      setResultsFound(0);
    }
  };

  const handleSend = async (text: string, image?: any) => {
    if (!text.trim() && !image) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text,
      isUser: true,
      timestamp: nowTime(),
      image: image?.uri,
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      if (image) {
        const formData = new FormData();
        formData.append('image', {
          uri: image.uri,
          type: image.mimeType || 'image/jpeg',
          name: image.fileName || 'upload.jpg',
        } as any);
        if (text) formData.append('message', text);
        if (sessionId) formData.append('sessionId', sessionId);

        const data = await chatApi.sendVisionMessage(formData);
        if (data.sessionId) setSessionId(data.sessionId);

        const deals = (data.results || data.deals || []).map((deal: any, index: number) => normalizeDeal(deal, 'vision', index));
        const bestDeal = deals.length > 0 ? [...deals].sort((a, b) => Number(a.price || Infinity) - Number(b.price || Infinity))[0] : undefined;

        setMessages((prev) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            text: data.message || data.aiResponse || (deals.length ? 'I found these products based on your image.' : 'I checked the image but did not find products yet.'),
            isUser: false,
            timestamp: nowTime(),
            type: deals.length ? 'recommendation' : 'message',
            deals,
            recommendation: bestDeal ? { deal: bestDeal, reason: 'Best match found for your image.' } : undefined,
            searchQuery: data.searchQuery,
          },
        ]);
        return;
      }

      const data = await chatApi.sendMessage(text, sessionId);
      if (data.sessionId) setSessionId(data.sessionId);

      const aiMessageId = (Date.now() + 1).toString();
      const initialDeals = (data.results || data.deals || []).map((deal: any, index: number) => normalizeDeal(deal, 'chat', index));
      const aiMessage: Message = {
        id: aiMessageId,
        text: data.aiResponse || data.message || 'Let me check that for you.',
        isUser: false,
        timestamp: nowTime(),
        type: initialDeals.length ? 'recommendation' : data.type || 'message',
        deals: initialDeals,
        searchQuery: data.searchQuery,
      };

      setMessages((prev) => [...prev, aiMessage]);
      setIsLoading(false);

      if (data.shouldSearch && data.searchQuery) {
        await runStreamingSearch(data.searchQuery, aiMessageId, data.sessionId || sessionId);
      }
    } catch (error) {
      console.error('Chat error:', error);
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          text: 'Oops. Something went wrong. Please try again.',
          isUser: false,
          timestamp: nowTime(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const renderEmptyState = () => (
    <View className="flex-1 justify-center px-8">
      <View className="items-center mb-8">
        <Image source={require('../../assets/images/logo-mark.png')} className="h-16 w-16 rounded-2xl mb-4" resizeMode="contain" />
        <Text className="text-3xl font-bold text-primary mb-2 font-fredoka">Son of Anton</Text>
        <Text className="text-center text-muted-foreground font-fredoka text-base">
          Ask for products, compare deals, or upload an image to shop from a photo.
        </Text>
      </View>
      <View className="gap-3">
        {[
          { icon: Sparkles, text: 'Find the best iPhone 15 deal under ₦1.5m' },
          { icon: Bell, text: 'Search for running shoes and keep watching prices' },
          { icon: Camera, text: 'Upload an image to identify a product' },
        ].map((item) => (
          <TouchableOpacity
            key={item.text}
            onPress={() => (item.icon === Camera ? undefined : handleSend(item.text))}
            className="flex-row items-center bg-card border border-border rounded-2xl p-4"
          >
            <item.icon size={18} color="hsl(25 95% 53%)" />
            <Text className="ml-3 flex-1 text-foreground font-fredoka">{item.text}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderDeals = (item: Message) => {
    const deals = item.recommendation ? [item.recommendation.deal, ...(item.deals || []).filter((deal) => deal.id !== item.recommendation?.deal.id)] : item.deals || [];
    if (deals.length === 0) return null;

    return (
      <View className="mb-6 mt-2">
        <View className="flex-row items-center mb-3 px-1">
          <Sparkles size={16} color="hsl(25 95% 53%)" />
          <Text className="text-sm font-bold text-foreground ml-2 font-fredoka uppercase tracking-wider">
            {item.type === 'comparison_result' ? 'Comparison Winner' : `Top Matches Found (${deals.length})`}
          </Text>
        </View>
        {item.recommendation && (
          <Text className="text-sm text-muted-foreground font-fredoka mb-3 px-1">{item.recommendation.reason}</Text>
        )}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingLeft: 4, paddingRight: 20 }}>
          {deals.map((deal, index) => (
            <ProductCard
              key={`${item.id}-${deal.id || index}`}
              deal={deal}
              isSelectable={item.type !== 'comparison_result'}
              isSelected={selectedProducts.some((product) => (product.id || product.title) === (deal.id || deal.title))}
              onSelect={() => toggleProductSelection(deal)}
              isWinner={item.type === 'comparison_result' || index === 0}
            />
          ))}
        </ScrollView>
      </View>
    );
  };

  return (
    <View className="flex-1 bg-background">
      <MobileChatHeader onReset={handleReset} sessionId={sessionId} />
      {loadedConversationTitle && (
        <View className="bg-primary/10 border-b border-primary/20 px-4 py-2 flex-row items-center justify-between">
          <Text className="text-primary font-fredoka flex-1" numberOfLines={1}>
            {loadedConversationTitle}
          </Text>
          <TouchableOpacity
            onPress={async () => {
              setLoadedConversationTitle(null);
              setMessages([]);
              setSessionId(undefined);
              await AsyncStorage.removeItem(STORAGE_KEYS.CONVERSATION_TITLE);
            }}
            className="h-7 w-7 rounded-full bg-primary/10 items-center justify-center"
          >
            <X size={14} color="hsl(25 95% 53%)" />
          </TouchableOpacity>
        </View>
      )}

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}
      >
        <View className="flex-1 px-4">
          {messages.length === 0 ? (
            renderEmptyState()
          ) : (
            <FlatList
              ref={flatListRef}
              data={messages}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <View>
                  <ChatMessage
                    message={item.text}
                    isUser={item.isUser}
                    image={item.image}
                    timestamp={item.timestamp}
                    feedback={item.feedback}
                    onFeedback={!item.isUser ? (isPositive) => handleFeedback(item.id, isPositive) : undefined}
                  />
                  {renderDeals(item)}
                  {item.searchParties && item.searchParties.length > 0 && (
                    <View className="bg-card border border-border rounded-2xl p-4 mb-4">
                      <Text className="font-bold text-foreground font-fredoka mb-2">Search Parties</Text>
                      {item.searchParties.map((party: any) => (
                        <Text key={party.id || party._id} className="text-muted-foreground font-fredoka mb-1">
                          {party.itemName} - {party.isActive ? 'Active' : 'Paused'}
                        </Text>
                      ))}
                    </View>
                  )}
                </View>
              )}
              contentContainerStyle={{ paddingTop: 16, paddingBottom: selectedProducts.length > 0 ? 112 : 16 }}
              showsVerticalScrollIndicator={false}
            />
          )}
        </View>

        {selectedProducts.length > 0 && (
          <View className="absolute bottom-24 left-4 right-4 z-50">
            <View className="bg-primary px-4 py-4 rounded-2xl shadow-xl flex-row items-center justify-between">
              <View className="flex-row items-center flex-1">
                <View className="bg-white/20 h-8 w-8 rounded-full items-center justify-center mr-3">
                  <Text className="text-white font-bold">{selectedProducts.length}</Text>
                </View>
                <Text className="text-white font-bold font-fredoka">Products Selected</Text>
              </View>
              <View className="flex-row items-center gap-2">
                <TouchableOpacity onPress={() => setSelectedProducts([])} className="bg-white/10 h-10 w-10 rounded-xl items-center justify-center">
                  <X size={20} color="white" />
                </TouchableOpacity>
                <TouchableOpacity
                  disabled={selectedProducts.length < 2}
                  onPress={() => setIsComparisonVisible(true)}
                  className={`px-5 py-2 rounded-xl flex-row items-center ${selectedProducts.length < 2 ? 'bg-white/20' : 'bg-white'}`}
                >
                  <Text className={`font-bold font-fredoka mr-2 ${selectedProducts.length < 2 ? 'text-white/50' : 'text-primary'}`}>Compare</Text>
                  <Sparkles size={16} color={selectedProducts.length < 2 ? 'rgba(255,255,255,0.5)' : 'hsl(25 95% 53%)'} />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        {(isLoading || isSearching) && (
          <View className="p-4 bg-background border-t border-border">
            {isSearching ? <SearchProgressLoader isSearch status={searchStatus} resultsFound={resultsFound} /> : <ThinkingLoader />}
          </View>
        )}

        <ChatInput onSend={handleSend} disabled={isLoading || isSearching} />
      </KeyboardAvoidingView>

      <ComparisonModal visible={isComparisonVisible} onClose={() => setIsComparisonVisible(false)} products={selectedProducts} onAddToChat={handlePinComparison} />
    </View>
  );
}
