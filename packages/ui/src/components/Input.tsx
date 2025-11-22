import React, { useState } from 'react';
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  TextInputProps,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { theme, type InterfaceMode } from '../theme';

export interface InputProps extends Omit<TextInputProps, 'style'> {
  label?: string;
  error?: string;
  helperText?: string;
  mode?: InterfaceMode;
  fullWidth?: boolean;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  helperText,
  mode = 'default',
  fullWidth = false,
  ...textInputProps
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const typography = theme.typography[mode];

  const containerStyle: ViewStyle[] = [
    styles.container,
    fullWidth && styles.fullWidth,
  ].filter(Boolean) as ViewStyle[];

  const inputContainerStyle: ViewStyle[] = [
    styles.inputContainer,
    {
      borderColor: error
        ? theme.colors.error
        : isFocused
        ? theme.colors.primary
        : theme.colors.border,
      borderRadius: theme.borderRadius.md,
      paddingHorizontal: theme.spacing.md,
    },
  ];

  const inputStyle: TextStyle = {
    fontSize: typography.body.fontSize,
    lineHeight: typography.body.lineHeight,
    color: theme.colors.text,
    fontFamily: typography.body.fontFamily,
  };

  const labelStyle: TextStyle = {
    fontSize: typography.bodySmall.fontSize,
    fontWeight: '600' as const,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  };

  const helperStyle: TextStyle = {
    fontSize: typography.caption.fontSize,
    color: error ? theme.colors.error : theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
  };

  return (
    <View style={containerStyle}>
      {label && <Text style={labelStyle}>{label}</Text>}
      <View style={inputContainerStyle}>
        <TextInput
          {...textInputProps}
          style={inputStyle}
          placeholderTextColor={theme.colors.textLight}
          onFocus={(e) => {
            setIsFocused(true);
            textInputProps.onFocus?.(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            textInputProps.onBlur?.(e);
          }}
        />
      </View>
      {(error || helperText) && (
        <Text style={helperStyle}>{error || helperText}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: theme.spacing.md,
  },
  fullWidth: {
    width: '100%',
  },
  inputContainer: {
    borderWidth: 1,
    minHeight: 48,
    justifyContent: 'center',
  },
});

