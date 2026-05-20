import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Linking, RefreshControl, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { Activity, Calendar, ChevronDown, ChevronUp, ExternalLink, Search, ToggleLeft, ToggleRight, Users } from 'lucide-react-native';
import { chatApi } from '../services/api';
import { MobileChatHeader } from '../components/MobileChatHeader';

interface SearchParty {
    _id?: string;
    id?: string;
    itemName: string;
    searchQuery?: string;
    maxPrice?: number;
    preferences?: string;
    isActive: boolean;
    searchFrequency?: number;
    lastSearched?: string;
    foundResults?: any[] | number;
    createdAt?: string;
}

const partyId = (party: SearchParty) => party._id || party.id || party.itemName;

const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'Never';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

const resultCount = (party: SearchParty) => (Array.isArray(party.foundResults) ? party.foundResults.length : party.foundResults || 0);
const fallbackImage = require('../assets/images/logo-mark.png');

export default function SearchPartiesScreen() {
    const [parties, setParties] = useState<SearchParty[]>([]);
    const [expandedParties, setExpandedParties] = useState<Set<string>>(new Set());
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [updatingId, setUpdatingId] = useState<string | null>(null);

    useEffect(() => {
        fetchParties();
    }, []);

    const fetchParties = async () => {
        try {
            setIsLoading(true);
            const data = await chatApi.getSearchParties();
            setParties(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Error fetching search parties:', error);
        } finally {
            setIsLoading(false);
            setIsRefreshing(false);
        }
    };

    const toggleSearchParty = async (party: SearchParty) => {
        const id = partyId(party);
        if (!id) return;

        setUpdatingId(id);
        setParties((prev) => prev.map((item) => (partyId(item) === id ? { ...item, isActive: !item.isActive } : item)));

        try {
            await chatApi.toggleSearchParty(id);
        } catch (error) {
            setParties((prev) => prev.map((item) => (partyId(item) === id ? { ...item, isActive: party.isActive } : item)));
            Alert.alert('Update failed', 'Could not update this search party. Please try again.');
        } finally {
            setUpdatingId(null);
        }
    };

    const toggleExpanded = (id: string) => {
        setExpandedParties((prev) => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    const renderResults = (party: SearchParty) => {
        const results = Array.isArray(party.foundResults) ? party.foundResults : [];
        if (results.length === 0) {
            return (
                <Text className="text-sm text-muted-foreground font-fredoka mt-3">
                    No saved results yet. Pull to refresh after the next search run.
                </Text>
            );
        }

        return (
            <View className="mt-4 gap-3">
                {results.slice(0, 6).map((result, index) => (
                    <TouchableOpacity
                        key={`${result.title}-${index}`}
                        onPress={() => result.link && Linking.openURL(result.link)}
                        className="flex-row bg-secondary rounded-2xl p-3 border border-border"
                    >
                        <Image
                            source={result.image || result.thumbnail ? { uri: result.image || result.thumbnail } : fallbackImage}
                            className="w-16 h-16 rounded-xl bg-muted mr-3"
                            resizeMode="cover"
                        />
                        <View className="flex-1">
                            <Text className="font-bold text-foreground font-fredoka" numberOfLines={2}>
                                {result.title}
                            </Text>
                            <Text className="text-primary font-bold mt-1 font-fredoka">
                                {typeof result.price === 'number' ? `₦${result.price.toLocaleString()}` : 'Price unavailable'}
                            </Text>
                            <Text className="text-xs text-muted-foreground mt-1 font-fredoka">{result.source}</Text>
                        </View>
                        <ExternalLink size={16} color="hsl(240 4% 46%)" />
                    </TouchableOpacity>
                ))}
            </View>
        );
    };

    return (
        <View className="flex-1 bg-background">
            <MobileChatHeader showBackButton={true} />

            {isLoading && !isRefreshing ? (
                <View className="flex-1 justify-center items-center">
                    <ActivityIndicator size="large" color="hsl(25 95% 53%)" />
                    <Text className="mt-3 text-muted-foreground font-fredoka">Loading search parties...</Text>
                </View>
            ) : (
                <ScrollView
                    className="flex-1 px-4 pt-5"
                    refreshControl={
                        <RefreshControl refreshing={isRefreshing} onRefresh={() => {
                            setIsRefreshing(true);
                            fetchParties();
                        }} />
                    }
                >
                    <View className="flex-row items-center justify-between mb-6">
                        <View>
                            <Text className="text-3xl font-bold text-foreground font-fredoka">Search Parties</Text>
                            <Text className="text-muted-foreground font-fredoka">Ongoing deal watches</Text>
                        </View>
                        {parties.length > 0 && (
                            <View className="bg-secondary rounded-full px-3 py-1">
                                <Text className="text-xs font-bold text-muted-foreground font-fredoka">{parties.length} total</Text>
                            </View>
                        )}
                    </View>

                    {parties.length === 0 ? (
                        <View className="items-center justify-center mt-20 opacity-60">
                            <Users size={64} color="hsl(240 4% 46%)" />
                            <Text className="text-lg font-bold mt-4 font-fredoka text-foreground">No Search Parties</Text>
                            <Text className="text-center text-muted-foreground mt-2 font-fredoka">
                                Deal watches created from no-result searches will appear here.
                            </Text>
                        </View>
                    ) : (
                        parties.map((party) => {
                            const id = partyId(party);
                            const expanded = expandedParties.has(id);

                            return (
                                <View key={id} className="p-5 mb-4 bg-card rounded-2xl border border-border shadow-sm">
                                    <View className="flex-row items-center justify-between mb-3">
                                        <View className="flex-row items-center flex-1">
                                            <View className="h-11 w-11 rounded-2xl bg-primary/10 items-center justify-center mr-3">
                                                <Search size={21} color="hsl(25 95% 53%)" />
                                            </View>
                                            <View className="flex-1">
                                                <Text className="text-lg font-bold text-foreground font-fredoka" numberOfLines={1}>
                                                    {party.itemName}
                                                </Text>
                                                {!!party.searchQuery && (
                                                    <Text className="text-xs text-muted-foreground font-fredoka" numberOfLines={1}>
                                                        {party.searchQuery}
                                                    </Text>
                                                )}
                                            </View>
                                        </View>
                                        <TouchableOpacity
                                            onPress={() => toggleSearchParty(party)}
                                            disabled={updatingId === id}
                                            className="p-2"
                                        >
                                            {party.isActive ? <ToggleRight size={34} color="#16a34a" /> : <ToggleLeft size={34} color="hsl(240 4% 46%)" />}
                                        </TouchableOpacity>
                                    </View>

                                    <View className="gap-2">
                                        <View className="flex-row items-center">
                                            <Activity size={14} color="hsl(240 4% 46%)" />
                                            <Text className="text-sm text-muted-foreground ml-2 font-fredoka">
                                                Frequency: Every {party.searchFrequency || 24} hours
                                            </Text>
                                        </View>
                                        <View className="flex-row items-center">
                                            <Calendar size={14} color="hsl(240 4% 46%)" />
                                            <Text className="text-sm text-muted-foreground ml-2 font-fredoka">
                                                Last Search: {formatDate(party.lastSearched)}
                                            </Text>
                                        </View>
                                        {!!party.preferences && (
                                            <Text className="text-sm text-muted-foreground font-fredoka mt-1">
                                                Preferences: {party.preferences}
                                            </Text>
                                        )}
                                    </View>

                                    <TouchableOpacity
                                        className="mt-4 pt-4 border-t border-border flex-row items-center justify-center"
                                        onPress={() => toggleExpanded(id)}
                                    >
                                        <Text className="text-primary font-bold text-center font-fredoka mr-2">
                                            {resultCount(party)} Results Found
                                        </Text>
                                        {expanded ? <ChevronUp size={18} color="hsl(25 95% 53%)" /> : <ChevronDown size={18} color="hsl(25 95% 53%)" />}
                                    </TouchableOpacity>

                                    {expanded && renderResults(party)}
                                </View>
                            );
                        })
                    )}
                    <View className="h-10" />
                </ScrollView>
            )}
        </View>
    );
}
