import React from 'react';
import { View, StyleSheet, Image, Platform, Linking } from 'react-native';

import { ThemedText } from '@/components/ThemedText';
import { Button } from '@/components/Button';
import { useTheme } from '@/hooks/useTheme';
import { Spacing } from '@/constants/theme';

interface PermissionPromptProps {
  title: string;
  description: string;
  onRequestPermission: () => void;
  isLoading?: boolean;
  showSettingsButton?: boolean;
}

export function PermissionPrompt({
  title,
  description,
  onRequestPermission,
  isLoading,
  showSettingsButton,
}: PermissionPromptProps) {
  const { theme } = useTheme();

  const handleOpenSettings = async () => {
    if (Platform.OS !== 'web') {
      try {
        await Linking.openSettings();
      } catch (error) {
        // Settings not available
      }
    }
  };

  return (
    <View style={styles.container}>
      <Image
        source={require('../../assets/images/permission-prompt.png')}
        style={styles.image}
        resizeMode="contain"
      />
      <ThemedText style={styles.title}>{title}</ThemedText>
      <ThemedText style={[styles.description, { color: theme.textSecondary }]}>
        {description}
      </ThemedText>
      {showSettingsButton && Platform.OS !== 'web' ? (
        <Button
          onPress={handleOpenSettings}
          style={[styles.button, { backgroundColor: theme.primary }]}
        >
          Open Settings
        </Button>
      ) : (
        <Button
          onPress={onRequestPermission}
          disabled={isLoading}
          style={[styles.button, { backgroundColor: theme.primary }]}
        >
          {isLoading ? 'Requesting...' : 'Grant Permission'}
        </Button>
      )}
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
    width: 160,
    height: 160,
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
