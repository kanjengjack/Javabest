import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { Colors } from '../src/constants/colors';
import { useAppStore } from '../src/stores/appStore';

export default function RootLayout() {
  const { hydrate } = useAppStore();

  useEffect(() => {
    hydrate();
  }, []);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="history" />
      <Stack.Screen name="calendar" />
      <Stack.Screen name="quran-detail" />
    </Stack>
  );
}
