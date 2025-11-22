import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { theme } from '@health-med/ui';

export interface AchievementBadgeProps {
  emoji: string;
  title: string;
  description: string;
  unlocked: boolean;
  date?: Date;
  size?: 'small' | 'medium' | 'large';
}

export function AchievementBadge({
  emoji,
  title,
  description,
  unlocked,
  date,
  size = 'medium',
}: AchievementBadgeProps) {
  const sizeStyles = {
    small: styles.small,
    medium: styles.medium,
    large: styles.large,
  };

  const emojiSizes = {
    small: 32,
    medium: 48,
    large: 64,
  };

  return (
    <View style={[styles.container, sizeStyles[size], !unlocked && styles.locked]}>
      <View style={[styles.badge, !unlocked && styles.badgeLocked]}>
        <Text style={[styles.emoji, { fontSize: emojiSizes[size] }]}>
          {unlocked ? emoji : '🔒'}
        </Text>
      </View>
      <Text style={[styles.title, !unlocked && styles.textLocked]} numberOfLines={1}>
        {unlocked ? title : '???'}
      </Text>
      <Text style={[styles.description, !unlocked && styles.textLocked]} numberOfLines={2}>
        {unlocked ? description : 'Continue progredindo para desbloquear'}
      </Text>
      {unlocked && date && (
        <Text style={styles.date}>
          {date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: theme.colors.backgroundLight,
  },
  small: {
    width: 100,
  },
  medium: {
    width: 140,
  },
  large: {
    width: 180,
  },
  locked: {
    opacity: 0.5,
  },
  badge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: theme.colors.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
    borderWidth: 3,
    borderColor: theme.colors.primary,
  },
  badgeLocked: {
    backgroundColor: theme.colors.border + '40',
    borderColor: theme.colors.border,
  },
  emoji: {
    fontSize: 48,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: 4,
  },
  description: {
    fontSize: 11,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 14,
  },
  textLocked: {
    color: theme.colors.textSecondary,
  },
  date: {
    fontSize: 10,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
  },
});
