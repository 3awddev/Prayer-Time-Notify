import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useHeaderHeight } from '@react-navigation/elements';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';

import { QiblaCompass } from '@/components/QiblaCompass';
import { PermissionPrompt } from '@/components/PermissionPrompt';
import { LoadingState } from '@/components/LoadingState';
import { useTheme } from '@/hooks/useTheme';
import { useQibla } from '@/hooks/useQibla';
import { Spacing } from '@/constants/theme';

export default function QiblaScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();

  const {
    qiblaDirection,
    qiblaOffset,
    distanceToMecca,
    location,
    isLoading,
    error,
    hasPermission,
    requestPermission,
  } = useQibla();

  if (isLoading) {
    return (
      <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
        <View style={{ paddingTop: headerHeight + Spacing.xl }}>
          <LoadingState count={0} />
        </View>
      </View>
    );
  }

  if (!location) {
    return (
      <View
        style={[
          styles.container,
          {
            backgroundColor: theme.backgroundRoot,
            paddingTop: headerHeight + Spacing.xl,
            paddingBottom: tabBarHeight + Spacing.xl,
          },
        ]}
      >
        <PermissionPrompt
          title="Location Required"
          description="We need your location to calculate the Qibla direction from your current position."
          onRequestPermission={requestPermission}
          isLoading={isLoading}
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
          paddingTop: headerHeight + Spacing.xl,
          paddingBottom: tabBarHeight + Spacing.xl,
        },
      ]}
    >
      <QiblaCompass
        qiblaOffset={qiblaOffset}
        qiblaDirection={qiblaDirection}
        distanceToMecca={distanceToMecca}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
