import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import Animated, {
    useAnimatedStyle,
    withRepeat,
    withTiming,
    withSequence,
    withDelay,
    useSharedValue,
    withSpring
} from 'react-native-reanimated';
import { Sparkles } from 'lucide-react-native';

const Dot = ({ delay }: { delay: number }) => {
    const scale = useSharedValue(1);
    const opacity = useSharedValue(0.4);

    useEffect(() => {
        scale.value = withDelay(
            delay,
            withRepeat(
                withSequence(
                    withTiming(1.5, { duration: 500 }),
                    withTiming(1, { duration: 500 })
                ),
                -1,
                false
            )
        );
        opacity.value = withDelay(
            delay,
            withRepeat(
                withSequence(
                    withTiming(1, { duration: 500 }),
                    withTiming(0.4, { duration: 500 })
                ),
                -1,
                false
            )
        );
    }, []);

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
        opacity: opacity.value,
    }));

    return (
        <Animated.View
            className="h-2 w-2 rounded-full bg-primary mx-1"
            style={animatedStyle}
        />
    );
};

export const ThinkingLoader = () => {
    const iconRotate = useSharedValue(0);

    useEffect(() => {
        iconRotate.value = withRepeat(
            withTiming(360, { duration: 2000 }),
            -1,
            false
        );
    }, []);

    const iconStyle = useAnimatedStyle(() => ({
        transform: [{ rotate: `${iconRotate.value}deg` }],
    }));

    return (
        <View className="flex-row items-center justify-center p-6 bg-background rounded-2xl border border-border shadow-sm">
            <Animated.View style={iconStyle} className="mr-3">
                <Sparkles size={20} color="hsl(25 95% 53%)" />
            </Animated.View>

            <View className="flex-col">
                <Text className="text-sm font-bold text-foreground font-fredoka mb-1">
                    Son of Anton is thinking...
                </Text>
                <View className="flex-row items-center h-4">
                    <Dot delay={0} />
                    <Dot delay={200} />
                    <Dot delay={400} />
                </View>
            </View>
        </View>
    );
};
