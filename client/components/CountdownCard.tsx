import React from 'react';
import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';

interface CountdownCardProps {
  prayerName: string;
  countdown: string;
  prayerTime: string;
}

export function CountdownCard({ prayerName, countdown, prayerTime }: CountdownCardProps) {
  const { theme, isDark } = useTheme();

  const gradientColors = isDark
    ? ['#1A3A35', '#0D2520'] as const
    : ['#006B5E', '#00483E'] as const;

  return (
    <LinearGradient
      colors={gradientColors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <View style={styles.content}>
        <ThemedText style={styles.label}>Next Prayer</ThemedText>
        <ThemedText 
          style={[
            styles.prayerName,
            { fontFamily: 'PlayfairDisplay_400Regular' },
          ]}
        >
          {prayerName}
        </ThemedText>
        <ThemedText style={styles.countdown}>{countdown}</ThemedText>
        <ThemedText style={styles.prayerTime}>at {prayerTime}</ThemedText>
      </View>
      <View style={[styles.accent, { backgroundColor: theme.accent }]} />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: BorderRadius.lg,
    padding: Spacing['2xl'],
    marginBottom: Spacing.xl,
    overflow: 'hidden',
    position: 'relative',
  },
  content: {
    alignItems: 'center',
  },
  label: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: Spacing.xs,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  prayerName: {
    fontSize: 28,
    fontWeight: '400',
    color: '#FFFFFF',
    marginBottom: Spacing.sm,
  },
  countdown: {
    fontSize: 48,
    fontWeight: '300',
    color: '#FFFFFF',
    marginBottom: Spacing.xs,
  },
  prayerTime: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  accent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 4,
  },
});
