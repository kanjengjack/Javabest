import React, { useEffect } from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Platform } from 'react-native';
import { Colors } from '../src/constants/colors';
import { useAppStore } from '../src/stores/appStore';

export default function TabLayout() {
  const { hydrate, language } = useAppStore();

  useEffect(() => {
    hydrate();
  }, []);

  const labels = {
    home: language === 'id' ? 'Beranda' : 'Home',
    quran: "Al-Qur'an",
    tracker: language === 'id' ? 'Ibadah' : 'Tracker',
    quiz: 'Quiz',
    more: language === 'id' ? 'Lainnya' : 'More',
  };

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.deepBlue,
        tabBarInactiveTintColor: Colors.textLight,
        tabBarStyle: {
          backgroundColor: Colors.pureWhite,
          borderTopWidth: 0,
          elevation: 20,
          shadowColor: Colors.deepBlue,
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.1,
          shadowRadius: 12,
          height: Platform.OS === 'ios' ? 88 : 70,
          paddingBottom: Platform.OS === 'ios' ? 28 : 10,
          paddingTop: 10,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: labels.home,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="quran"
        options={{
          title: labels.quran,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="book" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="tracker"
        options={{
          title: labels.tracker,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="checkmark-circle" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="quiz"
        options={{
          title: labels.quiz,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="help-circle" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="more"
        options={{
          title: labels.more,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="grid" size={size} color={color} />
          ),
        }}
      />
      {/* Hidden routes */}
      <Tabs.Screen
        name="history"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="calendar"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="quran-detail/[surahNumber]"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="quran-detail/_layout"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="+html"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}
