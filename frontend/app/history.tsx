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
import { Colors, Shadows } from '../src/constants/colors';
import { useAppStore } from '../src/stores/appStore';
import { getHistoryTimeline } from '../src/services/api';

interface HistoryEvent {
  id: string;
  year: string;
  year_hijri: string;
  title: string;
  title_en: string;
  description: string;
  description_en: string;
  era: string;
  importance: string;
}

const ERA_COLORS: Record<string, string> = {
  'Masa Kenabian': Colors.fajr,
  'Khulafaur Rasyidin': Colors.success,
  'Masa Keemasan': Colors.gold,
};

export default function HistoryScreen() {
  const { language } = useAppStore();
  const [events, setEvents] = useState<HistoryEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEra, setSelectedEra] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const eras = [
    { key: 'Masa Kenabian', name: 'Masa Kenabian', nameEn: 'Prophetic Era' },
    { key: 'Khulafaur Rasyidin', name: 'Khulafaur Rasyidin', nameEn: 'Rightly Guided Caliphs' },
    { key: 'Masa Keemasan', name: 'Masa Keemasan', nameEn: 'Golden Age' },
  ];

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const data = await getHistoryTimeline();
      setEvents(data);
    } catch (error) {
      console.error('Error fetching history:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredEvents = selectedEra
    ? events.filter((e) => e.era === selectedEra)
    : events;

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
          <Text style={styles.title}>
            {language === 'id' ? 'Sejarah Islam' : 'Islamic History'}
          </Text>
          <Text style={styles.subtitle}>
            {language === 'id' ? 'Timeline Interaktif' : 'Interactive Timeline'}
          </Text>
        </View>
      </View>

      {/* Era Filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.eraContainer}
      >
        <TouchableOpacity
          style={[
            styles.eraChip,
            !selectedEra && styles.eraChipActive,
          ]}
          onPress={() => setSelectedEra(null)}
        >
          <Text style={[
            styles.eraChipText,
            !selectedEra && styles.eraChipTextActive,
          ]}>
            {language === 'id' ? 'Semua' : 'All'}
          </Text>
        </TouchableOpacity>
        {eras.map((era) => (
          <TouchableOpacity
            key={era.key}
            style={[
              styles.eraChip,
              selectedEra === era.key && styles.eraChipActive,
              selectedEra === era.key && { backgroundColor: ERA_COLORS[era.key] },
            ]}
            onPress={() => setSelectedEra(era.key)}
          >
            <Text style={[
              styles.eraChipText,
              selectedEra === era.key && styles.eraChipTextActive,
            ]}>
              {language === 'id' ? era.name : era.nameEn}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Timeline */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {filteredEvents.map((event, index) => (
          <TouchableOpacity
            key={event.id}
            style={styles.timelineItem}
            onPress={() => setExpandedId(expandedId === event.id ? null : event.id)}
            activeOpacity={0.8}
          >
            {/* Timeline Line */}
            <View style={styles.timelineLine}>
              <View style={[
                styles.timelineDot,
                { backgroundColor: ERA_COLORS[event.era] || Colors.deepBlue },
              ]} />
              {index < filteredEvents.length - 1 && (
                <View style={styles.timelineConnector} />
              )}
            </View>

            {/* Content */}
            <View style={styles.eventCard}>
              <View style={styles.eventHeader}>
                <View style={[
                  styles.eraBadge,
                  { backgroundColor: (ERA_COLORS[event.era] || Colors.deepBlue) + '20' },
                ]}>
                  <Text style={[
                    styles.eraBadgeText,
                    { color: ERA_COLORS[event.era] || Colors.deepBlue },
                  ]}>
                    {event.era}
                  </Text>
                </View>
                <Text style={styles.eventYear}>
                  {event.year} / {event.year_hijri}
                </Text>
              </View>

              <Text style={styles.eventTitle}>
                {language === 'id' ? event.title : event.title_en}
              </Text>

              {expandedId === event.id && (
                <Text style={styles.eventDescription}>
                  {language === 'id' ? event.description : event.description_en}
                </Text>
              )}

              <View style={styles.expandIndicator}>
                <Ionicons
                  name={expandedId === event.id ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color={Colors.textLight}
                />
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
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
  eraContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  eraChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.pureWhite,
    marginRight: 8,
    ...Shadows.small,
  },
  eraChipActive: {
    backgroundColor: Colors.deepBlue,
  },
  eraChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  eraChipTextActive: {
    color: Colors.pureWhite,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  timelineLine: {
    width: 32,
    alignItems: 'center',
  },
  timelineDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: Colors.deepBlue,
    zIndex: 1,
  },
  timelineConnector: {
    position: 'absolute',
    top: 16,
    left: 15,
    width: 2,
    height: '100%',
    backgroundColor: Colors.greyDark,
  },
  eventCard: {
    flex: 1,
    backgroundColor: Colors.pureWhite,
    borderRadius: 16,
    padding: 16,
    marginLeft: 8,
    ...Shadows.small,
  },
  eventHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  eraBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  eraBadgeText: {
    fontSize: 10,
    fontWeight: '600',
  },
  eventYear: {
    fontSize: 11,
    color: Colors.textLight,
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
    lineHeight: 22,
  },
  eventDescription: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 22,
    marginTop: 12,
  },
  expandIndicator: {
    alignItems: 'center',
    marginTop: 8,
  },
});
