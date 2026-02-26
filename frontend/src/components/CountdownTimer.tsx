import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../constants/colors';

interface CountdownTimerProps {
  targetTime: string; // Format: "HH:mm"
  prayerName: string;
  language?: 'id' | 'en';
}

export const CountdownTimer: React.FC<CountdownTimerProps> = ({
  targetTime,
  prayerName,
  language = 'id',
}) => {
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date();
      const [hours, minutes] = targetTime.split(':').map(Number);
      
      const target = new Date();
      target.setHours(hours, minutes, 0, 0);
      
      // If target time has passed, set to tomorrow
      if (target <= now) {
        target.setDate(target.getDate() + 1);
      }
      
      const diff = target.getTime() - now.getTime();
      
      const h = Math.floor(diff / (1000 * 60 * 60));
      const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const s = Math.floor((diff % (1000 * 60)) / 1000);
      
      setTimeLeft({ hours: h, minutes: m, seconds: s });
    };

    calculateTimeLeft();
    const interval = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(interval);
  }, [targetTime]);

  const formatNumber = (num: number) => num.toString().padStart(2, '0');

  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        {language === 'id' ? 'Waktu menuju' : 'Time until'} {prayerName}
      </Text>
      <View style={styles.timerContainer}>
        <View style={styles.timeBlock}>
          <Text style={styles.timeNumber}>{formatNumber(timeLeft.hours)}</Text>
          <Text style={styles.timeLabel}>{language === 'id' ? 'Jam' : 'Hours'}</Text>
        </View>
        <Text style={styles.separator}>:</Text>
        <View style={styles.timeBlock}>
          <Text style={styles.timeNumber}>{formatNumber(timeLeft.minutes)}</Text>
          <Text style={styles.timeLabel}>{language === 'id' ? 'Menit' : 'Min'}</Text>
        </View>
        <Text style={styles.separator}>:</Text>
        <View style={styles.timeBlock}>
          <Text style={styles.timeNumber}>{formatNumber(timeLeft.seconds)}</Text>
          <Text style={styles.timeLabel}>{language === 'id' ? 'Detik' : 'Sec'}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  label: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 12,
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeBlock: {
    alignItems: 'center',
    backgroundColor: Colors.deepBlue,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    minWidth: 70,
  },
  timeNumber: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.pureWhite,
  },
  timeLabel: {
    fontSize: 11,
    color: Colors.gold,
    marginTop: 4,
    fontWeight: '500',
  },
  separator: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.deepBlue,
    marginHorizontal: 8,
  },
});
