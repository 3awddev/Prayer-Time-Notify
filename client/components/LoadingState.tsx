import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';

import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';

interface LoadingStateProps {
  count?: number;
}

function SkeletonItem({ delay }: { delay: number }) {
  const { theme } = useTheme();
  const opacity = useSharedValue(0.3);

  useEffect(() => {
    opacity.value = withRepeat(
      withTiming(1, {
        duration: 1000,
        easing: Easing.inOut(Easing.ease),
      }),
      -1,
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        styles.skeletonItem,
        { backgroundColor: theme.backgroundSecondary },
        animatedStyle,
      ]}
    >
      <View style={[styles.skeletonLeft, { backgroundColor: theme.backgroundTertiary }]} />
      <View style={[styles.skeletonRight, { backgroundColor: theme.backgroundTertiary }]} />
    </Animated.View>
  );
}

export function LoadingState({ count = 5 }: LoadingStateProps) {
  const { theme } = useTheme();

  return (
    <View style={styles.container}>
      <View style={[styles.countdownSkeleton, { backgroundColor: theme.backgroundSecondary }]}>
        <View style={[styles.countdownLine1, { backgroundColor: theme.backgroundTertiary }]} />
        <View style={[styles.countdownLine2, { backgroundColor: theme.backgroundTertiary }]} />
        <View style={[styles.countdownLine3, { backgroundColor: theme.backgroundTertiary }]} />
      </View>
      {Array.from({ length: count }).map((_, index) => (
        <SkeletonItem key={index} delay={index * 100} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.lg,
  },
  countdownSkeleton: {
    height: 180,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.xl,
    padding: Spacing['2xl'],
    alignItems: 'center',
    justifyContent: 'center',
  },
  countdownLine1: {
    width: 80,
    height: 14,
    borderRadius: 7,
    marginBottom: Spacing.md,
  },
  countdownLine2: {
    width: 120,
    height: 24,
    borderRadius: 12,
    marginBottom: Spacing.md,
  },
  countdownLine3: {
    width: 160,
    height: 40,
    borderRadius: 20,
  },
  skeletonItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 60,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
    paddingHorizontal: Spacing.xl,
  },
  skeletonLeft: {
    width: 80,
    height: 20,
    borderRadius: 10,
  },
  skeletonRight: {
    width: 60,
    height: 20,
    borderRadius: 10,
  },
});
