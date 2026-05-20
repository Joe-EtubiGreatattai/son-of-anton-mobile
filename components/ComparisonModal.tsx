import React, { useState, useEffect } from 'react';
import { View, Text, Modal, ScrollView, TouchableOpacity, Image, ActivityIndicator, Dimensions } from 'react-native';
import { X, Trophy, Sparkles, ChevronRight, ExternalLink } from 'lucide-react-native';
import { chatApi } from '../services/api';
import { BlurView } from 'expo-blur';

interface Deal {
    title: string;
    price: number;
    source: string;
    link: string;
    image?: string;
    rating?: string | number;
    reviews?: string | number;
}

interface ComparisonData {
    winnerIndex: number;
    runnerUpIndex: number | null;
    summary: string;
    keyDifferences: {
        feature: string;
        value1: string;
        value2: string;
        note?: string;
    }[];
    verdict: string;
}

interface ComparisonModalProps {
    visible: boolean;
    onClose: () => void;
    products: Deal[];
    onAddToChat?: (winner: Deal, summary: string) => void;
}

const fallbackImage = require('../assets/images/logo-mark.png');

export const ComparisonModal = ({ visible, onClose, products, onAddToChat }: ComparisonModalProps) => {
    const [isLoading, setIsLoading] = useState(false);
    const [comparisonData, setComparisonData] = useState<ComparisonData | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (visible && products.length >= 2) {
            fetchComparison();
        } else if (!visible) {
            setComparisonData(null);
            setError(null);
        }
    }, [visible, products]);

    const fetchComparison = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await chatApi.compareProducts(products);
            // The backend returns { comparison: { ... } }
            setComparisonData(response.comparison || response);
        } catch (err: any) {
            setError('Failed to generate comparison. Please try again.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddToChat = () => {
        if (onAddToChat && comparisonData) {
            const winner = products[comparisonData.winnerIndex];
            onAddToChat(winner, comparisonData.summary);
            onClose();
        }
    };

    const formatPrice = (price: number) => {
        return `₦${price.toLocaleString()}`;
    };

    if (!visible) return null;

    return (
        <Modal
            animationType="slide"
            transparent={true}
            visible={visible}
            onRequestClose={onClose}
        >
            <View className="flex-1 bg-black/50">
                <BlurView intensity={20} className="flex-1">
                    <View className="flex-1 mt-20 bg-background rounded-t-[40px] shadow-2xl overflow-hidden">
                        {/* Header */}
                        <View className="px-6 py-5 border-b border-border flex-row items-center justify-between">
                            <View className="flex-row items-center">
                                <View className="h-10 w-10 rounded-xl bg-primary/10 items-center justify-center mr-3">
                                    <Sparkles size={20} color="hsl(25 95% 53%)" />
                                </View>
                                <View>
                                    <Text className="text-lg font-bold text-foreground font-fredoka">Product Comparison</Text>
                                    <Text className="text-xs text-muted-foreground font-fredoka">{products.length} Items Selected</Text>
                                </View>
                            </View>
                            <TouchableOpacity
                                onPress={onClose}
                                className="h-10 w-10 rounded-full bg-secondary items-center justify-center"
                            >
                                <X size={20} color="hsl(240 10% 10%)" />
                            </TouchableOpacity>
                        </View>

                        {isLoading ? (
                            <View className="flex-1 items-center justify-center p-10">
                                <ActivityIndicator size="large" color="hsl(25 95% 53%)" />
                                <Text className="mt-4 text-center font-fredoka text-foreground font-bold text-lg">Analysing Products...</Text>
                                <Text className="mt-2 text-center font-fredoka text-muted-foreground">Son of Anton is picking the best deal for you</Text>
                            </View>
                        ) : error ? (
                            <View className="flex-1 items-center justify-center p-10">
                                <Text className="text-red-500 font-fredoka text-center mb-4">{error}</Text>
                                <TouchableOpacity
                                    onPress={fetchComparison}
                                    className="bg-primary px-6 py-3 rounded-xl"
                                >
                                    <Text className="text-white font-bold font-fredoka">Try Again</Text>
                                </TouchableOpacity>
                            </View>
                        ) : comparisonData ? (
                            <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
                                <View className="p-6">
                                    {/* Winner Section */}
                                    <View className="mb-8 relative pt-4">
                                        <View className="absolute top-0 left-0 right-0 items-center z-10">
                                            <View className="bg-yellow-400 px-6 py-1.5 rounded-full flex-row items-center shadow-md">
                                                <Trophy size={16} color="white" fill="white" />
                                                <Text className="text-white font-bold font-fredoka ml-2 uppercase text-xs tracking-wider">WINNER</Text>
                                            </View>
                                        </View>

                                        <View className="bg-yellow-50/50 rounded-3xl border-2 border-yellow-200 p-5 mt-4">
                                            <View className="flex-row gap-4 mb-4">
                                                <View className="w-24 h-24 bg-white rounded-2xl shadow-sm border border-yellow-100 p-2 items-center justify-center">
                                                    <Image
                                                        source={products[comparisonData.winnerIndex].image ? { uri: products[comparisonData.winnerIndex].image } : fallbackImage}
                                                        className="w-full h-full"
                                                        resizeMode="contain"
                                                    />
                                                </View>
                                                <View className="flex-1 justify-center">
                                                    <Text numberOfLines={2} className="text-base font-bold text-foreground font-fredoka mb-1">
                                                        {products[comparisonData.winnerIndex].title}
                                                    </Text>
                                                    <Text className="text-xl font-bold text-primary font-fredoka">
                                                        {formatPrice(products[comparisonData.winnerIndex].price)}
                                                    </Text>
                                                </View>
                                            </View>

                                            <View className="bg-white/80 p-4 rounded-2xl border border-yellow-100 mb-4">
                                                <Text className="text-sm italic text-muted-foreground font-fredoka leading-normal">
                                                    "{comparisonData.summary}"
                                                </Text>
                                            </View>

                                            <TouchableOpacity className="bg-yellow-500 py-3.5 rounded-2xl items-center flex-row justify-center shadow-sm">
                                                <Text className="text-white font-bold font-fredoka mr-2">Get the Winner</Text>
                                                <ExternalLink size={16} color="white" />
                                            </TouchableOpacity>
                                        </View>
                                    </View>

                                    {/* Comparison Table */}
                                    <View className="mb-8">
                                        <Text className="text-sm font-bold text-muted-foreground uppercase tracking-widest font-fredoka mb-4 px-1">Detailed Comparison</Text>
                                        <View className="bg-card rounded-3xl border border-border overflow-hidden">
                                            <View className="flex-row bg-muted/30 border-b border-border">
                                                <View className="flex-1 p-3"><Text className="text-xs font-bold text-muted-foreground uppercase font-fredoka">Feature</Text></View>
                                                <View className="flex-1 p-3 border-l border-border bg-yellow-400/10"><Text className="text-xs font-bold text-primary uppercase font-fredoka text-center">Winner</Text></View>
                                                <View className="flex-1 p-3 border-l border-border"><Text className="text-xs font-bold text-muted-foreground uppercase font-fredoka text-center">Others</Text></View>
                                            </View>

                                            {comparisonData.keyDifferences.map((diff, idx) => (
                                                <View key={idx} className="flex-row border-b border-border last:border-0">
                                                    <View className="flex-1 p-3 justify-center">
                                                        <Text className="text-xs font-bold text-muted-foreground font-fredoka">{diff.feature}</Text>
                                                    </View>
                                                    <View className="flex-1 p-3 border-l border-border bg-yellow-50/30 justify-center">
                                                        <Text className="text-xs font-bold text-foreground font-fredoka text-center">{diff.value1}</Text>
                                                    </View>
                                                    <View className="flex-1 p-3 border-l border-border justify-center">
                                                        <Text className="text-xs text-muted-foreground font-fredoka text-center">{diff.value2}</Text>
                                                    </View>
                                                </View>
                                            ))}
                                        </View>
                                    </View>

                                    {/* Verdict */}
                                    <View className="items-center pb-6">
                                        <Text className="text-xs font-bold text-muted-foreground uppercase tracking-widest font-fredoka mb-2">Final Verdict</Text>
                                        <Text className="text-2xl font-bold text-primary font-fredoka text-center">{comparisonData.verdict}</Text>
                                    </View>

                                    {/* Add to Chat Action */}
                                    <View className="pb-10">
                                        <TouchableOpacity
                                            onPress={handleAddToChat}
                                            className="bg-foreground py-4 rounded-2xl items-center flex-row justify-center shadow-lg"
                                        >
                                            <Sparkles size={18} color="white" />
                                            <Text className="text-background font-bold font-fredoka ml-2 text-base">Pin to Chat History</Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            </ScrollView>
                        ) : null}
                    </View>
                </BlurView>
            </View>
        </Modal>
    );
};
