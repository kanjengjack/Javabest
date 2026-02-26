import { Stack } from 'expo-router';

export default function QuranDetailLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="[surahNumber]" />
    </Stack>
  );
}
