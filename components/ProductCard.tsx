import React from 'react';
import { View, Text, Image, TouchableOpacity, Linking } from 'react-native';
import { Star, CheckCircle2, Circle, Trophy } from 'lucide-react-native';

interface ProductDeal {
    title: string;
    price: number;
    source: string;
    link: string;
    image?: string;
    rating?: string | number;
    reviews?: string | number;
    id?: string;
}

interface ProductCardProps {
    deal: ProductDeal;
    isSelectable?: boolean;
    isSelected?: boolean;
    onSelect?: () => void;
    isWinner?: boolean;
}

const fallbackImage = require('../assets/images/logo-mark.png');

export const ProductCard = ({ deal, isSelectable = false, isSelected = false, onSelect, isWinner = false }: ProductCardProps) => {
    const handleCardPress = () => {
        if (deal.link) {
            Linking.openURL(deal.link);
        }
    };

    const handleSelectPress = (e: any) => {
        // Prevent event bubbling if possible, though TouchableOpacity handles its own events
        if (isSelectable && onSelect) {
            onSelect();
        }
    };

    return (
        <TouchableOpacity
            onPress={handleCardPress}
            activeOpacity={0.8}
            className={`bg-card rounded-2xl shadow-sm border overflow-hidden w-44 mr-4 mb-2 
                ${isWinner ? 'border-yellow-400 border-2 bg-yellow-50/30' :
                    isSelected ? 'border-primary border-2' : 'border-border'}`}
        >
            <View className="relative">
                <Image
                    source={deal.image ? { uri: deal.image } : fallbackImage}
                    className="w-full h-36 bg-muted"
                    resizeMode="cover"
                />

                {isWinner ? (
                    <View className="absolute top-2 left-2 bg-yellow-400 px-2 py-1 rounded-lg shadow-sm flex-row items-center">
                        <Trophy size={10} color="white" fill="white" />
                        <Text className="text-[10px] text-white font-bold font-fredoka uppercase tracking-wider ml-1">
                            TOP PICK
                        </Text>
                    </View>
                ) : (
                    <View className="absolute top-2 left-2 bg-background/90 px-2 py-1 rounded-lg border border-border shadow-sm">
                        <Text className="text-[10px] text-primary font-bold font-fredoka uppercase tracking-wider">
                            {deal.source}
                        </Text>
                    </View>
                )}

                {isSelectable && !isWinner && (
                    <TouchableOpacity
                        onPress={handleSelectPress}
                        className="absolute top-2 right-2 z-10"
                    >
                        {isSelected ? (
                            <CheckCircle2 size={24} color="hsl(25 95% 53%)" fill="white" />
                        ) : (
                            <Circle size={24} color="rgba(255,255,255,0.8)" fill="rgba(0,0,0,0.2)" />
                        )}
                    </TouchableOpacity>
                )}
            </View>

            <View className="p-3">
                <Text numberOfLines={2} className="text-sm font-semibold text-foreground mb-2 leading-tight font-fredoka h-8">
                    {deal.title}
                </Text>

                <View className="flex-row items-center justify-between mb-3">
                    <Text className="text-lg font-bold text-primary font-fredoka">
                        {typeof deal.price === 'number' ? `₦${deal.price.toLocaleString()}` : 'N/A'}
                    </Text>
                    {deal.rating && (
                        <View className="flex-row items-center bg-yellow-50 px-1.5 py-0.5 rounded-md border border-yellow-100">
                            <Star size={10} fill="#FBBF24" color="#FBBF24" />
                            <Text className="text-[10px] font-bold text-yellow-700 ml-1 font-fredoka">{deal.rating}</Text>
                        </View>
                    )}
                </View>

                {isWinner ? (
                    <TouchableOpacity
                        onPress={handleCardPress}
                        className="bg-yellow-400 py-2 rounded-xl items-center shadow-sm"
                    >
                        <Text className="text-white font-bold text-xs font-fredoka">Get Winner Deal</Text>
                    </TouchableOpacity>
                ) : !isSelectable ? (
                    <TouchableOpacity
                        onPress={handleCardPress}
                        className="bg-primary/10 py-2 rounded-xl border border-primary/20 items-center"
                    >
                        <Text className="text-primary font-bold text-xs font-fredoka">View Deal</Text>
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity
                        onPress={handleSelectPress}
                        className={`py-2 rounded-xl border items-center ${isSelected ? 'bg-primary border-primary' : 'bg-transparent border-gray-200'}`}
                    >
                        <Text className={`font-bold text-xs font-fredoka ${isSelected ? 'text-white' : 'text-gray-500'}`}>
                            {isSelected ? 'Selected' : 'Select'}
                        </Text>
                    </TouchableOpacity>
                )}
            </View>
        </TouchableOpacity>
    );
};
