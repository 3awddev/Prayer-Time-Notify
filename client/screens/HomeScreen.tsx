import React, { useState, useCallback, useEffect } from 'react';
import { View, ScrollView, RefreshControl, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useHeaderHeight } from '@react-navigation/elements';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { useFocusEffect } from '@react-navigation/native';

import { ThemedText } from '@/components/ThemedText';
import { PrayerTimeCard } from '@/components/PrayerTimeCard';
import { CountdownCard } from '@/components/CountdownCard';
import { DateHeader } from '@/components/DateHeader';
import { EmptyLocationState } from '@/components/EmptyLocationState';
import { LoadingState } from '@/components/LoadingState';
import { useTheme } from '@/hooks/useTheme';
import { usePrayerTimes } from '@/hooks/usePrayerTimes';
import { Spacing } from '@/constants/theme';
import { formatTime } from '@/lib/prayer-times';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();

  const {
    prayerTimes,
    nextPrayer,
    countdown,
    hijriDate,
    gregorianDate,
    isLoading,
    hasLocation,
    refresh,
    requestLocation,
  } = usePrayerTimes();

  const [refreshing, setRefreshing] = useState(false);

  // Refresh data when screen is focused (e.g., after selecting location)
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }, [refresh]);

  const mainPrayers = prayerTimes.filter(p => p.name !== 'Sunrise');

  if (isLoading && !hasLocation) {
    return (
      <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
        <View style={{ paddingTop: headerHeight + Spacing.xl }}>
          <LoadingState />
        </View>
      </View>
    );
  }

  if (!hasLocation) {
    return (
      <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
        <EmptyLocationState
          onSetLocation={requestLocation}
          isLoading={isLoading}
        />
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.xl,
        paddingBottom: tabBarHeight + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={theme.primary}
          colors={[theme.primary]}
        />
      }
    >
      <DateHeader hijriDate={hijriDate} gregorianDate={gregorianDate} />
      
      {nextPrayer ? (
        <CountdownCard
          prayerName={nextPrayer.name}
          countdown={countdown}
          prayerTime={formatTime(nextPrayer.time)}
        />
      ) : null}
      
      <ThemedText style={[styles.sectionTitle, { color: theme.textSecondary }]}>
        TODAY'S PRAYERS
      </ThemedText>

      {mainPrayers.map((prayer) => {
        const now = new Date();
        const isPast = prayer.time < now;
        const isNext = nextPrayer?.name === prayer.name;

        return (
          <PrayerTimeCard
            key={prayer.name}
            prayer={prayer}
            isNext={isNext}
            isPast={isPast}
          />
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 1.5,
    marginBottom: Spacing.md,
    marginTop: Spacing.sm,
  },
});
