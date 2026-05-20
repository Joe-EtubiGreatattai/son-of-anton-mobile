import React, { useState } from 'react';
import { ActivityIndicator, Alert, Image, Keyboard, KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ArrowLeft, Mail } from 'lucide-react-native';
import { authApi } from '../../services/api';

export default function ForgotPasswordScreen() {
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = async () => {
        if (!email.trim()) {
            Alert.alert('Email required', 'Enter the email address for your account.');
            return;
        }

        setIsLoading(true);
        try {
            await authApi.forgotPassword(email.trim());
            setSubmitted(true);
        } catch (error: any) {
            Alert.alert('Request Failed', error.response?.data?.error || error.message || 'Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-background">
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} className="flex-1">
                <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="px-6 pt-10" keyboardShouldPersistTaps="handled">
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
                                <Text className="text-3xl font-bold mt-6 font-fredoka text-foreground">Reset Password</Text>
                                <Text className="text-muted-foreground mt-2 font-fredoka text-center">
                                    Enter your email and Son of Anton will send a reset link if the account exists.
                                </Text>
                            </View>

                            {submitted ? (
                                <View className="bg-green-50 border border-green-200 rounded-2xl p-5">
                                    <Text className="text-green-800 font-bold text-lg font-fredoka mb-2">Check your inbox</Text>
                                    <Text className="text-green-700 font-fredoka leading-6">
                                        If that email is registered, a password reset link has been sent. Check your inbox and spam folder.
                                    </Text>
                                    <TouchableOpacity
                                        onPress={() => router.replace('/auth/login')}
                                        className="bg-primary rounded-2xl h-14 items-center justify-center mt-6"
                                    >
                                        <Text className="text-white font-bold font-fredoka">Back to Sign In</Text>
                                    </TouchableOpacity>
                                </View>
                            ) : (
                                <>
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

                                    <TouchableOpacity
                                        onPress={handleSubmit}
                                        disabled={isLoading}
                                        className="bg-primary rounded-2xl h-16 items-center justify-center mt-8 shadow-md shadow-primary/20 active:opacity-90"
                                    >
                                        {isLoading ? (
                                            <ActivityIndicator color="white" />
                                        ) : (
                                            <Text className="text-white font-bold text-lg font-fredoka">Send Reset Link</Text>
                                        )}
                                    </TouchableOpacity>
                                </>
                            )}
                        </View>
                    </TouchableWithoutFeedback>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}
