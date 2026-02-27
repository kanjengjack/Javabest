import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Alert,
  Platform,
  ImageBackground,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { Colors, Shadows } from '../../src/constants/colors';
import { useAppStore } from '../../src/stores/appStore';
import { getPrayerTimes, getDailyVerse } from '../../src/services/api';
import { PrayerTimeCard } from '../../src/components/PrayerTimeCard';
import { DailyVerse } from '../../src/components/DailyVerse';
import { CountdownTimer } from '../../src/components/CountdownTimer';
import { JavaIslamLogo } from '../../src/components/JavaIslamLogo';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const PRAYER_CONFIG = [
  { key: 'Fajr', name: 'Subuh', nameEn: 'Fajr', icon: 'moon', color: Colors.fajr },
  { key: 'Sunrise', name: 'Syuruq', nameEn: 'Sunrise', icon: 'sunny', color: Colors.sunrise },
  { key: 'Dhuhr', name: 'Dzuhur', nameEn: 'Dhuhr', icon: 'sunny', color: Colors.dhuhr },
  { key: 'Asr', name: 'Ashar', nameEn: 'Asr', icon: 'partly-sunny', color: Colors.asr },
  { key: 'Maghrib', name: 'Maghrib', nameEn: 'Maghrib', icon: 'cloudy-night', color: Colors.maghrib },
  { key: 'Isha', name: 'Isya', nameEn: 'Isha', icon: 'moon', color: Colors.isha },
] as const;

export default function HomeScreen() {
  const { language, location, setLocation, prayerTimes, setPrayerTimes, dailyVerse, setDailyVerse } = useAppStore();
  const [refreshing, setRefreshing] = useState(false);
  const [loadingVerse, setLoadingVerse] = useState(false);
  const [nextPrayer, setNextPrayer] = useState<string | null>(null);
  const [locationName, setLocationName] = useState<string>('');

  const requestLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          language === 'id' ? 'Izin Lokasi' : 'Location Permission',
          language === 'id' 
            ? 'Izin lokasi diperlukan untuk jadwal sholat yang akurat'
            : 'Location permission is needed for accurate prayer times'
        );
        return null;
      }

      const loc = await Location.getCurrentPositionAsync({});
      const coords = { lat: loc.coords.latitude, lng: loc.coords.longitude };
      setLocation(coords);

      // Get location name
      const [address] = await Location.reverseGeocodeAsync({
        latitude: coords.lat,
        longitude: coords.lng,
      });
      if (address) {
        setLocationName(`${address.city || address.subregion || ''}, ${address.country || ''}`);
      }

      return coords;
    } catch (error) {
      console.error('Error getting location:', error);
      return null;
    }
  };

  const fetchPrayerTimes = async (coords: { lat: number; lng: number }) => {
    try {
      const times = await getPrayerTimes(coords.lat, coords.lng);
      setPrayerTimes(times);
      calculateNextPrayer(times.timings);
    } catch (error) {
      console.error('Error fetching prayer times:', error);
    }
  };

  const fetchDailyVerse = async () => {
    setLoadingVerse(true);
    try {
      const verse = await getDailyVerse(language);
      setDailyVerse(verse);
    } catch (error) {
      console.error('Error fetching daily verse:', error);
    } finally {
      setLoadingVerse(false);
    }
  };

  const calculateNextPrayer = (timings: Record<string, string>) => {
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();

    for (const prayer of PRAYER_CONFIG) {
      if (prayer.key === 'Sunrise') continue; // Skip sunrise for next prayer
      const [hours, minutes] = timings[prayer.key].split(':').map(Number);
      const prayerTime = hours * 60 + minutes;
      
      if (prayerTime > currentTime) {
        setNextPrayer(prayer.key);
        return;
      }
    }
    // If all prayers passed, next is Fajr tomorrow
    setNextPrayer('Fajr');
  };

  const loadData = async () => {
    let coords = location;
    if (!coords) {
      coords = await requestLocation();
    }
    if (coords) {
      await fetchPrayerTimes(coords);
    }
    if (!dailyVerse) {
      await fetchDailyVerse();
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    const coords = await requestLocation();
    if (coords) {
      await fetchPrayerTimes(coords);
    }
    await fetchDailyVerse();
    setRefreshing(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const isPrayerPassed = (prayerKey: string): boolean => {
    if (!prayerTimes?.timings) return false;
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    const [hours, minutes] = prayerTimes.timings[prayerKey].split(':').map(Number);
    return hours * 60 + minutes < currentTime;
  };

  return (
    <View style={styles.container}>
      {/* Background Image */}
      <ImageBackground
        source={require('../../assets/bg-mosque.jpg')}
        style={styles.backgroundImage}
        resizeMode="cover"
      >
        {/* Overlay gradient */}
        <View style={styles.overlay} />
        
        <SafeAreaView style={styles.safeArea} edges={['top']}>
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.gold]} tintColor={Colors.gold} />
            }
            showsVerticalScrollIndicator={false}
          >
            {/* Header with Logo */}
            <View style={styles.header}>
              <JavaIslamLogo size="medium" light />
              <TouchableOpacity style={styles.locationButton}>
                <Ionicons name="location" size={14} color={Colors.pureWhite} />
                <Text style={styles.locationText} numberOfLines={1}>
                  {locationName || (language === 'id' ? 'Memuat...' : 'Loading...')}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Greeting */}
            <View style={styles.greetingContainer}>
              <Text style={styles.greeting}>
                {language === 'id' ? "Assalamu'alaikum" : 'Peace be upon you'}
              </Text>
              <Text style={styles.greetingArabic}>السَّلاَمُ عَلَيْكُمْ</Text>
            </View>

            {/* Date Card */}
            {prayerTimes && (
              <View style={styles.dateCard}>
                <View style={styles.dateRow}>
                  <View>
                    <Text style={styles.hijriDate}>{prayerTimes.hijri_date}</Text>
                    <Text style={styles.gregorianDate}>{prayerTimes.date}</Text>
                  </View>
                  <View style={styles.methodBadge}>
                    <Text style={styles.methodText}>
                      {language === 'id' ? 'Metode ISNA' : 'ISNA Method'}
                    </Text>
                  </View>
                </View>
              </View>
            )}

            {/* Countdown Timer */}
            {prayerTimes && nextPrayer && (
              <View style={styles.countdownContainer}>
                <CountdownTimer
                  targetTime={prayerTimes.timings[nextPrayer]}
                  prayerName={
                    language === 'id'
                      ? PRAYER_CONFIG.find(p => p.key === nextPrayer)?.name || nextPrayer
                      : PRAYER_CONFIG.find(p => p.key === nextPrayer)?.nameEn || nextPrayer
                  }
                  language={language}
                />
              </View>
            )}

            {/* Content Card - White background */}
            <View style={styles.contentCard}>
              {/* Prayer Times */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>
                  {language === 'id' ? 'Jadwal Sholat' : 'Prayer Times'}
                </Text>
                {prayerTimes?.timings ? (
                  PRAYER_CONFIG.map((prayer) => (
                    <PrayerTimeCard
                      key={prayer.key}
                      name={language === 'id' ? prayer.name : prayer.nameEn}
                      time={prayerTimes.timings[prayer.key]}
                      isNext={nextPrayer === prayer.key}
                      isPassed={isPrayerPassed(prayer.key)}
                      icon={prayer.icon as any}
                      color={prayer.color}
                    />
                  ))
                ) : (
                  <View style={styles.loadingContainer}>
                    <Ionicons name="hourglass" size={32} color={Colors.textLight} />
                    <Text style={styles.loadingText}>
                      {language === 'id' ? 'Memuat jadwal sholat...' : 'Loading prayer times...'}
                    </Text>
                  </View>
                )}
              </View>

              {/* Daily Verse */}
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>
                    {language === 'id' ? 'Ayat Harian' : 'Daily Verse'}
                  </Text>
                  <TouchableOpacity onPress={fetchDailyVerse} style={styles.refreshButton}>
                    <Ionicons name="refresh" size={20} color={Colors.deepBlue} />
                  </TouchableOpacity>
                </View>
                <DailyVerse verse={dailyVerse} isLoading={loadingVerse} language={language} />
              </View>
            </View>
          </ScrollView>
        </SafeAreaView>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(26, 54, 93, 0.3)',
  },
  safeArea: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    maxWidth: 140,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  locationText: {
    fontSize: 11,
    color: Colors.pureWhite,
    marginLeft: 4,
  },
  greetingContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  greeting: {
    fontSize: 18,
    color: Colors.pureWhite,
    fontWeight: '500',
  },
  greetingArabic: {
    fontSize: 24,
    color: Colors.gold,
    marginTop: 4,
  },
  dateCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  dateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  hijriDate: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.pureWhite,
  },
  gregorianDate: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 4,
  },
  methodBadge: {
    backgroundColor: 'rgba(212, 175, 55, 0.3)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.gold,
  },
  methodText: {
    fontSize: 11,
    color: Colors.gold,
    fontWeight: '600',
  },
  countdownContainer: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  contentCard: {
    backgroundColor: Colors.softGrey,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingTop: 24,
    paddingHorizontal: 20,
    minHeight: 500,
  },
  section: {
    marginTop: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 16,
  },
  refreshButton: {
    padding: 8,
    marginBottom: 16,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 12,
    color: Colors.textLight,
    fontSize: 14,
  },
});
