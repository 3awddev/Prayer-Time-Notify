import React from 'react';
import { View, StyleSheet, Pressable, Switch } from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { Spacing } from '@/constants/theme';

interface SettingsRowProps {
  icon?: keyof typeof Feather.glyphMap;
  label: string;
  value?: string;
  onPress?: () => void;
  isSwitch?: boolean;
  switchValue?: boolean;
  onSwitchChange?: (value: boolean) => void;
  showChevron?: boolean;
  isLast?: boolean;
}

export function SettingsRow({
  icon,
  label,
  value,
  onPress,
  isSwitch,
  switchValue,
  onSwitchChange,
  showChevron = true,
  isLast = false,
}: SettingsRowProps) {
  const { theme } = useTheme();

  const handlePress = () => {
    if (onPress) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onPress();
    }
  };

  const handleSwitchChange = (val: boolean) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSwitchChange?.(val);
  };

  const content = (
    <View style={[styles.container, !isLast && { borderBottomWidth: 1, borderBottomColor: theme.border }]}>
      <View style={styles.leftSection}>
        {icon ? (
          <View style={[styles.iconContainer, { backgroundColor: theme.primary + '15' }]}>
            <Feather name={icon} size={18} color={theme.primary} />
          </View>
        ) : null}
        <ThemedText style={styles.label}>{label}</ThemedText>
      </View>
      <View style={styles.rightSection}>
        {isSwitch ? (
          <Switch
            value={switchValue}
            onValueChange={handleSwitchChange}
            trackColor={{ false: theme.backgroundTertiary, true: theme.primary }}
            thumbColor="#FFFFFF"
          />
        ) : (
          <>
            {value ? (
              <ThemedText style={[styles.value, { color: theme.textSecondary }]}>
                {value}
              </ThemedText>
            ) : null}
            {showChevron && onPress ? (
              <Feather name="chevron-right" size={20} color={theme.textSecondary} />
            ) : null}
          </>
        )}
      </View>
    </View>
  );

  if (onPress && !isSwitch) {
    return (
      <Pressable
        onPress={handlePress}
        style={({ pressed }) => [
          { opacity: pressed ? 0.7 : 1 },
        ]}
      >
        {content}
      </Pressable>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    minHeight: 52,
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  label: {
    fontSize: 16,
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  value: {
    fontSize: 16,
    marginRight: Spacing.xs,
  },
});
