import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Shadows } from '../constants/colors';

interface PrayerTimeCardProps {
  name: string;
  time: string;
  isNext?: boolean;
  isPassed?: boolean;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
}

export const PrayerTimeCard: React.FC<PrayerTimeCardProps> = ({
  name,
  time,
  isNext = false,
  isPassed = false,
  icon,
  color,
}) => {
  return (
    <View style={[
      styles.card,
      isNext && styles.nextCard,
      isPassed && styles.passedCard,
    ]}>
      <View style={[styles.iconContainer, { backgroundColor: color + '20' }]}>
        <Ionicons name={icon} size={24} color={color} />
      </View>
      <View style={styles.textContainer}>
        <Text style={[styles.name, isPassed && styles.passedText]}>{name}</Text>
        <Text style={[styles.time, isNext && styles.nextTime, isPassed && styles.passedText]}>
          {time}
        </Text>
      </View>
      {isNext && (
        <View style={styles.nextBadge}>
          <Text style={styles.nextBadgeText}>Next</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.pureWhite,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    ...Shadows.small,
  },
  nextCard: {
    backgroundColor: Colors.deepBlue,
    borderWidth: 2,
    borderColor: Colors.gold,
  },
  passedCard: {
    opacity: 0.6,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textContainer: {
    flex: 1,
    marginLeft: 16,
  },
  name: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  time: {
    fontSize: 20,
    color: Colors.textPrimary,
    fontWeight: '700',
    marginTop: 2,
  },
  nextTime: {
    color: Colors.pureWhite,
  },
  passedText: {
    color: Colors.textLight,
  },
  nextBadge: {
    backgroundColor: Colors.gold,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  nextBadgeText: {
    color: Colors.deepBlueDark,
    fontSize: 12,
    fontWeight: '700',
  },
});
