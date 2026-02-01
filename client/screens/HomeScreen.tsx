import React from 'react';
import { View, StyleSheet, Text, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/ThemedText';
import { Button } from '@/components/Button';
import { EmptyLocationState } from '@/components/EmptyLocationState';
import { useTheme } from '@/hooks/useTheme';
import { usePrayerTimes } from '@/hooks/usePrayerTimes';
import { Spacing } from '@/constants/theme';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const prayerData = usePrayerTimes();

  if (prayerData.isLoading) {
    return (
      <View style={[styles.container, styles.center, { backgroundColor: theme.backgroundRoot }]}>
        <ActivityIndicator size="large" color={theme.primary} />
        <ThemedText style={{ marginTop: Spacing.lg }}>Loading...</ThemedText>
      </View>
    );
  }

  if (!prayerData.hasLocation) {
    return (
      <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
        <EmptyLocationState
          onSetLocation={prayerData.requestLocation}
          isLoading={prayerData.isLoading}
        />
      </View>
    );
  }

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.backgroundRoot,
          paddingTop: insets.top + Spacing.xl,
          paddingBottom: insets.bottom + Spacing.xl,
          paddingHorizontal: Spacing.lg,
        },
      ]}
    >
      <ThemedText type="h2" style={{ marginBottom: Spacing.lg }}>
        Prayer Times
      </ThemedText>
      <ThemedText style={{ marginBottom: Spacing.md }}>
        {prayerData.gregorianDate}
      </ThemedText>
      <ThemedText style={{ marginBottom: Spacing['2xl'], color: theme.primary }}>
        {prayerData.hijriDate.day} {prayerData.hijriDate.month} {prayerData.hijriDate.year} AH
      </ThemedText>

      {prayerData.nextPrayer ? (
        <View style={[styles.nextPrayerCard, { backgroundColor: theme.primary }]}>
          <Text style={styles.nextLabel}>Next Prayer</Text>
          <Text style={styles.nextName}>{prayerData.nextPrayer.name}</Text>
          <Text style={styles.countdown}>{prayerData.countdown}</Text>
        </View>
      ) : null}

      <View style={{ marginTop: Spacing.xl }}>
        {prayerData.prayerTimes
          .filter(p => p.name !== 'Sunrise')
          .map((prayer) => (
            <View
              key={prayer.name}
              style={[
                styles.prayerRow,
                {
                  backgroundColor: prayerData.nextPrayer?.name === prayer.name
                    ? theme.primary
                    : theme.backgroundDefault,
                },
              ]}
            >
              <Text
                style={[
                  styles.prayerName,
                  {
                    color: prayerData.nextPrayer?.name === prayer.name
                      ? '#FFFFFF'
                      : theme.text,
                  },
                ]}
              >
                {prayer.name}
              </Text>
              <Text
                style={[
                  styles.prayerTime,
                  {
                    color: prayerData.nextPrayer?.name === prayer.name
                      ? '#FFFFFF'
                      : theme.text,
                  },
                ]}
              >
                {prayer.displayTime}
              </Text>
            </View>
          ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextPrayerCard: {
    padding: Spacing['2xl'],
    borderRadius: 16,
    alignItems: 'center',
  },
  nextLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  nextName: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '600',
    marginVertical: Spacing.sm,
  },
  countdown: {
    color: '#FFFFFF',
    fontSize: 42,
    fontWeight: '300',
  },
  prayerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.xl,
    borderRadius: 12,
    marginBottom: Spacing.sm,
  },
  prayerName: {
    fontSize: 18,
    fontWeight: '500',
  },
  prayerTime: {
    fontSize: 18,
    fontWeight: '500',
  },
});
