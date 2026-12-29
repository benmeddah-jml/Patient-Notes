import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { I18nManager, Platform, View, Text, Image } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { AppProvider } from '@/src/context/AppContext';
import { Cairo_400Regular, Cairo_600SemiBold, Cairo_700Bold } from '@expo-google-fonts/cairo';

SplashScreen.preventAutoHideAsync();

function usePwaSetup() {
  useEffect(() => {
    if (Platform.OS !== 'web') return;

    if (!document.querySelector('link[rel="manifest"]')) {
      const manifest = document.createElement('link');
      manifest.rel = 'manifest';
      manifest.href = '/manifest.json';
      document.head.appendChild(manifest);
    }

    if (!document.querySelector('meta[name="theme-color"]')) {
      const meta = document.createElement('meta');
      meta.name = 'theme-color';
      meta.content = '#0A1628';
      document.head.appendChild(meta);
    }

    if (!document.querySelector('link[rel="apple-touch-icon"]')) {
      const touchIcon = document.createElement('link');
      touchIcon.rel = 'apple-touch-icon';
      touchIcon.href = '/icon-192.png';
      document.head.appendChild(touchIcon);
    }

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch((err) => {
        console.warn('Service worker registration failed:', err);
      });
    }
  }, []);
}

export default function RootLayout() {
  useFrameworkReady();
  usePwaSetup();

  const [fontsLoaded, fontError] = useFonts({
    'Cairo-Regular': Cairo_400Regular,
    'Cairo-SemiBold': Cairo_600SemiBold,
    'Cairo-Bold': Cairo_700Bold,
  });

  const [intro, setIntro] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setIntro(false), 1800);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (I18nManager.isRTL === false) {
      I18nManager.forceRTL(true);
    }
  }, []);

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  if (intro) {
    return (
      <View style={{ flex: 1, backgroundColor: '#06246B', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
        <Image source={require('../assets/images/icon.png')} style={{ width: 160, height: 160 }} />
        <Text style={{ color: '#FFFFFF', fontSize: 28, fontFamily: 'Cairo-Bold' }}>Patient Notes</Text>
        <Text style={{ color: '#B9CCF5', fontSize: 13, fontFamily: 'Cairo-Regular' }}>Developed by Djamel Benmeddah</Text>
      </View>
    );
  }

  return (
    <AppProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="+not-found" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="intervention/[id]" />
          <Stack.Screen name="edit/[id]" />
        </Stack>
        <StatusBar style="auto" />
      </GestureHandlerRootView>
    </AppProvider>
  );
}
