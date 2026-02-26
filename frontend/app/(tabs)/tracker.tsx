import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { Colors, Shadows } from '../../src/constants/colors';
import { useAppStore } from '../../src/stores/appStore';
import { getTracker, updateTracker, getTrackerHistory } from '../../src/services/api';

interface TrackerItem {
  key: string;
  name: string;
  nameEn: string;
  icon: string;
  color: string;
}

const TRACKER_ITEMS: TrackerItem[] = [
  { key: 'fajr', name: 'Subuh', nameEn: 'Fajr', icon: 'moon', color: Colors.fajr },
  { key: 'dhuhr', name: 'Dzuhur', nameEn: 'Dhuhr', icon: 'sunny', color: Colors.dhuhr },
  { key: 'asr', name: 'Ashar', nameEn: 'Asr', icon: 'partly-sunny', color: Colors.asr },
  { key: 'maghrib', name: 'Maghrib', nameEn: 'Maghrib', icon: 'cloudy-night', color: Colors.maghrib },
  { key: 'isha', name: 'Isya', nameEn: 'Isha', icon: 'moon', color: Colors.isha },
  { key: 'tilawah', name: 'Tilawah', nameEn: 'Quran Reading', icon: 'book', color: Colors.info },
  { key: 'sedekah', name: 'Sedekah', nameEn: 'Charity', icon: 'heart', color: Colors.success },
];

export default function TrackerScreen() {
  const { language } = useAppStore();
  const [todayData, setTodayData] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  useEffect(() => {
    loadData();
  }, [selectedDate]);

  const loadData = async () => {
    try {
      const [tracker, hist] = await Promise.all([
        getTracker(selectedDate),
        getTrackerHistory(7),
      ]);
      setTodayData(tracker);
      setHistory(hist);
    } catch (error) {
      console.error('Error loading tracker:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const toggleItem = async (key: string) => {
    const currentValue = todayData?.[key] || false;
    const newData = { [key]: !currentValue };
    
    // Optimistic update
    setTodayData((prev: any) => ({ ...prev, [key]: !currentValue }));
    
    try {
      await updateTracker(selectedDate, newData);
    } catch (error) {
      // Revert on error
      setTodayData((prev: any) => ({ ...prev, [key]: currentValue }));
      console.error('Error updating tracker:', error);
    }
  };

  const getCompletionRate = () => {
    if (!todayData) return 0;
    const completed = TRACKER_ITEMS.filter((item) => todayData[item.key]).length;
    return Math.round((completed / TRACKER_ITEMS.length) * 100);
  };

  const getPrayerCompletionRate = () => {
    if (!todayData) return 0;
    const prayers = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
    const completed = prayers.filter((p) => todayData[p]).length;
    return Math.round((completed / 5) * 100);
  };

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
          <Text style={styles.title}>
            {language === 'id' ? 'Ibadah Tracker' : 'Worship Tracker'}
          </Text>
          <Text style={styles.date}>
            {format(new Date(selectedDate), 'EEEE, d MMMM yyyy')}
          </Text>
        </View>

        {/* Progress Card */}
        <View style={styles.progressCard}>
          <View style={styles.progressRow}>
            <View style={styles.progressItem}>
              <Text style={styles.progressValue}>{getCompletionRate()}%</Text>
              <Text style={styles.progressLabel}>
                {language === 'id' ? 'Total Progress' : 'Total Progress'}
              </Text>
            </View>
            <View style={styles.progressDivider} />
            <View style={styles.progressItem}>
              <Text style={styles.progressValue}>{getPrayerCompletionRate()}%</Text>
              <Text style={styles.progressLabel}>
                {language === 'id' ? 'Sholat 5 Waktu' : '5 Daily Prayers'}
              </Text>
            </View>
          </View>
          
          {/* Progress Bar */}
          <View style={styles.progressBarContainer}>
            <View style={[styles.progressBar, { width: `${getCompletionRate()}%` }]} />
          </View>
        </View>

        {/* Tracker Items */}
        <Text style={styles.sectionTitle}>
          {language === 'id' ? 'Checklist Ibadah' : 'Worship Checklist'}
        </Text>
        
        {TRACKER_ITEMS.map((item) => (
          <TouchableOpacity
            key={item.key}
            style={[
              styles.trackerItem,
              todayData?.[item.key] && styles.trackerItemCompleted,
            ]}
            onPress={() => toggleItem(item.key)}
            activeOpacity={0.7}
          >
            <View style={[styles.itemIcon, { backgroundColor: item.color + '20' }]}>
              <Ionicons name={item.icon as any} size={24} color={item.color} />
            </View>
            <Text style={[
              styles.itemName,
              todayData?.[item.key] && styles.itemNameCompleted,
            ]}>
              {language === 'id' ? item.name : item.nameEn}
            </Text>
            <View style={[
              styles.checkbox,
              todayData?.[item.key] && styles.checkboxCompleted,
            ]}>
              {todayData?.[item.key] && (
                <Ionicons name="checkmark" size={18} color={Colors.pureWhite} />
              )}
            </View>
          </TouchableOpacity>
        ))}

        {/* Weekly Summary */}
        <Text style={[styles.sectionTitle, { marginTop: 24 }]}>
          {language === 'id' ? 'Ringkasan Mingguan' : 'Weekly Summary'}
        </Text>
        
        <View style={styles.weeklyContainer}>
          {history.slice(0, 7).map((day, index) => {
            const dayDate = new Date(day.date);
            const dayPrayers = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].filter(p => day[p]).length;
            return (
              <View key={day.date || index} style={styles.dayColumn}>
                <Text style={styles.dayLabel}>
                  {format(dayDate, 'EEE').substring(0, 3)}
                </Text>
                <View style={[
                  styles.dayCircle,
                  dayPrayers === 5 && styles.dayCircleComplete,
                  dayPrayers > 0 && dayPrayers < 5 && styles.dayCirclePartial,
                ]}>
                  <Text style={[
                    styles.dayCount,
                    dayPrayers > 0 && styles.dayCountActive,
                  ]}>
                    {dayPrayers}
                  </Text>
                </View>
              </View>
            );
          })}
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.deepBlue,
  },
  date: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  progressCard: {
    backgroundColor: Colors.deepBlue,
    borderRadius: 20,
    padding: 20,
    marginBottom: 24,
    ...Shadows.medium,
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  progressItem: {
    alignItems: 'center',
    flex: 1,
  },
  progressValue: {
    fontSize: 32,
    fontWeight: '800',
    color: Colors.pureWhite,
  },
  progressLabel: {
    fontSize: 12,
    color: Colors.gold,
    marginTop: 4,
  },
  progressDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 4,
  },
  progressBar: {
    height: '100%',
    backgroundColor: Colors.gold,
    borderRadius: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 16,
  },
  trackerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.pureWhite,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    ...Shadows.small,
  },
  trackerItemCompleted: {
    backgroundColor: Colors.success + '10',
    borderWidth: 1,
    borderColor: Colors.success + '40',
  },
  itemIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginLeft: 16,
  },
  itemNameCompleted: {
    color: Colors.success,
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: Colors.greyDark,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxCompleted: {
    backgroundColor: Colors.success,
    borderColor: Colors.success,
  },
  weeklyContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: Colors.pureWhite,
    borderRadius: 16,
    padding: 16,
    ...Shadows.small,
  },
  dayColumn: {
    alignItems: 'center',
  },
  dayLabel: {
    fontSize: 12,
    color: Colors.textLight,
    marginBottom: 8,
  },
  dayCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.greyDark,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayCircleComplete: {
    backgroundColor: Colors.success,
  },
  dayCirclePartial: {
    backgroundColor: Colors.warning,
  },
  dayCount: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textLight,
  },
  dayCountActive: {
    color: Colors.pureWhite,
  },
});
