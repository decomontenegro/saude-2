import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { theme } from '@health-med/ui';

interface HintBannerProps {
  emoji?: string;
  title: string;
  message: string;
  onDismiss?: () => void;
  type?: 'info' | 'tip' | 'success';
}

export function HintBanner({
  emoji = '💡',
  title,
  message,
  onDismiss,
  type = 'tip',
}: HintBannerProps) {
  const backgroundColor =
    type === 'success'
      ? theme.colors.success + '20'
      : type === 'info'
      ? theme.colors.primary + '20'
      : theme.colors.warning + '20';

  const borderColor =
    type === 'success'
      ? theme.colors.success
      : type === 'info'
      ? theme.colors.primary
      : theme.colors.warning;

  return (
    <View style={[styles.container, { backgroundColor, borderColor }]}>
      <View style={styles.content}>
        <Text style={styles.emoji}>{emoji}</Text>
        <View style={styles.textContent}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>
        </View>
      </View>
      {onDismiss && (
        <TouchableOpacity onPress={onDismiss} style={styles.dismissButton}>
          <Text style={styles.dismissText}>✕</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    marginBottom: theme.spacing.md,
    ...theme.shadows.sm,
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  emoji: {
    fontSize: 24,
    marginRight: theme.spacing.sm,
  },
  textContent: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 4,
  },
  message: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    lineHeight: 18,
  },
  dismissButton: {
    padding: theme.spacing.xs,
    marginLeft: theme.spacing.sm,
  },
  dismissText: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    fontWeight: '600',
  },
});
