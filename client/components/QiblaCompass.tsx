import React from 'react';
import { View, StyleSheet, Image, Platform } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';

import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { Spacing } from '@/constants/theme';

interface QiblaCompassProps {
  qiblaOffset: number;
  qiblaDirection: number;
  distanceToMecca: number;
}

export function QiblaCompass({ qiblaOffset, qiblaDirection, distanceToMecca }: QiblaCompassProps) {
  const { theme } = useTheme();

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      {
        rotate: withSpring(`${-qiblaOffset}deg`, {
          damping: 20,
          stiffness: 100,
        }),
      },
    ],
  }));

  const formattedDistance = distanceToMecca > 0
    ? `${Math.round(distanceToMecca).toLocaleString()} km to Mecca`
    : 'Calculating distance...';

  const formattedDirection = `${Math.round(qiblaDirection)}° from North`;

  return (
    <View style={styles.container}>
      <View style={styles.compassWrapper}>
        <Animated.View style={[styles.compassContainer, animatedStyle]}>
          <Image
            source={require('../../assets/images/qibla-compass.png')}
            style={styles.compassImage}
            resizeMode="contain"
          />
          <View style={[styles.qiblaIndicator, { backgroundColor: theme.primary }]}>
            <Feather name="navigation" size={20} color="#FFFFFF" />
          </View>
        </Animated.View>
      </View>

      <View style={styles.infoContainer}>
        <ThemedText style={[styles.distance, { color: theme.primary }]}>
          {formattedDistance}
        </ThemedText>
        <ThemedText style={[styles.direction, { color: theme.textSecondary }]}>
          {formattedDirection}
        </ThemedText>
      </View>

      <View style={[styles.instructionBox, { backgroundColor: theme.backgroundSecondary }]}>
        <Feather name="compass" size={20} color={theme.textSecondary} />
        <ThemedText style={[styles.instruction, { color: theme.textSecondary }]}>
          {Platform.OS === 'web' 
            ? 'Compass requires a mobile device with sensors'
            : 'Point your device north to align the compass'
          }
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  compassWrapper: {
    width: 280,
    height: 280,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing['3xl'],
  },
  compassContainer: {
    width: 260,
    height: 260,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compassImage: {
    width: 260,
    height: 260,
  },
  qiblaIndicator: {
    position: 'absolute',
    top: -10,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  infoContainer: {
    alignItems: 'center',
    marginBottom: Spacing['2xl'],
  },
  distance: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  direction: {
    fontSize: 16,
  },
  instructionBox: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: 12,
  },
  instruction: {
    fontSize: 14,
    marginLeft: Spacing.sm,
  },
});
