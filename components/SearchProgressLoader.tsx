import React, { useState, useEffect } from "react";
import { View, Text, ActivityIndicator } from "react-native";
import { Search, Package, Globe, FileText, Sparkles, Trophy, Send, ShoppingBag, Tag } from "lucide-react-native";
import Animated, { FadeInDown, FadeIn, ZoomIn } from "react-native-reanimated";
import { clsx } from 'clsx';

interface SearchProgressLoaderProps {
    className?: string;
}

const SearchProgressLoader = ({ className }: SearchProgressLoaderProps) => {
    const [currentStep, setCurrentStep] = useState(0);

    const steps = [
        { text: "Scanning Amazon for best matches...", icon: Search, color: "#3B82F6" },
        { text: "Checking Jumia inventory...", icon: Package, color: "#F97316" },
        { text: "Checking Konga inventory...", icon: ShoppingBag, color: "#EC4899" },
        { text: "Checking Jiji inventory...", icon: Tag, color: "#16A34A" },
        { text: "Browsing Google Shopping results...", icon: Globe, color: "#22C55E" },
        { text: "Compiling all findings...", icon: FileText, color: "#A855F7" },
        { text: "Cleaning and standardizing data...", icon: Sparkles, color: "#EAB308" },
        { text: "Sorting by best value...", icon: Trophy, color: "#EF4444" },
        { text: "Sending curated list to you...", icon: Send, color: "#6366F1" },
    ];

    useEffect(() => {
        if (currentStep < steps.length) {
            const timer = setTimeout(() => {
                setCurrentStep((prev) => prev + 1);
            }, currentStep < 5 ? 4000 : 2000); // 4s for stores (first 5 steps), 2s for others
            return () => clearTimeout(timer);
        }
    }, [currentStep, steps.length]);

    const CurrentIcon = steps[Math.min(currentStep, steps.length - 1)].icon;
    const isComplete = currentStep >= steps.length;

    if (isComplete) {
        return null;
    }

    return (
        <Animated.View
            entering={ZoomIn.duration(500)}
            className={clsx("flex-col items-center justify-center p-8 space-y-6", className)}
        >
            {/* Spinning Loader Ring */}
            <View className="relative mb-6">
                <View className="absolute inset-0 bg-primary opacity-20 rounded-full blur-xl" />
                <View className="bg-background p-4 rounded-full border border-border shadow-lg">
                    <ActivityIndicator size="large" color="hsl(25 95% 53%)" />
                </View>
            </View>

            {/* Steps Text */}
            <View className="flex-col items-center gap-2 max-w-sm h-16">
                <Animated.View
                    key={currentStep}
                    entering={FadeInDown.duration(300)}
                    className="flex-row items-center gap-2"
                >
                    <CurrentIcon size={20} color={steps[currentStep].color} />
                    <Text className="text-lg font-medium text-foreground text-center font-fredoka">
                        {steps[currentStep].text}
                    </Text>
                </Animated.View>
            </View>

            {/* Progress Dots */}
            <View className="flex-row gap-1 mt-6">
                {steps.map((_, index) => (
                    <View
                        key={index}
                        className={clsx(
                            "h-1.5 rounded-full transition-all duration-300",
                            index <= currentStep ? "w-4 bg-primary" : "w-1.5 bg-primary/20 bg-gray-300"
                        )}
                    />
                ))}
            </View>
        </Animated.View>
    );
};

export default SearchProgressLoader;
