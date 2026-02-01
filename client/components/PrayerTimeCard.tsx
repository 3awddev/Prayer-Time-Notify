import React from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  WithSpringConfig,
} from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';
import { PrayerTime } from '@/lib/prayer-times';

interface PrayerTimeCardProps {
  prayer: PrayerTime;
  isNext: boolean;
  isPast: boolean;
  onPress?: () => void;
}

const springConfig: WithSpringConfig = {
  damping: 15,
  mass: 0.3,
  stiffness: 150,
  overshootClamping: true,
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function PrayerTimeCard({ prayer, isNext, isPast, onPress }: PrayerTimeCardProps) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.98, springConfig);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, springConfig);
  };

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress?.();
  };

  const getBackgroundColor = () => {
    if (isNext) return theme.primary;
    if (isPast) return theme.backgroundSecondary;
    return theme.backgroundDefault;
  };

  const getTextColor = () => {
    if (isNext) return '#FFFFFF';
    if (isPast) return theme.textSecondary;
    return theme.text;
  };

  return (
    <AnimatedPressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.container,
        { backgroundColor: getBackgroundColor() },
        animatedStyle,
      ]}
    >
      <View style={styles.leftSection}>
        {isPast ? (
          <View style={[styles.checkmark, { backgroundColor: theme.success + '20' }]}>
            <Feather name="check" size={16} color={theme.success} />
          </View>
        ) : isNext ? (
          <View style={[styles.indicator, { backgroundColor: theme.accent }]} />
        ) : null}
        <ThemedText
          style={[
            styles.prayerName,
            { 
              color: getTextColor(),
              fontFamily: 'PlayfairDisplay_400Regular',
            },
          ]}
        >
          {prayer.name}
        </ThemedText>
      </View>
      <ThemedText
        style={[
          styles.prayerTime,
          { color: getTextColor() },
        ]}
      >
        {prayer.displayTime}
      </ThemedText>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkmark: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: Spacing.md,
  },
  prayerName: {
    fontSize: 20,
    fontWeight: '400',
  },
  prayerTime: {
    fontSize: 18,
    fontWeight: '500',
  },
});
