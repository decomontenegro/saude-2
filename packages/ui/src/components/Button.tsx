import React from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { theme, type InterfaceMode } from '../theme';

export interface ButtonProps {
  children: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  mode?: InterfaceMode;
  testID?: string;
  style?: ViewStyle;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  fullWidth = false,
  mode = 'default',
  testID,
  style,
}) => {
  const buttonSize = theme.buttonSizes[mode][size];
  const typography = theme.typography[mode];

  const containerStyle: ViewStyle[] = [
    styles.base,
    {
      height: buttonSize.height,
      paddingHorizontal: buttonSize.paddingHorizontal,
      borderRadius: theme.borderRadius.md,
    },
    fullWidth && styles.fullWidth,
    disabled && styles.disabled,
    style,
  ].filter(Boolean) as ViewStyle[];

  const textStyle: TextStyle[] = [
    {
      fontSize: typography.body.fontSize,
      fontWeight: '600' as const,
    },
  ];

  // Estilos por variante
  switch (variant) {
    case 'primary':
      containerStyle.push({
        backgroundColor: disabled ? theme.colors.border : theme.colors.primary,
      });
      textStyle.push({ color: theme.colors.textInverted });
      break;
    case 'secondary':
      containerStyle.push({
        backgroundColor: disabled ? theme.colors.borderLight : theme.colors.secondary,
      });
      textStyle.push({ color: theme.colors.text });
      break;
    case 'outline':
      containerStyle.push({
        backgroundColor: 'transparent',
        borderWidth: 2,
        borderColor: disabled ? theme.colors.border : theme.colors.primary,
      });
      textStyle.push({
        color: disabled ? theme.colors.textLight : theme.colors.primary,
      });
      break;
    case 'ghost':
      containerStyle.push({
        backgroundColor: 'transparent',
      });
      textStyle.push({
        color: disabled ? theme.colors.textLight : theme.colors.primary,
      });
      break;
  }

  return (
    <TouchableOpacity
      style={containerStyle}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
      testID={testID}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === 'outline' || variant === 'ghost' ? theme.colors.primary : theme.colors.textInverted}
        />
      ) : (
        <Text style={textStyle}>{children}</Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidth: {
    width: '100%',
  },
  disabled: {
    opacity: 0.5,
  },
});

