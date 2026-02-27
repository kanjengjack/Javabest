import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useFonts, Cinzel_700Bold, Cinzel_400Regular } from '@expo-google-fonts/cinzel';
import { Amiri_400Regular, Amiri_700Bold } from '@expo-google-fonts/amiri';
import { Colors } from '../constants/colors';

interface LogoProps {
  size?: 'small' | 'medium' | 'large';
  light?: boolean;
}

export const JavaIslamLogo: React.FC<LogoProps> = ({ size = 'medium', light = false }) => {
  const [fontsLoaded] = useFonts({
    Cinzel_700Bold,
    Cinzel_400Regular,
    Amiri_400Regular,
    Amiri_700Bold,
  });

  const sizes = {
    small: { main: 18, sub: 10, ornament: 12 },
    medium: { main: 28, sub: 14, ornament: 16 },
    large: { main: 42, sub: 18, ornament: 22 },
  };

  const s = sizes[size];
  const textColor = light ? Colors.pureWhite : Colors.deepBlue;
  const accentColor = Colors.gold;

  // Fallback while fonts are loading
  if (!fontsLoaded) {
    return (
      <View style={styles.container}>
        <Text style={[styles.fallbackText, { fontSize: s.main, color: textColor }]}>
          JavaIslam
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Decorative Top Ornament */}
      <Text style={[styles.ornament, { fontSize: s.ornament, color: accentColor }]}>
        ✧ ❈ ✧
      </Text>
      
      {/* Main Logo Text */}
      <View style={styles.logoRow}>
        <Text style={[
          styles.javaText, 
          { 
            fontSize: s.main, 
            color: textColor,
            fontFamily: 'Cinzel_400Regular',
          }
        ]}>
          JAVA
        </Text>
        <Text style={[
          styles.islamText, 
          { 
            fontSize: s.main, 
            color: accentColor,
            fontFamily: 'Cinzel_700Bold',
          }
        ]}>
          ISLAM
        </Text>
      </View>
      
      {/* Arabic Bismillah */}
      <Text style={[
        styles.arabic, 
        { 
          fontSize: s.sub + 4, 
          color: light ? 'rgba(255,255,255,0.9)' : Colors.textSecondary,
          fontFamily: 'Amiri_700Bold',
        }
      ]}>
        بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
      </Text>

      {/* Decorative Bottom Line */}
      <View style={styles.decorativeLine}>
        <View style={[styles.line, { backgroundColor: accentColor }]} />
        <Text style={[styles.diamond, { color: accentColor }]}>◆</Text>
        <View style={[styles.line, { backgroundColor: accentColor }]} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  javaText: {
    letterSpacing: 4,
    marginRight: 4,
  },
  islamText: {
    letterSpacing: 3,
  },
  ornament: {
    marginBottom: 4,
    letterSpacing: 8,
  },
  arabic: {
    marginTop: 6,
    letterSpacing: 1,
  },
  decorativeLine: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    width: '80%',
  },
  line: {
    flex: 1,
    height: 1,
  },
  diamond: {
    marginHorizontal: 10,
    fontSize: 8,
  },
  fallbackText: {
    fontWeight: '700',
    letterSpacing: 3,
  },
});
