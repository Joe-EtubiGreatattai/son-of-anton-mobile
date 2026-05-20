import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Image, Alert, Keyboard, Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Send, Image as ImageIcon, X } from 'lucide-react-native';
import { clsx } from 'clsx';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface ChatInputProps {
    onSend: (text: string, image?: ImagePicker.ImagePickerAsset) => void;
    disabled?: boolean;
}

export const ChatInput = ({ onSend, disabled }: ChatInputProps) => {
    const insets = useSafeAreaInsets();
    const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
    const [text, setText] = useState('');
    const [selectedImage, setSelectedImage] = useState<ImagePicker.ImagePickerAsset | null>(null);

    React.useEffect(() => {
        const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
        const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
        const showSub = Keyboard.addListener(showEvent, () => setIsKeyboardVisible(true));
        const hideSub = Keyboard.addListener(hideEvent, () => setIsKeyboardVisible(false));

        return () => {
            showSub.remove();
            hideSub.remove();
        };
    }, []);

    const pickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            quality: 0.8,
        });

        if (!result.canceled) {
            const asset = result.assets[0];
            const type = asset.mimeType || '';
            const allowed = ['image/png', 'image/jpeg', 'image/webp', 'image/heic', 'image/heif'];

            if (type && !allowed.includes(type)) {
                Alert.alert("Unsupported Format", "Please select PNG, JPEG, WEBP or HEIC.");
                return;
            }

            setSelectedImage(asset);
        }
    };

    const handleSend = () => {
        if ((text.trim() || selectedImage) && !disabled) {
            onSend(text, selectedImage || undefined);
            setText('');
            setSelectedImage(null);
        }
    };

    return (
        <View
            className="flex-col w-full p-2 bg-background border-t border-border"
            style={{ paddingBottom: isKeyboardVisible ? 8 : Math.max(insets.bottom, 8) }}
        >
            {selectedImage && (
                <View className="relative mb-2 self-start ml-2">
                    <Image
                        source={{ uri: selectedImage.uri }}
                        className="w-20 h-20 rounded-lg bg-muted"
                        resizeMode="cover"
                    />
                    <TouchableOpacity
                        onPress={() => setSelectedImage(null)}
                        className="absolute -top-2 -right-2 bg-destructive rounded-full p-1"
                    >
                        <X size={12} color="white" />
                    </TouchableOpacity>
                </View>
            )}

            <View className="flex-row items-center space-x-2">
                <TouchableOpacity
                    onPress={pickImage}
                    disabled={disabled}
                    className="p-3 bg-secondary rounded-full"
                >
                    <ImageIcon size={24} color={disabled ? "#9CA3AF" : "hsl(240 10% 10%)"} />
                </TouchableOpacity>

                <View className="flex-1 bg-secondary rounded-2xl px-4 py-2">
                    <TextInput
                        value={text}
                        onChangeText={setText}
                        placeholder="Ask anything..."
                        placeholderTextColor="hsl(240 4% 46%)"
                        multiline
                        className="text-base text-foreground font-fredoka max-h-24"
                        editable={!disabled}
                    />
                </View>

                <TouchableOpacity
                    onPress={handleSend}
                    disabled={(!text.trim() && !selectedImage) || disabled}
                    className={clsx(
                        "p-3 rounded-full",
                        (!text.trim() && !selectedImage) || disabled ? "bg-muted" : "bg-primary"
                    )}
                >
                    <Send size={24} color={(!text.trim() && !selectedImage) || disabled ? "#9CA3AF" : "white"} />
                </TouchableOpacity>
            </View>
        </View>
    );
};
