import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors, Shadows } from '../../src/constants/colors';
import { useAppStore } from '../../src/stores/appStore';

const MENU_ITEMS = [
  {
    id: 'history',
    title: 'Sejarah Islam',
    titleEn: 'Islamic History',
    icon: 'time',
    color: Colors.info,
    route: '/history',
  },
  {
    id: 'calendar',
    title: 'Kalender Hijriyah',
    titleEn: 'Hijri Calendar',
    icon: 'calendar',
    color: Colors.success,
    route: '/calendar',
  },
];

export default function MoreScreen() {
  const { language, setLanguage } = useAppStore();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const toggleLanguage = () => {
    setLanguage(language === 'id' ? 'en' : 'id');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>
            {language === 'id' ? 'Lainnya' : 'More'}
          </Text>
        </View>

        {/* Menu Items */}
        <Text style={styles.sectionTitle}>
          {language === 'id' ? 'Fitur Lainnya' : 'Other Features'}
        </Text>
        
        {MENU_ITEMS.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.menuItem}
            onPress={() => router.push(item.route as any)}
            activeOpacity={0.7}
          >
            <View style={[styles.menuIcon, { backgroundColor: item.color + '20' }]}>
              <Ionicons name={item.icon as any} size={24} color={item.color} />
            </View>
            <Text style={styles.menuText}>
              {language === 'id' ? item.title : item.titleEn}
            </Text>
            <Ionicons name="chevron-forward" size={20} color={Colors.textLight} />
          </TouchableOpacity>
        ))}

        {/* Settings */}
        <Text style={[styles.sectionTitle, { marginTop: 24 }]}>
          {language === 'id' ? 'Pengaturan' : 'Settings'}
        </Text>

        {/* Language Toggle */}
        <View style={styles.settingItem}>
          <View style={[styles.menuIcon, { backgroundColor: Colors.fajr + '20' }]}>
            <Ionicons name="language" size={24} color={Colors.fajr} />
          </View>
          <View style={styles.settingInfo}>
            <Text style={styles.menuText}>
              {language === 'id' ? 'Bahasa' : 'Language'}
            </Text>
            <Text style={styles.settingValue}>
              {language === 'id' ? 'Indonesia' : 'English'}
            </Text>
          </View>
          <TouchableOpacity style={styles.langToggle} onPress={toggleLanguage}>
            <Text style={styles.langToggleText}>
              {language === 'id' ? 'EN' : 'ID'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Notifications Toggle */}
        <View style={styles.settingItem}>
          <View style={[styles.menuIcon, { backgroundColor: Colors.gold + '20' }]}>
            <Ionicons name="notifications" size={24} color={Colors.gold} />
          </View>
          <View style={styles.settingInfo}>
            <Text style={styles.menuText}>
              {language === 'id' ? 'Notifikasi Adzan' : 'Adhan Notifications'}
            </Text>
            <Text style={styles.settingValue}>
              {notificationsEnabled 
                ? (language === 'id' ? 'Aktif' : 'Enabled')
                : (language === 'id' ? 'Nonaktif' : 'Disabled')}
            </Text>
          </View>
          <Switch
            value={notificationsEnabled}
            onValueChange={setNotificationsEnabled}
            trackColor={{ false: Colors.greyDark, true: Colors.deepBlue }}
            thumbColor={Colors.pureWhite}
          />
        </View>

        {/* About */}
        <Text style={[styles.sectionTitle, { marginTop: 24 }]}>
          {language === 'id' ? 'Tentang' : 'About'}
        </Text>

        <View style={styles.aboutCard}>
          <Text style={styles.appName}>JavaIslam</Text>
          <Text style={styles.appVersion}>v1.0.0</Text>
          <Text style={styles.appDesc}>
            {language === 'id'
              ? 'Aplikasi pendamping Muslim dengan jadwal sholat, Al-Quran, dan fitur ibadah lainnya.'
              : 'Muslim companion app with prayer times, Quran, and other worship features.'}
          </Text>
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
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.deepBlue,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.pureWhite,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    ...Shadows.small,
  },
  menuIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginLeft: 16,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.pureWhite,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    ...Shadows.small,
  },
  settingInfo: {
    flex: 1,
    marginLeft: 16,
  },
  settingValue: {
    fontSize: 12,
    color: Colors.textLight,
    marginTop: 2,
  },
  langToggle: {
    backgroundColor: Colors.deepBlue,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  langToggleText: {
    color: Colors.pureWhite,
    fontSize: 12,
    fontWeight: '700',
  },
  aboutCard: {
    backgroundColor: Colors.deepBlue,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    ...Shadows.medium,
  },
  appName: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.pureWhite,
  },
  appVersion: {
    fontSize: 14,
    color: Colors.gold,
    marginTop: 4,
  },
  appDesc: {
    fontSize: 14,
    color: Colors.pureWhite,
    textAlign: 'center',
    marginTop: 16,
    lineHeight: 22,
    opacity: 0.9,
  },
});
