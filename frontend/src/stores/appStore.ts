import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface AppState {
  // Language
  language: 'id' | 'en';
  setLanguage: (lang: 'id' | 'en') => void;
  
  // Location
  location: { lat: number; lng: number } | null;
  setLocation: (loc: { lat: number; lng: number } | null) => void;
  
  // Prayer Times
  prayerTimes: any | null;
  setPrayerTimes: (times: any) => void;
  
  // Daily Verse
  dailyVerse: any | null;
  setDailyVerse: (verse: any) => void;
  
  // Quiz Score
  totalQuizScore: number;
  addQuizScore: (score: number) => void;
  
  // Loading states
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  
  // Hydrate from storage
  hydrate: () => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  // Language
  language: 'id',
  setLanguage: async (lang) => {
    set({ language: lang });
    await AsyncStorage.setItem('language', lang);
  },
  
  // Location
  location: null,
  setLocation: async (loc) => {
    set({ location: loc });
    if (loc) {
      await AsyncStorage.setItem('location', JSON.stringify(loc));
    }
  },
  
  // Prayer Times
  prayerTimes: null,
  setPrayerTimes: (times) => set({ prayerTimes: times }),
  
  // Daily Verse
  dailyVerse: null,
  setDailyVerse: (verse) => set({ dailyVerse: verse }),
  
  // Quiz Score
  totalQuizScore: 0,
  addQuizScore: async (score) => {
    const newTotal = get().totalQuizScore + score;
    set({ totalQuizScore: newTotal });
    await AsyncStorage.setItem('totalQuizScore', newTotal.toString());
  },
  
  // Loading
  isLoading: false,
  setIsLoading: (loading) => set({ isLoading: loading }),
  
  // Hydrate
  hydrate: async () => {
    try {
      const [lang, loc, score] = await Promise.all([
        AsyncStorage.getItem('language'),
        AsyncStorage.getItem('location'),
        AsyncStorage.getItem('totalQuizScore'),
      ]);
      
      set({
        language: (lang as 'id' | 'en') || 'id',
        location: loc ? JSON.parse(loc) : null,
        totalQuizScore: score ? parseInt(score) : 0,
      });
    } catch (error) {
      console.error('Error hydrating store:', error);
    }
  },
}));
