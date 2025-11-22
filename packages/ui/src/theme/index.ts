export * from './colors';
export * from './spacing';
export * from './typography';
export * from '../utils/accessibility';

import { colors } from './colors';
import { spacing } from './spacing';
import { typography, type InterfaceMode } from './typography';

export const theme = {
  colors,
  spacing,
  typography,
  
  // Tamanhos de botões por modo
  buttonSizes: {
    default: {
      small: { height: 36, paddingHorizontal: 16 },
      medium: { height: 44, paddingHorizontal: 24 },
      large: { height: 52, paddingHorizontal: 32 },
    },
    simple: {
      small: { height: 44, paddingHorizontal: 20 },
      medium: { height: 52, paddingHorizontal: 28 },
      large: { height: 64, paddingHorizontal: 36 },
    },
    caregiver: {
      small: { height: 32, paddingHorizontal: 12 },
      medium: { height: 40, paddingHorizontal: 20 },
      large: { height: 48, paddingHorizontal: 28 },
    },
  },
  
  // Border radius
  borderRadius: {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    full: 9999,
  },
  
  // Shadows (para React Native)
  shadows: {
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 1,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    lg: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 8,
      elevation: 5,
    },
  },
} as const;

export type Theme = typeof theme;

// Helper para obter tema baseado no modo
export const getThemeForMode = (mode: InterfaceMode = 'default') => ({
  ...theme,
  typography: typography[mode],
  buttonSizes: theme.buttonSizes[mode],
});

