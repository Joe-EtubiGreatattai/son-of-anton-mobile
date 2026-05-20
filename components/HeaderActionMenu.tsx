import React from 'react';
import { View, Text, TouchableOpacity, Modal, TouchableWithoutFeedback, Share } from 'react-native';
import { History, Search, RotateCcw, LogOut, User, ChevronRight, Share2, LayoutDashboard, Sparkles } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface HeaderActionMenuProps {
    visible: boolean;
    onClose: () => void;
    user: any;
    onLogout: () => void;
    onReset: () => void;
    onNavigate: (route: string) => void;
    sessionId?: string;
}

export const HeaderActionMenu = ({ visible, onClose, user, onLogout, onReset, onNavigate, sessionId }: HeaderActionMenuProps) => {
    const insets = useSafeAreaInsets();

    const handleShare = async () => {
        try {
            await Share.share({
                message: `Check out my chat session with Son of Anton! https://anton-scrapper.duckdns.org/chat/${sessionId}`,
            });
        } catch (error) {
            console.error('Error sharing:', error);
        }
    };

    if (!user) return null;

    const menuItems = [
        ...(user.role === 'vendor' ? [{
            icon: <LayoutDashboard size={20} color="#f97316" />,
            label: 'Vendor Dashboard',
            subLabel: 'Manage your products',
            onPress: () => {
                onNavigate('/vendor-dashboard');
                onClose();
            },
            bgColor: 'bg-orange-50'
        }] : []),
        {
            icon: <History size={20} color="#2563eb" />,
            label: 'Conversation History',
            subLabel: 'View your past chats',
            onPress: () => {
                onNavigate('/history');
                onClose();
            },
            bgColor: 'bg-blue-50'
        },
        {
            icon: <Search size={20} color="#16a34a" />,
            label: 'Search Parties',
            subLabel: 'Manage ongoing searches',
            onPress: () => {
                onNavigate('/search-parties');
                onClose();
            },
            bgColor: 'bg-green-50'
        },
        {
            icon: <Sparkles size={20} color="#9333ea" />,
            label: 'Premium Features',
            subLabel: 'Coming soon!',
            onPress: () => { },
            bgColor: 'bg-purple-50',
            disabled: true
        }
    ];

    return (
        <Modal
            visible={visible}
            transparent={true}
            animationType="fade"
            onRequestClose={onClose}
        >
            <TouchableWithoutFeedback onPress={onClose}>
                <View className="flex-1 bg-black/40 justify-end">
                    <TouchableWithoutFeedback>
                        <View
                            className="bg-background rounded-t-3xl px-6 pt-6 pb-10 shadow-xl"
                            style={{ paddingBottom: Math.max(insets.bottom, 40) }}
                        >
                            {/* Header / User Info */}
                            <View className="flex-row items-center mb-6">
                                <View className="h-12 w-12 rounded-full bg-primary items-center justify-center mr-4">
                                    <Text className="text-white text-lg font-bold">
                                        {user.username.charAt(0).toUpperCase()}
                                    </Text>
                                </View>
                                <View className="flex-1">
                                    <Text className="text-lg font-bold text-foreground font-fredoka">
                                        {user.username}
                                    </Text>
                                    <Text className="text-sm text-muted-foreground font-fredoka">
                                        {user.email}
                                    </Text>
                                </View>
                            </View>

                            <View className="h-[1px] bg-border mb-6" />

                            {/* Menu Items */}
                            {menuItems.map((item, index) => (
                                <TouchableOpacity
                                    key={index}
                                    onPress={item.onPress}
                                    disabled={item.disabled}
                                    className={`flex-row items-center py-4 active:bg-accent/5 rounded-xl px-2 ${item.disabled ? 'opacity-50' : ''}`}
                                >
                                    <View className={`h-10 w-10 rounded-xl ${item.bgColor} items-center justify-center mr-4`}>
                                        {item.icon}
                                    </View>
                                    <View className="flex-1">
                                        <Text className="text-base font-bold text-foreground font-fredoka">
                                            {item.label}
                                        </Text>
                                        <Text className="text-xs text-muted-foreground font-fredoka">
                                            {item.subLabel}
                                        </Text>
                                    </View>
                                    {!item.disabled && <ChevronRight size={20} color="hsl(240 4% 46%)" />}
                                </TouchableOpacity>
                            ))}

                            <View className="h-[1px] bg-border my-4" />

                            {/* Share & Reset Actions */}
                            <View className="flex-row gap-4 mb-4">
                                {sessionId && (
                                    <TouchableOpacity
                                        onPress={handleShare}
                                        className="flex-1 flex-row items-center justify-center bg-secondary py-3 rounded-xl border border-border"
                                    >
                                        <Share2 size={18} color="hsl(240 4% 46%)" />
                                        <Text className="ml-2 font-bold text-foreground font-fredoka">Share Chat</Text>
                                    </TouchableOpacity>
                                )}
                                <TouchableOpacity
                                    onPress={() => {
                                        onReset();
                                        onClose();
                                    }}
                                    className="flex-1 flex-row items-center justify-center bg-secondary py-3 rounded-xl border border-border"
                                >
                                    <RotateCcw size={18} color="#ea580c" />
                                    <Text className="ml-2 font-bold text-orange-600 font-fredoka">Reset Chat</Text>
                                </TouchableOpacity>
                            </View>

                            {/* Logout */}
                            <TouchableOpacity
                                onPress={() => {
                                    onLogout();
                                    onClose();
                                }}
                                className="flex-row items-center py-4 px-2 rounded-xl active:bg-destructive/5"
                            >
                                <View className="h-10 w-10 rounded-xl bg-destructive/10 items-center justify-center mr-4">
                                    <LogOut size={20} color="#dc2626" />
                                </View>
                                <View className="flex-1">
                                    <Text className="text-base font-bold text-destructive font-fredoka">
                                        Logout
                                    </Text>
                                    <Text className="text-xs text-destructive/70 font-fredoka">
                                        Sign out of your account
                                    </Text>
                                </View>
                            </TouchableOpacity>
                        </View>
                    </TouchableWithoutFeedback>
                </View>
            </TouchableWithoutFeedback>
        </Modal>
    );
};
