import React from 'react';
import { View, Text, Image, TouchableOpacity, Linking } from 'react-native';
import { Star } from 'lucide-react-native';

interface ProductDeal {
    title: string;
    price: number;
    source: string;
    link: string;
    image?: string;
    rating?: string;
}

interface ProductCardProps {
    deal: ProductDeal;
}

export const ProductCard = ({ deal }: ProductCardProps) => {
    const handlePress = () => {
        if (deal.link) {
            Linking.openURL(deal.link);
        }
    };

    return (
        <TouchableOpacity
            onPress={handlePress}
            className="bg-card rounded-xl shadow-sm border border-border overflow-hidden w-40 mr-4"
        >
            <Image
                source={{ uri: deal.image || 'https://via.placeholder.com/150' }}
                className="w-full h-32 bg-muted"
                resizeMode="contain"
            />
            <View className="p-3">
                <Text className="text-xs text-primary font-medium mb-1 font-fredoka">{deal.source}</Text>
                <Text numberOfLines={2} className="text-sm font-semibold text-foreground mb-1 leading-4 font-fredoka">
                    {deal.title}
                </Text>
                <Text className="text-lg font-bold text-foreground font-fredoka">
                    ${deal.price.toFixed(2)}
                </Text>
                {deal.rating && (
                    <View className="flex-row items-center mt-1">
                        <Star size={12} fill="#FBBF24" color="#FBBF24" />
                        <Text className="text-xs text-muted-foreground ml-1 font-fredoka">{deal.rating}</Text>
                    </View>
                )}
            </View>
        </TouchableOpacity>
    );
};
