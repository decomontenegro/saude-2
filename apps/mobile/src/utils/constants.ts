/**
 * Constantes do aplicativo
 */

// Limites do plano Free
export const FREE_PLAN_LIMITS = {
  MAX_MEDICATIONS: 8,
  MAX_CAREGIVERS: 1,
  MAX_OCR_PER_MONTH: 3,
  HISTORY_DAYS: 60,
} as const;

// Limites do plano Premium
export const PREMIUM_PLAN_LIMITS = {
  MAX_MEDICATIONS: Infinity,
  MAX_CAREGIVERS: 3,
  MAX_OCR_PER_MONTH: Infinity,
  HISTORY_DAYS: Infinity,
} as const;

// Períodos do dia
export const DAY_PERIODS = {
  MORNING: { start: 6, end: 12, label: 'Manhã', emoji: '☀️' },
  AFTERNOON: { start: 12, end: 18, label: 'Tarde', emoji: '🌤️' },
  EVENING: { start: 18, end: 23, label: 'Noite', emoji: '🌙' },
  NIGHT: { start: 23, end: 6, label: 'Madrugada', emoji: '🌜' },
} as const;

// Configurações de notificação
export const NOTIFICATION_SETTINGS = {
  DEFAULT_MINUTES_BEFORE: 15,
  DELAYED_NOTIFICATION_MINUTES: 30,
  STREAK_DAYS: [7, 30, 100],
} as const;

// Mensagens motivacionais
export const MOTIVATIONAL_MESSAGES = [
  'Você está criando um hábito! 🌱',
  'Continue assim! 💙',
  'Semana perfeita! 🎯',
  'Você está cuidando bem de você! ✨',
  'Parabéns pela dedicação! 🎉',
  'Cada dia importa! 💪',
  'Você está no caminho certo! 🌟',
  'Continue cuidando da sua saúde! 💚',
] as const;

// Mensagens de celebração de streak
export const STREAK_MESSAGES: Record<number, string> = {
  7: '7 dias seguidos cuidando da sua saúde! 🌱',
  30: '1 mês de cuidado. Continue assim! 💙',
  100: '100 dias! Você é incrível! 🎉',
} as const;

// Vias de administração comuns
export const ADMINISTRATION_ROUTES = [
  'Oral',
  'Tópico',
  'Injetável',
  'Nasal',
  'Oftálmico',
  'Otológico',
  'Retal',
  'Vaginal',
  'Sublingual',
  'Inalação',
] as const;

// Frequências de medicamentos
export const FREQUENCY_TYPES = [
  { value: 'daily', label: 'Diária' },
  { value: 'specific_days', label: 'Dias específicos' },
  { value: 'interval_hours', label: 'Intervalo de horas' },
  { value: 'as_needed', label: 'Quando necessário' },
] as const;

// Tipos de duração
export const DURATION_TYPES = [
  { value: 'continuous', label: 'Contínuo' },
  { value: 'days', label: 'Por X dias' },
  { value: 'until_date', label: 'Até data específica' },
] as const;

