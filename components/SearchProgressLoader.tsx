import React, { useState, useEffect } from "react";
import { View, Text, ActivityIndicator } from "react-native";
import { Search, Package, Globe, FileText, Sparkles, Trophy, Send, ShoppingBag, Tag } from "lucide-react-native";
import Animated, { FadeInDown, ZoomIn } from "react-native-reanimated";
import { clsx } from 'clsx';

interface SearchProgressLoaderProps {
    className?: string;
    isSearch?: boolean;
    status?: string;
    resultsFound?: number;
}

const SearchProgressLoader = ({ className, isSearch = false, status, resultsFound }: SearchProgressLoaderProps) => {
    const [currentStep, setCurrentStep] = useState(0);

    const allSteps = [
        { text: "Son of Anton is thinking...", icon: Sparkles, color: "#6366F1", searchOnly: false },
        { text: "Analyzing your request...", icon: FileText, color: "#3B82F6", searchOnly: false },
        { text: "Scanning Amazon for best matches...", icon: Search, color: "#3B82F6", searchOnly: true },
        { text: "Checking Jumia inventory...", icon: Package, color: "#F97316", searchOnly: true },
        { text: "Checking Konga inventory...", icon: ShoppingBag, color: "#EC4899", searchOnly: true },
        { text: "Checking Jiji inventory...", icon: Tag, color: "#16A34A", searchOnly: true },
        { text: "Browsing Google Shopping results...", icon: Globe, color: "#22C55E", searchOnly: true },
        { text: "Compiling all findings...", icon: FileText, color: "#A855F7", searchOnly: false },
        { text: "Cleaning and standardizing data...", icon: Sparkles, color: "#EAB308", searchOnly: false },
        { text: "Sorting results...", icon: Trophy, color: "#EF4444", searchOnly: false },
        { text: "Preparing response...", icon: Send, color: "#6366F1", searchOnly: false },
    ];

    // Filter steps based on whether it's a search or not
    const steps = isSearch ? allSteps : allSteps.filter(step => !step.searchOnly);

    useEffect(() => {
        if (currentStep < steps.length) {
            // Faster transitions for general thinking, more deliberate for search
            const delay = isSearch ?
                (currentStep < 2 ? 1500 : (currentStep < 7 ? 2500 : 1500)) :
                1500;

            const timer = setTimeout(() => {
                setCurrentStep((prev) => {
                    if (prev === steps.length - 1) {
                        return 0; // Loop back to the first step
                    }
                    return prev + 1;
                });
            }, delay);
            return () => clearTimeout(timer);
        }
    }, [currentStep, steps.length, isSearch]);

    const currentStepData = steps[Math.min(currentStep, steps.length - 1)];
    if (!currentStepData) return null;

    const CurrentIcon = currentStepData.icon;
    const visibleText = status || currentStepData.text;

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
                    key={`${isSearch}-${currentStep}`}
                    entering={FadeInDown.duration(300)}
                    className="flex-row items-center gap-2"
                >
                    <CurrentIcon size={20} color={currentStepData.color} />
                    <Text className="text-lg font-medium text-foreground text-center font-fredoka">
                        {visibleText}
                    </Text>
                </Animated.View>
                {typeof resultsFound === 'number' && resultsFound > 0 && (
                    <Text className="text-sm text-muted-foreground font-fredoka">
                        {resultsFound} result{resultsFound === 1 ? '' : 's'} found so far
                    </Text>
                )}
            </View>

            {/* Progress Dots */}
            <View className="flex-row gap-1 mt-6">
                {steps.map((_, index) => (
                    <View
                        key={index}
                        className={clsx(
                            "h-1.5 rounded-full transition-all duration-300",
                            index <= currentStep ? "w-4 bg-primary" : "w-1.5 bg-primary/20"
                        )}
                    />
                ))}
            </View>
        </Animated.View>
    );
};

export default SearchProgressLoader;
