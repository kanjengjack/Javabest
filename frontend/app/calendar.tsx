import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { format, addMonths, subMonths } from 'date-fns';
import { Colors, Shadows } from '../src/constants/colors';
import { useAppStore } from '../src/stores/appStore';
import { getCalendar } from '../src/services/api';

interface CalendarDay {
  gregorian_date: string;
  hijri_date: string;
  hijri_month: string;
  hijri_year: string;
  is_special: boolean;
  special_event: string | null;
  special_event_en: string | null;
  weekday: string;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEKDAYS_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export default function CalendarScreen() {
  const { language } = useAppStore();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [calendarData, setCalendarData] = useState<CalendarDay[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState<CalendarDay | null>(null);

  useEffect(() => {
    fetchCalendar();
  }, [currentDate]);

  const fetchCalendar = async () => {
    setLoading(true);
    try {
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth() + 1;
      const data = await getCalendar(year, month);
      setCalendarData(data.days);
      
      // Select today if in current month
      const today = format(new Date(), 'yyyy-MM-dd');
      const todayData = data.days.find((d: CalendarDay) => d.gregorian_date === today);
      if (todayData) {
        setSelectedDay(todayData);
      } else {
        setSelectedDay(data.days[0]);
      }
    } catch (error) {
      console.error('Error fetching calendar:', error);
    } finally {
      setLoading(false);
    }
  };

  const goToPrevMonth = () => {
    setCurrentDate(subMonths(currentDate, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(addMonths(currentDate, 1));
  };

  const getWeekdayIndex = (weekday: string) => {
    const index = WEEKDAYS.indexOf(weekday);
    return index >= 0 ? index : 0;
  };

  // Group days into weeks
  const getCalendarGrid = () => {
    if (calendarData.length === 0) return [];
    
    const grid: (CalendarDay | null)[][] = [];
    let week: (CalendarDay | null)[] = [];
    
    // Add empty cells for days before first day of month
    const firstDayIndex = getWeekdayIndex(calendarData[0]?.weekday || 'Sun');
    for (let i = 0; i < firstDayIndex; i++) {
      week.push(null);
    }
    
    calendarData.forEach((day) => {
      week.push(day);
      if (week.length === 7) {
        grid.push(week);
        week = [];
      }
    });
    
    // Add remaining days
    if (week.length > 0) {
      while (week.length < 7) {
        week.push(null);
      }
      grid.push(week);
    }
    
    return grid;
  };

  const isToday = (dateStr: string) => {
    return dateStr === format(new Date(), 'yyyy-MM-dd');
  };

  const specialEvents = calendarData.filter((d) => d.is_special);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.deepBlue} />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.title}>
            {language === 'id' ? 'Kalender Hijriyah' : 'Hijri Calendar'}
          </Text>
          <Text style={styles.subtitle}>
            {language === 'id' ? 'Kalender Dual Sistem' : 'Dual Calendar System'}
          </Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Month Navigation */}
        <View style={styles.monthNav}>
          <TouchableOpacity style={styles.navButton} onPress={goToPrevMonth}>
            <Ionicons name="chevron-back" size={24} color={Colors.deepBlue} />
          </TouchableOpacity>
          <View style={styles.monthInfo}>
            <Text style={styles.monthText}>
              {format(currentDate, 'MMMM yyyy')}
            </Text>
            {selectedDay && (
              <Text style={styles.hijriMonth}>
                {selectedDay.hijri_month} {selectedDay.hijri_year} H
              </Text>
            )}
          </View>
          <TouchableOpacity style={styles.navButton} onPress={goToNextMonth}>
            <Ionicons name="chevron-forward" size={24} color={Colors.deepBlue} />
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Colors.deepBlue} />
          </View>
        ) : (
          <>
            {/* Calendar Grid */}
            <View style={styles.calendarCard}>
              {/* Weekday Headers */}
              <View style={styles.weekdayRow}>
                {(language === 'id' ? WEEKDAYS_ID : WEEKDAYS).map((day) => (
                  <View key={day} style={styles.weekdayCell}>
                    <Text style={styles.weekdayText}>{day}</Text>
                  </View>
                ))}
              </View>

              {/* Calendar Days */}
              {getCalendarGrid().map((week, weekIndex) => (
                <View key={weekIndex} style={styles.weekRow}>
                  {week.map((day, dayIndex) => (
                    <TouchableOpacity
                      key={dayIndex}
                      style={[
                        styles.dayCell,
                        day && isToday(day.gregorian_date) && styles.todayCell,
                        day && day.is_special && styles.specialCell,
                        selectedDay?.gregorian_date === day?.gregorian_date && styles.selectedCell,
                      ]}
                      onPress={() => day && setSelectedDay(day)}
                      disabled={!day}
                    >
                      {day && (
                        <>
                          <Text style={[
                            styles.gregorianDay,
                            isToday(day.gregorian_date) && styles.todayText,
                            day.is_special && styles.specialText,
                            selectedDay?.gregorian_date === day.gregorian_date && styles.selectedText,
                          ]}>
                            {parseInt(day.gregorian_date.split('-')[2])}
                          </Text>
                          <Text style={[
                            styles.hijriDay,
                            isToday(day.gregorian_date) && styles.todayHijri,
                            selectedDay?.gregorian_date === day.gregorian_date && styles.selectedHijri,
                          ]}>
                            {day.hijri_date}
                          </Text>
                        </>
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              ))}
            </View>

            {/* Selected Day Info */}
            {selectedDay && (
              <View style={styles.selectedInfo}>
                <Text style={styles.selectedDate}>
                  {format(new Date(selectedDay.gregorian_date), 'EEEE, d MMMM yyyy')}
                </Text>
                <Text style={styles.selectedHijriDate}>
                  {selectedDay.hijri_date} {selectedDay.hijri_month} {selectedDay.hijri_year} H
                </Text>
                {selectedDay.is_special && (
                  <View style={styles.specialEventBadge}>
                    <Ionicons name="star" size={16} color={Colors.gold} />
                    <Text style={styles.specialEventText}>
                      {language === 'id' ? selectedDay.special_event : selectedDay.special_event_en}
                    </Text>
                  </View>
                )}
              </View>
            )}

            {/* Special Events This Month */}
            {specialEvents.length > 0 && (
              <View style={styles.eventsSection}>
                <Text style={styles.sectionTitle}>
                  {language === 'id' ? 'Hari Penting Bulan Ini' : 'Important Days This Month'}
                </Text>
                {specialEvents.map((event) => (
                  <TouchableOpacity
                    key={event.gregorian_date}
                    style={styles.eventCard}
                    onPress={() => setSelectedDay(event)}
                  >
                    <View style={styles.eventIcon}>
                      <Ionicons name="star" size={20} color={Colors.gold} />
                    </View>
                    <View style={styles.eventInfo}>
                      <Text style={styles.eventName}>
                        {language === 'id' ? event.special_event : event.special_event_en}
                      </Text>
                      <Text style={styles.eventDate}>
                        {format(new Date(event.gregorian_date), 'd MMMM')} - 
                        {event.hijri_date} {event.hijri_month}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.softGrey,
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
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.deepBlue,
  },
  subtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  loadingContainer: {
    paddingVertical: 60,
    alignItems: 'center',
  },
  monthNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  navButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.pureWhite,
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadows.small,
  },
  monthInfo: {
    alignItems: 'center',
  },
  monthText: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.deepBlue,
  },
  hijriMonth: {
    fontSize: 14,
    color: Colors.gold,
    marginTop: 4,
  },
  calendarCard: {
    backgroundColor: Colors.pureWhite,
    borderRadius: 20,
    padding: 12,
    ...Shadows.small,
  },
  weekdayRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  weekdayCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  weekdayText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textLight,
  },
  weekRow: {
    flexDirection: 'row',
  },
  dayCell: {
    flex: 1,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    margin: 2,
  },
  todayCell: {
    backgroundColor: Colors.deepBlue,
  },
  specialCell: {
    backgroundColor: Colors.gold + '20',
  },
  selectedCell: {
    borderWidth: 2,
    borderColor: Colors.deepBlue,
  },
  gregorianDay: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  todayText: {
    color: Colors.pureWhite,
  },
  specialText: {
    color: Colors.gold,
  },
  selectedText: {
    color: Colors.deepBlue,
  },
  hijriDay: {
    fontSize: 10,
    color: Colors.textLight,
    marginTop: 2,
  },
  todayHijri: {
    color: Colors.gold,
  },
  selectedHijri: {
    color: Colors.deepBlue,
  },
  selectedInfo: {
    backgroundColor: Colors.deepBlue,
    borderRadius: 16,
    padding: 20,
    marginTop: 16,
    alignItems: 'center',
  },
  selectedDate: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.pureWhite,
  },
  selectedHijriDate: {
    fontSize: 14,
    color: Colors.gold,
    marginTop: 4,
  },
  specialEventBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 12,
  },
  specialEventText: {
    fontSize: 14,
    color: Colors.pureWhite,
    fontWeight: '600',
    marginLeft: 8,
  },
  eventsSection: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 12,
  },
  eventCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.pureWhite,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    ...Shadows.small,
  },
  eventIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.gold + '20',
    justifyContent: 'center',
    alignItems: 'center',
  },
  eventInfo: {
    flex: 1,
    marginLeft: 12,
  },
  eventName: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  eventDate: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
});
