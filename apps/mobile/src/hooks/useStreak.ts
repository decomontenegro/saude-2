import { useQuery } from '@tanstack/react-query';
import { trpc } from '../lib/trpc';
import { STREAK_MESSAGES } from '../utils/constants';

export function useStreak() {
  const { data: stats } = trpc.user.getStats.useQuery();

  const currentStreak = stats?.currentStreak || 0;
  const longestStreak = stats?.longestStreak || 0;

  const getStreakMessage = (): string | null => {
    if (currentStreak === 0) return null;
    
    // Mensagem especial para marcos
    if (STREAK_MESSAGES[currentStreak as keyof typeof STREAK_MESSAGES]) {
      return STREAK_MESSAGES[currentStreak as keyof typeof STREAK_MESSAGES];
    }

    // Mensagem genérica
    if (currentStreak >= 7) {
      return `${currentStreak} dias seguidos! Continue assim! 💙`;
    }

    return null;
  };

  const shouldShowCelebration = (): boolean => {
    return currentStreak > 0 && (currentStreak === 7 || currentStreak === 30 || currentStreak === 100);
  };

  return {
    currentStreak,
    longestStreak,
    streakMessage: getStreakMessage(),
    shouldShowCelebration: shouldShowCelebration(),
  };
}

