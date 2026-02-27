import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../constants/colors';

interface LogoProps {
  size?: 'small' | 'medium' | 'large';
  light?: boolean;
}

export const JavaIslamLogo: React.FC<LogoProps> = ({ size = 'medium', light = false }) => {
  const sizes = {
    small: { main: 20, sub: 10, star: 8 },
    medium: { main: 32, sub: 14, star: 12 },
    large: { main: 48, sub: 18, star: 16 },
  };

  const s = sizes[size];
  const textColor = light ? Colors.pureWhite : Colors.deepBlue;
  const accentColor = Colors.gold;

  return (
    <View style={styles.container}>
      <View style={styles.logoRow}>
        {/* Decorative Star */}
        <Text style={[styles.star, { fontSize: s.star, color: accentColor }]}>✦</Text>
        
        {/* Main Logo Text */}
        <View style={styles.textContainer}>
          <Text style={[styles.javaText, { fontSize: s.main, color: textColor }]}>
            Java
          </Text>
          <Text style={[styles.islamText, { fontSize: s.main, color: accentColor }]}>
            Islam
          </Text>
        </View>
        
        {/* Decorative Star */}
        <Text style={[styles.star, { fontSize: s.star, color: accentColor }]}>✦</Text>
      </View>
      
      {/* Arabic Bismillah underneath */}
      <Text style={[styles.arabic, { fontSize: s.sub, color: light ? 'rgba(255,255,255,0.8)' : Colors.textSecondary }]}>
        بِسْمِ اللَّهِ
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  textContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  javaText: {
    fontWeight: '300',
    letterSpacing: 2,
    fontStyle: 'italic',
  },
  islamText: {
    fontWeight: '800',
    letterSpacing: 1,
  },
  star: {
    marginHorizontal: 8,
  },
  arabic: {
    marginTop: 2,
    letterSpacing: 2,
  },
});
