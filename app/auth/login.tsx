import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator, Alert, TouchableWithoutFeedback, Keyboard, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Link, useRouter, router } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { Mail, Lock, Eye, EyeOff, ArrowLeft } from 'lucide-react-native';

export default function LoginScreen() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const { login } = useAuth();

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        setIsLoading(true);
        try {
            await login(email, password);
            router.replace('/(tabs)');
        } catch (error: any) {
            Alert.alert('Login Failed', error.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-background">
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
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
                                <Text className="text-3xl font-bold mt-6 font-fredoka text-foreground">Welcome Back</Text>
                                <Text className="text-muted-foreground mt-2 font-fredoka text-center">
                                    Sign in to continue your personalized shopping experience
                                </Text>
                            </View>

                            <View className="space-y-4">
                                <View>
                                    <Text className="text-foreground font-bold mb-2 ml-1 font-fredoka">Email</Text>
                                    <View className="flex-row items-center bg-secondary rounded-2xl border border-border px-4 py-1 h-16">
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
                                    <View className="flex-row items-center bg-secondary rounded-2xl border border-border px-4 py-1 h-16">
                                        <Lock size={20} color="hsl(240 4% 46%)" />
                                        <TextInput
                                            placeholder="Enter your password"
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
                                onPress={handleLogin}
                                disabled={isLoading}
                                className="bg-primary rounded-2xl h-16 items-center justify-center mt-10 shadow-md shadow-primary/20 active:opacity-90"
                            >
                                {isLoading ? (
                                    <ActivityIndicator color="white" />
                                ) : (
                                    <Text className="text-white font-bold text-lg font-fredoka">Sign In</Text>
                                )}
                            </TouchableOpacity>

                            <TouchableOpacity onPress={() => router.push('/auth/forgot-password')} className="items-center mt-5">
                                <Text className="text-primary font-bold font-fredoka">Forgot password?</Text>
                            </TouchableOpacity>

                            <View className="flex-row justify-center mt-8">
                                <Text className="text-muted-foreground font-fredoka">Don't have an account? </Text>
                                <Link href="/auth/register" asChild>
                                    <TouchableOpacity>
                                        <Text className="text-primary font-bold font-fredoka">Register</Text>
                                    </TouchableOpacity>
                                </Link>
                            </View>
                        </View>
                    </TouchableWithoutFeedback>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}
