"use client";

import { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { View, ActivityIndicator } from 'react-native';
import { ThemeProvider, useTheme } from '../hooks/useTheme';
import { useOnboarding } from '../hooks/useOnboarding';
import ErrorBoundary from '../components/ErrorBoundary';
import { initNetworkMonitoring, stopNetworkMonitoring } from '../utils/networkStatus';

function AppContent() {
  const { isDark, colors } = useTheme();
  const { hasCompletedOnboarding, isLoading } = useOnboarding();
  const router = useRouter();
  const segments = useSegments();

  // Initialize network monitoring on mount
  useEffect(() => {
    initNetworkMonitoring();
    return () => {
      stopNetworkMonitoring();
    };
  }, []);

  useEffect(() => {
    if (isLoading) return;

    const inOnboarding = segments[0] === 'onboarding';

    if (!hasCompletedOnboarding && !inOnboarding) {
      router.replace('/onboarding');
    }
  }, [hasCompletedOnboarding, isLoading, segments, router]);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="index" />
        <Stack.Screen name="dashboard" />
        <Stack.Screen name="category/[category]" />
        <Stack.Screen name="supplier/[id]" />
        <Stack.Screen name="auth/login" />
        <Stack.Screen name="auth/signup" />
        <Stack.Screen name="deals" />
        <Stack.Screen name="deal/[id]" />
        <Stack.Screen name="projects" />
        <Stack.Screen name="project/[id]" />
        <Stack.Screen name="tasks" />
        <Stack.Screen name="quotes" />
        <Stack.Screen name="quote/[id]" />
        <Stack.Screen name="inventory" />
        <Stack.Screen name="inventory/[id]" />
        <Stack.Screen name="notifications" />
        <Stack.Screen name="settings" />
        <Stack.Screen name="profile" />
        <Stack.Screen name="team" />
        <Stack.Screen name="documents" />
        <Stack.Screen name="templates" />
        <Stack.Screen name="activity" />
        <Stack.Screen name="search" />
      </Stack>
      <StatusBar style={isDark ? 'light' : 'dark'} />
    </>
  );
}

function AppWithErrorBoundary() {
  const handleReset = () => {
    // Could add additional reset logic here
    console.log('App reset triggered');
  };

  return (
    <ErrorBoundary onReset={handleReset}>
      <AppContent />
    </ErrorBoundary>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AppWithErrorBoundary />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
