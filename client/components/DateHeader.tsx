import React from 'react';
import { View, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { Spacing } from '@/constants/theme';

interface DateHeaderProps {
  hijriDate: { day: number; month: string; year: number };
  gregorianDate: string;
}

export function DateHeader({ hijriDate, gregorianDate }: DateHeaderProps) {
  const { theme } = useTheme();

  return (
    <View style={styles.container}>
      <ThemedText style={[styles.hijriDate, { color: theme.primary }]}>
        {hijriDate.day} {hijriDate.month} {hijriDate.year} AH
      </ThemedText>
      <ThemedText style={[styles.gregorianDate, { color: theme.textSecondary }]}>
        {gregorianDate}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  hijriDate: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  gregorianDate: {
    fontSize: 14,
  },
});
