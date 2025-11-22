import React from 'react';
import { View, Text, StyleSheet, TextStyle } from 'react-native';
import { theme, type InterfaceMode } from '../theme';
import { Button } from './Button';

export interface EmptyStateProps {
  title: string;
  description?: string;
  emoji?: string;
  actionLabel?: string;
  onAction?: () => void;
  mode?: InterfaceMode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  emoji = '📋',
  actionLabel,
  onAction,
  mode = 'default',
}) => {
  const typography = theme.typography[mode];

  const titleStyle: TextStyle = {
    fontSize: typography.h3.fontSize,
    fontWeight: typography.h3.fontWeight,
    lineHeight: typography.h3.lineHeight,
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: theme.spacing.sm,
  };

  const descriptionStyle: TextStyle = {
    fontSize: typography.body.fontSize,
    lineHeight: typography.body.lineHeight,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: theme.spacing.lg,
  };

  const emojiStyle: TextStyle = {
    fontSize: mode === 'simple' ? 64 : 48,
    textAlign: 'center',
    marginBottom: theme.spacing.md,
  };

  return (
    <View style={styles.container}>
      <Text style={emojiStyle}>{emoji}</Text>
      <Text style={titleStyle}>{title}</Text>
      {description && <Text style={descriptionStyle}>{description}</Text>}
      {actionLabel && onAction && (
        <Button onPress={onAction} mode={mode}>
          {actionLabel}
        </Button>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.xl,
  },
});

