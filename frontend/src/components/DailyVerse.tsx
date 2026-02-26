import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Shadows } from '../constants/colors';

interface DailyVerseProps {
  verse: {
    verse_arabic: string;
    verse_translation: string;
    surah_name: string;
    verse_number: number;
    spiritual_reflection: string;
    theme: string;
  } | null;
  isLoading?: boolean;
  language?: 'id' | 'en';
}

export const DailyVerse: React.FC<DailyVerseProps> = ({ verse, isLoading, language = 'id' }) => {
  if (isLoading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <ActivityIndicator size="large" color={Colors.gold} />
        <Text style={styles.loadingText}>
          {language === 'id' ? 'Memuat ayat harian...' : 'Loading daily verse...'}
        </Text>
      </View>
    );
  }

  if (!verse) return null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.themeContainer}>
          <Ionicons name="sparkles" size={16} color={Colors.gold} />
          <Text style={styles.theme}>{verse.theme}</Text>
        </View>
        <Text style={styles.reference}>
          {verse.surah_name} : {verse.verse_number}
        </Text>
      </View>

      <Text style={styles.arabicText}>{verse.verse_arabic}</Text>
      
      <View style={styles.divider} />
      
      <Text style={styles.translation}>{verse.verse_translation}</Text>
      
      <View style={styles.reflectionContainer}>
        <Ionicons name="bulb-outline" size={18} color={Colors.gold} />
        <Text style={styles.reflectionLabel}>
          {language === 'id' ? 'Refleksi Spiritual' : 'Spiritual Reflection'}
        </Text>
      </View>
      <Text style={styles.reflection}>{verse.spiritual_reflection}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.deepBlue,
    borderRadius: 20,
    padding: 20,
    marginVertical: 16,
    ...Shadows.medium,
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 200,
  },
  loadingText: {
    color: Colors.pureWhite,
    marginTop: 12,
    fontSize: 14,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  themeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(212, 175, 55, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  theme: {
    color: Colors.gold,
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 6,
  },
  reference: {
    color: Colors.pureWhite,
    fontSize: 12,
    opacity: 0.8,
  },
  arabicText: {
    color: Colors.pureWhite,
    fontSize: 24,
    textAlign: 'right',
    lineHeight: 42,
    fontFamily: 'System',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    marginVertical: 16,
  },
  translation: {
    color: Colors.pureWhite,
    fontSize: 15,
    lineHeight: 24,
    fontStyle: 'italic',
  },
  reflectionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 8,
  },
  reflectionLabel: {
    color: Colors.gold,
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 8,
  },
  reflection: {
    color: Colors.pureWhite,
    fontSize: 14,
    lineHeight: 22,
    opacity: 0.9,
  },
});
