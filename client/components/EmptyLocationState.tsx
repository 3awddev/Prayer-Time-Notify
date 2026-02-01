import React from 'react';
import { View, StyleSheet, Image } from 'react-native';

import { ThemedText } from '@/components/ThemedText';
import { Button } from '@/components/Button';
import { useTheme } from '@/hooks/useTheme';
import { Spacing } from '@/constants/theme';

interface EmptyLocationStateProps {
  onSetLocation: () => void;
  isLoading?: boolean;
}

export function EmptyLocationState({ onSetLocation, isLoading }: EmptyLocationStateProps) {
  const { theme } = useTheme();

  return (
    <View style={styles.container}>
      <Image
        source={require('../../assets/images/empty-location.png')}
        style={styles.image}
        resizeMode="contain"
      />
      <ThemedText style={styles.title}>Set Your Location</ThemedText>
      <ThemedText style={[styles.description, { color: theme.textSecondary }]}>
        We need your location to calculate accurate prayer times for your area.
      </ThemedText>
      <Button
        onPress={onSetLocation}
        disabled={isLoading}
        style={[styles.button, { backgroundColor: theme.primary }]}
      >
        {isLoading ? 'Getting Location...' : 'Enable Location'}
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing['2xl'],
  },
  image: {
    width: 180,
    height: 180,
    marginBottom: Spacing['2xl'],
    opacity: 0.9,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    marginBottom: Spacing.md,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: Spacing['2xl'],
    lineHeight: 24,
  },
  button: {
    width: '100%',
    maxWidth: 280,
  },
});
