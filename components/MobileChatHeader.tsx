import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import { LogIn, ArrowLeft } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../contexts/AuthContext';
import { router } from 'expo-router';
import { HeaderActionMenu } from './HeaderActionMenu';

interface MobileChatHeaderProps {
    onReset?: () => void;
    sessionId?: string;
    showBackButton?: boolean;
}

export const MobileChatHeader = ({ onReset, sessionId, showBackButton = false }: MobileChatHeaderProps) => {
    const insets = useSafeAreaInsets();
    const { user, logout, isLoading } = useAuth();
    const [isMenuVisible, setIsMenuVisible] = React.useState(false);

    const handleLoginPress = () => {
        router.push('/auth/login');
    };

    const renderRightActions = () => {
        if (isLoading) {
            return (
                <View className="h-10 w-24 items-center justify-center opacity-0" />
            );
        }

        if (user) {
            return (
                <TouchableOpacity
                    onPress={() => setIsMenuVisible(true)}
                    className="flex-row items-center bg-secondary px-2 py-1.5 rounded-full border border-border"
                    activeOpacity={0.7}
                >
                    <View className="h-7 w-7 rounded-full bg-primary items-center justify-center">
                        <Text className="text-white text-xs font-bold">{user.username.charAt(0).toUpperCase()}</Text>
                    </View>
                    <View className="ml-2 mr-1">
                        <Text className="text-[10px] font-bold text-foreground font-fredoka leading-none">
                            {user.username}
                        </Text>
                        <Text className="text-[8px] text-muted-foreground font-fredoka leading-none mt-0.5">
                            Shopping Assistant
                        </Text>
                    </View>
                </TouchableOpacity>
            );
        }

        return (
            <TouchableOpacity
                onPress={handleLoginPress}
                className="flex-row items-center bg-primary px-4 py-2 rounded-full shadow-sm active:opacity-80"
                activeOpacity={0.7}
            >
                <LogIn size={16} color="white" />
                <Text className="text-white font-bold ml-2 text-sm font-fredoka">Login</Text>
            </TouchableOpacity>
        );
    };

    return (
        <>
            <View
                className="bg-background border-b border-border px-4 pb-3 flex-row items-center justify-between"
                style={{ paddingTop: Math.max(insets.top, 10) }}
            >
                <View className="flex-row items-center gap-2">
                    {showBackButton && (
                        <TouchableOpacity
                            onPress={() => router.back()}
                            className="h-9 w-9 rounded-full bg-secondary items-center justify-center mr-1"
                        >
                            <ArrowLeft size={20} color="hsl(240 10% 10%)" />
                        </TouchableOpacity>
                    )}

                    <View className="flex-row items-center gap-3">
                        <Image
                            source={require('../assets/images/logo-mark.png')}
                            className="h-10 w-10 rounded-xl shadow-sm"
                            resizeMode="contain"
                        />

                        {/* Title and Subtitle */}
                        <View className="flex-col">
                            <Text className="text-lg font-bold text-foreground leading-tight font-fredoka">
                                Son of Anton
                            </Text>
                            <Text className="text-xs text-muted-foreground font-medium opacity-80 font-fredoka">
                                AI Shopping Assistant
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Actions */}
                <View className="flex-row items-center gap-1">
                    {renderRightActions()}
                </View>
            </View>

            <HeaderActionMenu
                visible={isMenuVisible}
                onClose={() => setIsMenuVisible(false)}
                user={user}
                onLogout={logout}
                onReset={onReset || (() => { })}
                onNavigate={(route) => router.push(route as any)}
                sessionId={sessionId}
            />
        </>
    );
};
