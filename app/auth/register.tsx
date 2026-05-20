import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator, Alert, TouchableWithoutFeedback, Keyboard, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, router } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { Mail, Lock, Eye, EyeOff, User, ArrowLeft } from 'lucide-react-native';

export default function RegisterScreen() {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const { register } = useAuth();

    const handleRegister = async () => {
        if (!username || !email || !password) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        setIsLoading(true);
        try {
            await register(username, email, password);
            router.replace('/(tabs)');
        } catch (error: any) {
            Alert.alert('Registration Failed', error.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-background">
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                className="flex-1"
                keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
            >
                <ScrollView
                    contentContainerStyle={{ flexGrow: 1 }}
                    className="px-6 pt-10"
                    keyboardShouldPersistTaps="handled"
                >
                    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                        <View className="flex-1 pb-20">
                            <TouchableOpacity
                                onPress={() => router.back()}
                                className="h-10 w-10 rounded-full bg-secondary items-center justify-center mb-8"
                            >
                                <ArrowLeft size={20} color="hsl(240 10% 10%)" />
                            </TouchableOpacity>

                            <View className="items-center mb-10">
                                <Image source={require('../../assets/images/logo-mark.png')} className="h-20 w-20 rounded-2xl shadow-lg" resizeMode="contain" />
                                <Text className="text-3xl font-bold mt-6 font-fredoka text-foreground">Create Account</Text>
                                <Text className="text-muted-foreground mt-2 font-fredoka text-center">
                                    Join Son of Anton and find the best deals across the web
                                </Text>
                            </View>

                            <View className="space-y-4">
                                <View>
                                    <Text className="text-foreground font-bold mb-2 ml-1 font-fredoka">Username</Text>
                                    <View className="flex-row items-center bg-secondary rounded-2xl border border-border px-4 py-1 h-14">
                                        <User size={20} color="hsl(240 4% 46%)" />
                                        <TextInput
                                            placeholder="Choose a username"
                                            value={username}
                                            onChangeText={setUsername}
                                            className="flex-1 ml-3 text-foreground font-fredoka text-base"
                                            placeholderTextColor="hsl(240 5% 64%)"
                                        />
                                    </View>
                                </View>

                                <View>
                                    <Text className="text-foreground font-bold mb-2 ml-1 mt-4 font-fredoka">Email</Text>
                                    <View className="flex-row items-center bg-secondary rounded-2xl border border-border px-4 py-1 h-14">
                                        <Mail size={20} color="hsl(240 4% 46%)" />
                                        <TextInput
                                            placeholder="Enter your email"
                                            value={email}
                                            onChangeText={setEmail}
                                            autoCapitalize="none"
                                            keyboardType="email-address"
                                            className="flex-1 ml-3 text-foreground font-fredoka text-base"
                                            placeholderTextColor="hsl(240 5% 64%)"
                                        />
                                    </View>
                                </View>

                                <View>
                                    <Text className="text-foreground font-bold mb-2 ml-1 mt-4 font-fredoka">Password</Text>
                                    <View className="flex-row items-center bg-secondary rounded-2xl border border-border px-4 py-1 h-14">
                                        <Lock size={20} color="hsl(240 4% 46%)" />
                                        <TextInput
                                            placeholder="Create a password"
                                            value={password}
                                            onChangeText={setPassword}
                                            secureTextEntry={!showPassword}
                                            className="flex-1 ml-3 text-foreground font-fredoka text-base"
                                            placeholderTextColor="hsl(240 5% 64%)"
                                        />
                                        <TouchableOpacity onPress={() => setShowPassword(!showPassword)} className="p-2">
                                            {showPassword ? <EyeOff size={20} color="hsl(240 4% 46%)" /> : <Eye size={20} color="hsl(240 4% 46%)" />}
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            </View>

                            <TouchableOpacity
                                onPress={handleRegister}
                                disabled={isLoading}
                                className="bg-primary rounded-2xl h-16 items-center justify-center mt-10 shadow-md shadow-primary/20 active:opacity-90"
                            >
                                {isLoading ? (
                                    <ActivityIndicator color="white" />
                                ) : (
                                    <Text className="text-white font-bold text-lg font-fredoka">Register</Text>
                                )}
                            </TouchableOpacity>

                            <View className="flex-row justify-center mt-8">
                                <Text className="text-muted-foreground font-fredoka">Already have an account? </Text>
                                <TouchableOpacity onPress={() => router.back()}>
                                    <Text className="text-primary font-bold font-fredoka">Login</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </TouchableWithoutFeedback>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}
