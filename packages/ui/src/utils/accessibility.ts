/**
 * Accessibility utilities for WCAG compliance
 * Provides helpers for minimum touch targets, contrast checking, and accessible labels
 */

import { InterfaceMode } from '../theme/typography';

/**
 * Minimum touch target sizes (in pixels) based on WCAG 2.1 AAA standards
 * AAA requires 44x44 minimum, but we exceed this for Simple mode
 */
export const TOUCH_TARGET_SIZES = {
  default: {
    minimum: 44, // WCAG 2.1 AAA standard
    comfortable: 48,
    large: 56,
  },
  simple: {
    minimum: 48, // Exceed standards for elderly users
    comfortable: 56,
    large: 64,
  },
  caregiver: {
    minimum: 40, // Slightly smaller for density
    comfortable: 44,
    large: 52,
  },
} as const;

/**
 * Get minimum touch target size for interface mode
 */
export const getMinTouchTarget = (mode: InterfaceMode): number => {
  return TOUCH_TARGET_SIZES[mode].minimum;
};

/**
 * Calculate contrast ratio between two colors (WCAG 2.1 formula)
 * @param foreground - Foreground color (hex)
 * @param background - Background color (hex)
 * @returns Contrast ratio (1-21)
 */
export const getContrastRatio = (foreground: string, background: string): number => {
  const getLuminance = (color: string): number => {
    // Remove # if present
    const hex = color.replace('#', '');

    // Parse RGB
    const r = parseInt(hex.substring(0, 2), 16) / 255;
    const g = parseInt(hex.substring(2, 4), 16) / 255;
    const b = parseInt(hex.substring(4, 6), 16) / 255;

    // Apply sRGB gamma correction
    const toLinear = (val: number) =>
      val <= 0.03928 ? val / 12.92 : Math.pow((val + 0.055) / 1.055, 2.4);

    const rLinear = toLinear(r);
    const gLinear = toLinear(g);
    const bLinear = toLinear(b);

    // Calculate relative luminance
    return 0.2126 * rLinear + 0.7152 * gLinear + 0.0722 * bLinear;
  };

  const lum1 = getLuminance(foreground);
  const lum2 = getLuminance(background);

  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);

  return (lighter + 0.05) / (darker + 0.05);
};

/**
 * Check if color combination meets WCAG contrast requirements
 * @param foreground - Foreground color (hex)
 * @param background - Background color (hex)
 * @param level - WCAG conformance level ('AA' | 'AAA')
 * @param size - Text size category ('normal' | 'large')
 * @returns Whether contrast meets requirements
 */
export const meetsContrastRequirements = (
  foreground: string,
  background: string,
  level: 'AA' | 'AAA' = 'AA',
  size: 'normal' | 'large' = 'normal'
): boolean => {
  const ratio = getContrastRatio(foreground, background);

  // WCAG 2.1 requirements
  if (level === 'AAA') {
    return size === 'large' ? ratio >= 4.5 : ratio >= 7;
  }

  // AA requirements
  return size === 'large' ? ratio >= 3 : ratio >= 4.5;
};

/**
 * Spacing multipliers for different interface modes
 * Simple mode uses more generous spacing
 */
export const SPACING_MULTIPLIERS = {
  default: 1.0,
  simple: 1.25,   // 25% more spacing
  caregiver: 0.85, // 15% less spacing for density
} as const;

/**
 * Get spacing value adjusted for interface mode
 */
export const getAdjustedSpacing = (baseSpacing: number, mode: InterfaceMode): number => {
  return Math.round(baseSpacing * SPACING_MULTIPLIERS[mode]);
};

/**
 * Icon size recommendations for different modes
 */
export const ICON_SIZES = {
  default: {
    small: 16,
    medium: 20,
    large: 24,
    xlarge: 32,
  },
  simple: {
    small: 20,
    medium: 24,
    large: 28,
    xlarge: 36,
  },
  caregiver: {
    small: 14,
    medium: 18,
    large: 22,
    xlarge: 28,
  },
} as const;

/**
 * Get icon size for interface mode
 */
export const getIconSize = (
  size: 'small' | 'medium' | 'large' | 'xlarge',
  mode: InterfaceMode
): number => {
  return ICON_SIZES[mode][size];
};

/**
 * Accessibility label helpers
 */
export const a11yLabels = {
  /**
   * Generate accessible label for medication dose
   */
  medicationDose: (name: string, dosage: string, time: string) =>
    `${name}, ${dosage}, próxima dose às ${time}`,

  /**
   * Generate accessible label for adherence rate
   */
  adherenceRate: (rate: number) =>
    `Taxa de adesão: ${rate} por cento. ${
      rate >= 90 ? 'Excelente' : rate >= 70 ? 'Bom' : 'Precisa melhorar'
    }`,

  /**
   * Generate accessible label for medication status
   */
  medicationStatus: (status: 'taken' | 'pending' | 'skipped' | 'delayed') => {
    const labels = {
      taken: 'Tomado',
      pending: 'Pendente',
      skipped: 'Pulado',
      delayed: 'Atrasado',
    };
    return labels[status];
  },
};

/**
 * Animation duration adjustments for accessibility
 * Users with motion sensitivity may need reduced motion
 */
export const ANIMATION_DURATIONS = {
  default: {
    fast: 200,
    medium: 300,
    slow: 500,
  },
  reduced: {
    fast: 100,
    medium: 150,
    slow: 200,
  },
} as const;
