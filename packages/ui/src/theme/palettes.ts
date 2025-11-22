/**
 * Color Palettes for Health Medication Manager
 *
 * 5 different color themes inspired by PosMedico's customization
 * Users can choose their preferred palette for personalization
 */

export interface ColorPalette {
  id: string;
  name: string;
  description: string;
  colors: {
    // Cores principais
    primary: string;
    primaryLight: string;
    primaryDark: string;

    secondary: string;
    secondaryLight: string;
    secondaryDark: string;

    accent: string;
    accentLight: string;
    accentDark: string;

    // Estados
    success: string;
    warning: string;
    error: string;
    info: string;

    // Backgrounds
    background: string;
    backgroundLight: string;
    backgroundDark: string;

    // Text
    text: string;
    textSecondary: string;
    textLight: string;
    textInverted: string;

    // UI Elements
    border: string;
    borderLight: string;
    borderDark: string;

    // Gradiente temporal
    timeGradient: {
      morning: string;
      afternoon: string;
      evening: string;
      night: string;
    };

    // Status medicação
    medication: {
      taken: string;
      pending: string;
      delayed: string;
      skipped: string;
    };

    // Timeline
    timeline: {
      dot: string;
      dotCompleted: string;
      dotMissed: string;
      line: string;
    };

    // Dark mode (futuro)
    dark: {
      background: string;
      backgroundLight: string;
      text: string;
      textSecondary: string;
      border: string;
    };
  };
}

// Palette 1: SERENITY (Default - azul acinzentado storytelling)
export const serenityPalette: ColorPalette = {
  id: 'serenity',
  name: 'Serenity',
  description: 'Azul acinzentado calmo e profissional',
  colors: {
    primary: '#6B7AA1',
    primaryLight: '#8B9ABF',
    primaryDark: '#4F5E83',

    secondary: '#E8E8E0',
    secondaryLight: '#F5F5F0',
    secondaryDark: '#D0D0C8',

    accent: '#E8A87C',
    accentLight: '#F5C9A8',
    accentDark: '#D18A5A',

    success: '#7BA591',
    warning: '#E8A87C',
    error: '#C66B6B',
    info: '#6B7AA1',

    background: '#F5F5F0',
    backgroundLight: '#FEFEFE',
    backgroundDark: '#E8E8E0',

    text: '#2C3E50',
    textSecondary: '#5A6C7D',
    textLight: '#8B9AA8',
    textInverted: '#FEFEFE',

    border: '#D0D0C8',
    borderLight: '#E8E8E0',
    borderDark: '#A8A89E',

    timeGradient: {
      morning: '#FFF4E0',
      afternoon: '#FFE8CC',
      evening: '#E0D8F0',
      night: '#D0D8E8',
    },

    medication: {
      taken: '#7BA591',
      pending: '#E8E8E0',
      delayed: '#E8A87C',
      skipped: '#E8C8C8',
    },

    timeline: {
      dot: '#6B7AA1',
      dotCompleted: '#7BA591',
      dotMissed: '#C66B6B',
      line: '#D0D0C8',
    },

    dark: {
      background: '#2C3E50',
      backgroundLight: '#34495E',
      text: '#FEFEFE',
      textSecondary: '#BDC3C7',
      border: '#4A5F7F',
    },
  },
};

// Palette 2: NATURE (Verde natural e revitalizante)
export const naturePalette: ColorPalette = {
  id: 'nature',
  name: 'Nature',
  description: 'Verde natural inspirado na natureza',
  colors: {
    primary: '#5C8A6D',
    primaryLight: '#7FAA8E',
    primaryDark: '#3D6B52',

    secondary: '#E8EEE5',
    secondaryLight: '#F5F8F4',
    secondaryDark: '#D0D8CC',

    accent: '#A8D5BA',
    accentLight: '#C4E5D0',
    accentDark: '#8ABE9F',

    success: '#5C8A6D',
    warning: '#E8B85C',
    error: '#C66B6B',
    info: '#5C8A6D',

    background: '#F5F8F4',
    backgroundLight: '#FEFEFE',
    backgroundDark: '#E8EEE5',

    text: '#2C3E34',
    textSecondary: '#5A6C60',
    textLight: '#8B9A92',
    textInverted: '#FEFEFE',

    border: '#D0D8CC',
    borderLight: '#E8EEE5',
    borderDark: '#A8B8A0',

    timeGradient: {
      morning: '#F0F8E8',
      afternoon: '#E8F4D8',
      evening: '#D8E8D0',
      night: '#C8D8C8',
    },

    medication: {
      taken: '#5C8A6D',
      pending: '#E8EEE5',
      delayed: '#E8B85C',
      skipped: '#E8C8C8',
    },

    timeline: {
      dot: '#5C8A6D',
      dotCompleted: '#A8D5BA',
      dotMissed: '#C66B6B',
      line: '#D0D8CC',
    },

    dark: {
      background: '#2C3E34',
      backgroundLight: '#34 4E42',
      text: '#FEFEFE',
      textSecondary: '#BDC7C0',
      border: '#4A5F50',
    },
  },
};

// Palette 3: OCEAN (Azul vibrante e energizante)
export const oceanPalette: ColorPalette = {
  id: 'ocean',
  name: 'Ocean',
  description: 'Azul oceano vibrante e refrescante',
  colors: {
    primary: '#3B82F6',
    primaryLight: '#60A5FA',
    primaryDark: '#2563EB',

    secondary: '#E0F2FE',
    secondaryLight: '#F0F9FF',
    secondaryDark: '#BAE6FD',

    accent: '#38BDF8',
    accentLight: '#7DD3FC',
    accentDark: '#0EA5E9',

    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#3B82F6',

    background: '#F8FAFC',
    backgroundLight: '#FFFFFF',
    backgroundDark: '#E0F2FE',

    text: '#0F172A',
    textSecondary: '#475569',
    textLight: '#94A3B8',
    textInverted: '#FFFFFF',

    border: '#CBD5E1',
    borderLight: '#E2E8F0',
    borderDark: '#94A3B8',

    timeGradient: {
      morning: '#FEF3C7',
      afternoon: '#FED7AA',
      evening: '#DDD6FE',
      night: '#DBEAFE',
    },

    medication: {
      taken: '#10B981',
      pending: '#E0F2FE',
      delayed: '#F59E0B',
      skipped: '#FEE2E2',
    },

    timeline: {
      dot: '#3B82F6',
      dotCompleted: '#10B981',
      dotMissed: '#EF4444',
      line: '#CBD5E1',
    },

    dark: {
      background: '#0F172A',
      backgroundLight: '#1E293B',
      text: '#F8FAFC',
      textSecondary: '#CBD5E1',
      border: '#475569',
    },
  },
};

// Palette 4: SUNSET (Laranja quente e acolhedor)
export const sunsetPalette: ColorPalette = {
  id: 'sunset',
  name: 'Sunset',
  description: 'Laranja pôr do sol quente e acolhedor',
  colors: {
    primary: '#F97316',
    primaryLight: '#FB923C',
    primaryDark: '#EA580C',

    secondary: '#FFF7ED',
    secondaryLight: '#FFFBF5',
    secondaryDark: '#FFEDD5',

    accent: '#FBBF24',
    accentLight: '#FCD34D',
    accentDark: '#F59E0B',

    success: '#10B981',
    warning: '#FBBF24',
    error: '#EF4444',
    info: '#F97316',

    background: '#FFFBF5',
    backgroundLight: '#FFFFFF',
    backgroundDark: '#FFF7ED',

    text: '#1C1917',
    textSecondary: '#57534E',
    textLight: '#A8A29E',
    textInverted: '#FFFFFF',

    border: '#E7E5E4',
    borderLight: '#F5F5F4',
    borderDark: '#D6D3D1',

    timeGradient: {
      morning: '#FEF3C7',
      afternoon: '#FED7AA',
      evening: '#FECACA',
      night: '#E0E7FF',
    },

    medication: {
      taken: '#10B981',
      pending: '#FFF7ED',
      delayed: '#FBBF24',
      skipped: '#FEE2E2',
    },

    timeline: {
      dot: '#F97316',
      dotCompleted: '#10B981',
      dotMissed: '#EF4444',
      line: '#E7E5E4',
    },

    dark: {
      background: '#1C1917',
      backgroundLight: '#292524',
      text: '#FAFAF9',
      textSecondary: '#D6D3D1',
      border: '#57534E',
    },
  },
};

// Palette 5: LAVENDER (Roxo calmo e sofisticado)
export const lavenderPalette: ColorPalette = {
  id: 'lavender',
  name: 'Lavender',
  description: 'Lavanda calma e sofisticada',
  colors: {
    primary: '#8B5CF6',
    primaryLight: '#A78BFA',
    primaryDark: '#7C3AED',

    secondary: '#F5F3FF',
    secondaryLight: '#FAFAF9',
    secondaryDark: '#EDE9FE',

    accent: '#C084FC',
    accentLight: '#D8B4FE',
    accentDark: '#A855F7',

    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#8B5CF6',

    background: '#FAFAF9',
    backgroundLight: '#FFFFFF',
    backgroundDark: '#F5F3FF',

    text: '#1E1B4B',
    textSecondary: '#4C1D95',
    textLight: '#A78BFA',
    textInverted: '#FFFFFF',

    border: '#E9D5FF',
    borderLight: '#F5F3FF',
    borderDark: '#C4B5FD',

    timeGradient: {
      morning: '#FEF3C7',
      afternoon: '#FED7AA',
      evening: '#E9D5FF',
      night: '#DDD6FE',
    },

    medication: {
      taken: '#10B981',
      pending: '#F5F3FF',
      delayed: '#F59E0B',
      skipped: '#FEE2E2',
    },

    timeline: {
      dot: '#8B5CF6',
      dotCompleted: '#10B981',
      dotMissed: '#EF4444',
      line: '#E9D5FF',
    },

    dark: {
      background: '#1E1B4B',
      backgroundLight: '#312E81',
      text: '#FAF5FF',
      textSecondary: '#C4B5FD',
      border: '#6366F1',
    },
  },
};

// Array de todas as paletas
export const ALL_PALETTES: ColorPalette[] = [
  serenityPalette,
  naturePalette,
  oceanPalette,
  sunsetPalette,
  lavenderPalette,
];

// Helper para obter paleta por ID
export const getPaletteById = (id: string): ColorPalette => {
  return ALL_PALETTES.find(p => p.id === id) || serenityPalette;
};
