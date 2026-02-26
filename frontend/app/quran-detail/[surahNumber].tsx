import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, router } from 'expo-router';
import { Audio } from 'expo-av';
import { Colors, Shadows } from '../../src/constants/colors';
import { useAppStore } from '../../src/stores/appStore';
import { getSurahDetail, getVerseAudio } from '../../src/services/api';

interface Verse {
  id: number;
  verse_key: string;
  text_uthmani: string;
  translations: Array<{ text: string }>;
}

export default function SurahDetailScreen() {
  const { surahNumber } = useLocalSearchParams<{ surahNumber: string }>();
  const { language } = useAppStore();
  const [surah, setSurah] = useState<any>(null);
  const [verses, setVerses] = useState<Verse[]>([]);
  const [loading, setLoading] = useState(true);
  const [playingVerse, setPlayingVerse] = useState<string | null>(null);
  const [sound, setSound] = useState<Audio.Sound | null>(null);

  useEffect(() => {
    fetchSurahDetail();
    return () => {
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, [surahNumber]);

  const fetchSurahDetail = async () => {
    try {
      const data = await getSurahDetail(parseInt(surahNumber || '1'));
      setSurah(data.surah);
      setVerses(data.verses);
    } catch (error) {
      console.error('Error fetching surah:', error);
    } finally {
      setLoading(false);
    }
  };

  const playAudio = async (verseKey: string) => {
    try {
      // Stop current audio if playing
      if (sound) {
        await sound.unloadAsync();
        setSound(null);
      }

      if (playingVerse === verseKey) {
        setPlayingVerse(null);
        return;
      }

      setPlayingVerse(verseKey);
      
      const audioData = await getVerseAudio(verseKey);
      
      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: audioData.audio_url },
        { shouldPlay: true }
      );
      
      setSound(newSound);
      
      newSound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) {
          setPlayingVerse(null);
        }
      });
    } catch (error) {
      console.error('Error playing audio:', error);
      setPlayingVerse(null);
    }
  };

  const cleanTranslation = (text: string) => {
    // Remove footnote tags
    return text.replace(/<sup[^>]*>.*?<\/sup>/g, '').replace(/<[^>]+>/g, '');
  };

  const renderVerse = ({ item, index }: { item: Verse; index: number }) => (
    <View style={styles.verseCard}>
      <View style={styles.verseHeader}>
        <View style={styles.verseNumber}>
          <Text style={styles.verseNumberText}>{index + 1}</Text>
        </View>
        <TouchableOpacity
          style={styles.audioButton}
          onPress={() => playAudio(item.verse_key)}
        >
          <Ionicons
            name={playingVerse === item.verse_key ? 'pause' : 'play'}
            size={20}
            color={playingVerse === item.verse_key ? Colors.gold : Colors.deepBlue}
          />
        </TouchableOpacity>
      </View>
      
      <Text style={styles.arabicText}>{item.text_uthmani}</Text>
      
      <View style={styles.translationContainer}>
        <Text style={styles.translation}>
          {item.translations?.[0]?.text 
            ? cleanTranslation(item.translations[0].text)
            : ''}
        </Text>
      </View>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.deepBlue} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.deepBlue} />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.surahName}>{surah?.name_simple}</Text>
          <Text style={styles.surahMeta}>
            {surah?.verses_count} {language === 'id' ? 'Ayat' : 'Verses'}
          </Text>
        </View>
        <Text style={styles.arabicName}>{surah?.name_arabic}</Text>
      </View>

      {/* Surah Info Card */}
      <View style={styles.infoCard}>
        <View style={styles.infoRow}>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>
              {language === 'id' ? 'Tempat Turun' : 'Revelation'}
            </Text>
            <Text style={styles.infoValue}>
              {surah?.revelation_place === 'makkah'
                ? (language === 'id' ? 'Makkiyah' : 'Meccan')
                : (language === 'id' ? 'Madaniyah' : 'Medinan')}
            </Text>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>
              {language === 'id' ? 'Arti' : 'Meaning'}
            </Text>
            <Text style={styles.infoValue}>
              {surah?.translated_name?.name}
            </Text>
          </View>
        </View>
      </View>

      {/* Bismillah */}
      {surah?.id !== 1 && surah?.id !== 9 && (
        <View style={styles.bismillahContainer}>
          <Text style={styles.bismillah}>بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</Text>
        </View>
      )}

      {/* Verses */}
      <FlatList
        data={verses}
        renderItem={renderVerse}
        keyExtractor={(item) => item.verse_key}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.softGrey,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: Colors.pureWhite,
    ...Shadows.small,
  },
  backButton: {
    padding: 8,
  },
  headerInfo: {
    flex: 1,
    marginLeft: 8,
  },
  surahName: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.deepBlue,
  },
  surahMeta: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  arabicName: {
    fontSize: 28,
    color: Colors.deepBlue,
  },
  infoCard: {
    backgroundColor: Colors.deepBlue,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    padding: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoItem: {
    flex: 1,
    alignItems: 'center',
  },
  infoDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  infoLabel: {
    fontSize: 11,
    color: Colors.gold,
    textTransform: 'uppercase',
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.pureWhite,
    marginTop: 4,
  },
  bismillahContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  bismillah: {
    fontSize: 28,
    color: Colors.deepBlue,
  },
  listContent: {
    padding: 16,
    paddingTop: 8,
  },
  verseCard: {
    backgroundColor: Colors.pureWhite,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    ...Shadows.small,
  },
  verseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  verseNumber: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: Colors.deepBlue,
    justifyContent: 'center',
    alignItems: 'center',
  },
  verseNumberText: {
    color: Colors.pureWhite,
    fontSize: 12,
    fontWeight: '700',
  },
  audioButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.softGrey,
    justifyContent: 'center',
    alignItems: 'center',
  },
  arabicText: {
    fontSize: 26,
    color: Colors.textPrimary,
    textAlign: 'right',
    lineHeight: 48,
  },
  translationContainer: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.greyDark,
  },
  translation: {
    fontSize: 15,
    color: Colors.textSecondary,
    lineHeight: 24,
    fontStyle: 'italic',
  },
});
