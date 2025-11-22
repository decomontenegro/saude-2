import { useMemo } from 'react';
import { getThemeForMode } from '@health-med/ui';
import { useTheme } from '../contexts/ThemeContext';
import { useInterfaceMode } from '../contexts/InterfaceModeContext';

/**
 * Hook that combines current color palette with interface mode
 * Returns a theme object with mode-aware typography and button sizes
 */
export const useThemedStyles = () => {
  const { colors } = useTheme();
  const { interfaceMode } = useInterfaceMode();

  const themedStyles = useMemo(() => {
    // Get mode-specific typography and button sizes
    const modeTheme = getThemeForMode(interfaceMode);

    return {
      // Combine palette colors with mode-aware styles
      colors,
      typography: modeTheme.typography,
      buttonSizes: modeTheme.buttonSizes,
      spacing: modeTheme.spacing,
      borderRadius: modeTheme.borderRadius,
      shadows: modeTheme.shadows,

      // Convenience flags
      interfaceMode,
      isDefault: interfaceMode === 'default',
      isSimple: interfaceMode === 'simple',
      isCaregiver: interfaceMode === 'caregiver',
    };
  }, [colors, interfaceMode]);

  return themedStyles;
};
