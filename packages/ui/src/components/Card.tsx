import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { theme } from '../theme';

export interface CardProps {
  children: React.ReactNode;
  variant?: 'default' | 'elevated' | 'outlined';
  padding?: keyof typeof theme.spacing;
  style?: ViewStyle;
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  padding = 'md',
  style,
}) => {
  const containerStyle: ViewStyle[] = [
    styles.base,
    {
      padding: theme.spacing[padding],
      borderRadius: theme.borderRadius.lg,
    },
  ];

  switch (variant) {
    case 'elevated':
      containerStyle.push(styles.elevated, theme.shadows.md);
      break;
    case 'outlined':
      containerStyle.push(styles.outlined);
      break;
    default:
      containerStyle.push(styles.default);
      break;
  }

  if (style) {
    containerStyle.push(style);
  }

  return <View style={containerStyle}>{children}</View>;
};

const styles = StyleSheet.create({
  base: {
    backgroundColor: theme.colors.backgroundLight,
  },
  default: {
    backgroundColor: theme.colors.backgroundLight,
  },
  elevated: {
    backgroundColor: theme.colors.backgroundLight,
  },
  outlined: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
});

