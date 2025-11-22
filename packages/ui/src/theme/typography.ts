/**
 * Sistema de tipografia adaptável
 * Design 7: Timeline & Narrative
 * Fontes: Georgia/Merriweather (storytelling serif) + System fonts (legibilidade)
 */

export type InterfaceMode = 'default' | 'simple' | 'caregiver';

export const typography = {
  // Modo Padrão (adultos tech-comfortable) - Narrative style
  default: {
    h1: {
      fontSize: 32,
      fontWeight: '600' as const,
      lineHeight: 42,
      fontFamily: 'Georgia, "Times New Roman", serif',
      letterSpacing: -0.5,
    },
    h2: {
      fontSize: 26,
      fontWeight: '600' as const,
      lineHeight: 36,
      fontFamily: 'Georgia, "Times New Roman", serif',
      letterSpacing: -0.3,
    },
    h3: {
      fontSize: 20,
      fontWeight: '500' as const,
      lineHeight: 30,
      fontFamily: 'Georgia, "Times New Roman", serif',
    },
    h4: {
      fontSize: 18,
      fontWeight: '500' as const,
      lineHeight: 26,
      fontFamily: 'Georgia, "Times New Roman", serif',
    },
    body: {
      fontSize: 16,
      fontWeight: '400' as const,
      lineHeight: 26,
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif',
    },
    bodySmall: {
      fontSize: 14,
      fontWeight: '400' as const,
      lineHeight: 22,
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif',
    },
    caption: {
      fontSize: 12,
      fontWeight: '400' as const,
      lineHeight: 18,
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif',
    },
    // Timeline-specific
    timeline: {
      timestamp: {
        fontSize: 13,
        fontWeight: '600' as const,
        lineHeight: 18,
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif',
        letterSpacing: 0.5,
      },
      event: {
        fontSize: 16,
        fontWeight: '500' as const,
        lineHeight: 24,
        fontFamily: 'Georgia, "Times New Roman", serif',
      },
    },
  },
  
  // Modo Simples (idosos/baixa literacia digital)
  simple: {
    h1: {
      fontSize: 36,
      fontWeight: '600' as const,
      lineHeight: 46,
      fontFamily: 'Georgia, "Times New Roman", serif',
      letterSpacing: -0.5,
    },
    h2: {
      fontSize: 30,
      fontWeight: '600' as const,
      lineHeight: 40,
      fontFamily: 'Georgia, "Times New Roman", serif',
      letterSpacing: -0.3,
    },
    h3: {
      fontSize: 24,
      fontWeight: '500' as const,
      lineHeight: 34,
      fontFamily: 'Georgia, "Times New Roman", serif',
    },
    h4: {
      fontSize: 20,
      fontWeight: '500' as const,
      lineHeight: 30,
      fontFamily: 'Georgia, "Times New Roman", serif',
    },
    body: {
      fontSize: 18,
      fontWeight: '400' as const,
      lineHeight: 30,
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif',
    },
    bodySmall: {
      fontSize: 16,
      fontWeight: '400' as const,
      lineHeight: 26,
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif',
    },
    caption: {
      fontSize: 14,
      fontWeight: '400' as const,
      lineHeight: 22,
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif',
    },
    timeline: {
      timestamp: {
        fontSize: 15,
        fontWeight: '600' as const,
        lineHeight: 22,
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif',
        letterSpacing: 0.5,
      },
      event: {
        fontSize: 18,
        fontWeight: '500' as const,
        lineHeight: 28,
        fontFamily: 'Georgia, "Times New Roman", serif',
      },
    },
  },
  
  // Modo Cuidador (densidade alta)
  caregiver: {
    h1: {
      fontSize: 28,
      fontWeight: '600' as const,
      lineHeight: 38,
      fontFamily: 'Georgia, "Times New Roman", serif',
      letterSpacing: -0.3,
    },
    h2: {
      fontSize: 22,
      fontWeight: '600' as const,
      lineHeight: 30,
      fontFamily: 'Georgia, "Times New Roman", serif',
      letterSpacing: -0.2,
    },
    h3: {
      fontSize: 18,
      fontWeight: '500' as const,
      lineHeight: 26,
      fontFamily: 'Georgia, "Times New Roman", serif',
    },
    h4: {
      fontSize: 16,
      fontWeight: '500' as const,
      lineHeight: 24,
      fontFamily: 'Georgia, "Times New Roman", serif',
    },
    body: {
      fontSize: 15,
      fontWeight: '400' as const,
      lineHeight: 24,
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif',
    },
    bodySmall: {
      fontSize: 13,
      fontWeight: '400' as const,
      lineHeight: 20,
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif',
    },
    caption: {
      fontSize: 11,
      fontWeight: '400' as const,
      lineHeight: 16,
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif',
    },
    timeline: {
      timestamp: {
        fontSize: 12,
        fontWeight: '600' as const,
        lineHeight: 16,
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif',
        letterSpacing: 0.5,
      },
      event: {
        fontSize: 15,
        fontWeight: '500' as const,
        lineHeight: 22,
        fontFamily: 'Georgia, "Times New Roman", serif',
      },
    },
  },
} as const;

export type Typography = typeof typography;

