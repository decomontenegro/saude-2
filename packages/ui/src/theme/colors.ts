/**
 * Paleta de cores do Health Medication Manager
 * Design 7: Timeline & Narrative
 * História visual da jornada de saúde
 */

export const colors = {
  // Cores principais - Timeline & Narrative
  primary: '#6B7AA1', // Azul-acinzentado storytelling
  primaryLight: '#8B9ABF',
  primaryDark: '#4F5E83',

  secondary: '#E8E8E0', // Cinza claro natural
  secondaryLight: '#F5F5F0',
  secondaryDark: '#D0D0C8',

  accent: '#E8A87C', // Laranja pêssego (para highlights/momentos importantes)
  accentLight: '#F5C9A8',
  accentDark: '#D18A5A',

  // Estados
  success: '#7BA591', // Verde sálvia suave
  warning: '#E8A87C', // Laranja pêssego
  error: '#C66B6B', // Vermelho suavizado
  info: '#6B7AA1', // Primary

  // Backgrounds - Tom natural, papel envelhecido
  background: '#F5F5F0', // Off-white natural
  backgroundLight: '#FEFEFE',
  backgroundDark: '#E8E8E0',

  // Text - Profundo e legível para storytelling
  text: '#2C3E50', // Azul escuro profundo
  textSecondary: '#5A6C7D',
  textLight: '#8B9AA8',
  textInverted: '#FEFEFE',

  // UI Elements - Sutis e naturais
  border: '#D0D0C8',
  borderLight: '#E8E8E0',
  borderDark: '#A8A89E',

  // Gradiente temporal (manhã → tarde → noite)
  timeGradient: {
    morning: '#FFF4E0',    // Amarelo suave manhã
    afternoon: '#FFE8CC',  // Laranja claro tarde
    evening: '#E0D8F0',    // Lavanda entardecer
    night: '#D0D8E8',      // Azul claro noite
  },

  // Status específicos de medicação - Timeline style
  medication: {
    taken: '#7BA591',      // Verde sálvia - tomado
    pending: '#E8E8E0',    // Cinza natural - pendente
    delayed: '#E8A87C',    // Laranja pêssego - atrasado
    skipped: '#E8C8C8',    // Rosa claro - pulado
  },

  // Timeline dots e markers
  timeline: {
    dot: '#6B7AA1',        // Primary
    dotCompleted: '#7BA591', // Success
    dotMissed: '#C66B6B',  // Error
    line: '#D0D0C8',       // Border
  },

  // Modo escuro (para implementação futura)
  dark: {
    background: '#2C3E50',
    backgroundLight: '#34495E',
    text: '#FEFEFE',
    textSecondary: '#BDC3C7',
    border: '#4A5F7F',
  },
} as const;

export type Colors = typeof colors;

