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
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.deepBlue]} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.brandName}>JavaIslam</Text>
            <Text style={styles.greeting}>
              {language === 'id' ? 'Assalamu\'alaikum' : 'Peace be upon you'}
            </Text>
          </View>
          <TouchableOpacity style={styles.locationButton}>
            <Ionicons name="location" size={16} color={Colors.deepBlue} />
            <Text style={styles.locationText} numberOfLines={1}>
              {locationName || (language === 'id' ? 'Memuat...' : 'Loading...')}
            </Text>
          </TouchableOpacity>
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
          <CountdownTimer
            targetTime={prayerTimes.timings[nextPrayer]}
            prayerName={
              language === 'id'
                ? PRAYER_CONFIG.find(p => p.key === nextPrayer)?.name || nextPrayer
                : PRAYER_CONFIG.find(p => p.key === nextPrayer)?.nameEn || nextPrayer
            }
            language={language}
          />
        )}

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
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.softGrey,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  brandName: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.deepBlue,
  },
  greeting: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.pureWhite,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    maxWidth: 160,
    ...Shadows.small,
  },
  locationText: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginLeft: 4,
  },
  dateCard: {
    backgroundColor: Colors.pureWhite,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    ...Shadows.small,
  },
  dateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  hijriDate: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.deepBlue,
  },
  gregorianDate: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  methodBadge: {
    backgroundColor: Colors.gold + '20',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  methodText: {
    fontSize: 11,
    color: Colors.gold,
    fontWeight: '600',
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
