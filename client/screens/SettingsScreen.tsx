import React, { useState, useEffect, useCallback } from 'react';
import { View, Image, StyleSheet, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useHeaderHeight } from '@react-navigation/elements';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import * as Haptics from 'expo-haptics';
import Constants from 'expo-constants';

import { KeyboardAwareScrollViewCompat } from '@/components/KeyboardAwareScrollViewCompat';
import { ThemedText } from '@/components/ThemedText';
import { SettingsSection } from '@/components/SettingsSection';
import { SettingsRow } from '@/components/SettingsRow';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';
import { getSettings, updateSettings, getLocation, AppSettings, StoredLocation } from '@/lib/storage';
import { CalculationMethod } from '@/lib/prayer-times';

const CALCULATION_METHODS: { label: string; value: CalculationMethod }[] = [
  { label: 'ISNA (North America)', value: 'ISNA' },
  { label: 'Muslim World League', value: 'MWL' },
  { label: 'Egyptian General Authority', value: 'Egypt' },
  { label: 'Umm al-Qura (Makkah)', value: 'Makkah' },
  { label: 'University of Karachi', value: 'Karachi' },
  { label: 'Institute of Tehran', value: 'Tehran' },
  { label: 'Shia Ithna Ashari', value: 'Jafari' },
];

const LEAD_TIMES = [5, 10, 15, 30];

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();

  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [location, setLocation] = useState<StoredLocation | null>(null);

  useEffect(() => {
    const loadData = async () => {
      const [loadedSettings, loadedLocation] = await Promise.all([
        getSettings(),
        getLocation(),
      ]);
      setSettings(loadedSettings);
      setLocation(loadedLocation);
    };
    loadData();
  }, []);

  const handleUpdateSettings = useCallback(async (updates: Partial<AppSettings>) => {
    if (!settings) return;
    const updated = await updateSettings(updates);
    setSettings(updated);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, [settings]);

  const handleNotificationToggle = useCallback(async (prayer: keyof AppSettings['notifications'], value: boolean) => {
    if (!settings) return;
    const updatedNotifications = { ...settings.notifications, [prayer]: value };
    await handleUpdateSettings({ notifications: updatedNotifications });
  }, [settings, handleUpdateSettings]);

  const handleCalculationMethodPress = () => {
    Alert.alert(
      'Calculation Method',
      'Select your preferred calculation method',
      CALCULATION_METHODS.map(method => ({
        text: method.label,
        onPress: () => handleUpdateSettings({ calculationMethod: method.value }),
      })),
      { cancelable: true }
    );
  };

  const handleLeadTimePress = () => {
    Alert.alert(
      'Notification Lead Time',
      'How many minutes before prayer?',
      LEAD_TIMES.map(time => ({
        text: `${time} minutes`,
        onPress: () => handleUpdateSettings({ notificationLeadTime: time }),
      })),
      { cancelable: true }
    );
  };

  const currentMethod = CALCULATION_METHODS.find(m => m.value === settings?.calculationMethod);

  return (
    <KeyboardAwareScrollViewCompat
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.xl,
        paddingBottom: tabBarHeight + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
    >
      {/* Profile Section */}
      <View style={[styles.profileSection, { backgroundColor: theme.backgroundDefault }]}>
        <Image
          source={require('../../assets/images/preset-avatar.png')}
          style={styles.avatar}
          resizeMode="contain"
        />
        <ThemedText style={styles.profileName}>Muslim</ThemedText>
        <ThemedText style={[styles.profileLocation, { color: theme.textSecondary }]}>
          {location?.name || 'Location not set'}
        </ThemedText>
      </View>

      {/* Location Section */}
      <SettingsSection title="Location">
        <SettingsRow
          icon="map-pin"
          label="Current Location"
          value={location?.name || 'Not set'}
          onPress={() => {}}
          isLast={true}
        />
      </SettingsSection>

      {/* Calculation Section */}
      <SettingsSection title="Prayer Calculation">
        <SettingsRow
          icon="sliders"
          label="Calculation Method"
          value={currentMethod?.label.split(' ')[0] || 'ISNA'}
          onPress={handleCalculationMethodPress}
          isLast={true}
        />
      </SettingsSection>

      {/* Notifications Section */}
      <SettingsSection title="Notifications">
        <SettingsRow
          icon="bell"
          label="Fajr"
          isSwitch
          switchValue={settings?.notifications.fajr}
          onSwitchChange={(value) => handleNotificationToggle('fajr', value)}
        />
        <SettingsRow
          label="Dhuhr"
          isSwitch
          switchValue={settings?.notifications.dhuhr}
          onSwitchChange={(value) => handleNotificationToggle('dhuhr', value)}
          showChevron={false}
        />
        <SettingsRow
          label="Asr"
          isSwitch
          switchValue={settings?.notifications.asr}
          onSwitchChange={(value) => handleNotificationToggle('asr', value)}
          showChevron={false}
        />
        <SettingsRow
          label="Maghrib"
          isSwitch
          switchValue={settings?.notifications.maghrib}
          onSwitchChange={(value) => handleNotificationToggle('maghrib', value)}
          showChevron={false}
        />
        <SettingsRow
          label="Isha"
          isSwitch
          switchValue={settings?.notifications.isha}
          onSwitchChange={(value) => handleNotificationToggle('isha', value)}
          showChevron={false}
          isLast
        />
      </SettingsSection>

      {/* Audio Section */}
      <SettingsSection title="Audio">
        <SettingsRow
          icon="volume-2"
          label="Auto-play Adhan"
          isSwitch
          switchValue={settings?.autoPlayAdhan}
          onSwitchChange={(value) => handleUpdateSettings({ autoPlayAdhan: value })}
          isLast
        />
      </SettingsSection>

      {/* About Section */}
      <SettingsSection title="About">
        <SettingsRow
          icon="info"
          label="Version"
          value={Constants.expoConfig?.version || '1.0.0'}
          showChevron={false}
        />
        <SettingsRow
          icon="book"
          label="Calculation Info"
          onPress={() => {
            Alert.alert(
              'Prayer Time Calculation',
              'Prayer times are calculated using astronomical algorithms based on your location and the selected calculation method. Different methods are preferred in different regions.',
              [{ text: 'OK' }]
            );
          }}
        />
        <SettingsRow
          icon="shield"
          label="Privacy Policy"
          onPress={() => {}}
          isLast
        />
      </SettingsSection>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  profileSection: {
    alignItems: 'center',
    paddingVertical: Spacing['2xl'],
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.xl,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: Spacing.md,
  },
  profileName: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  profileLocation: {
    fontSize: 14,
  },
});
