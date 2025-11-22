import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { theme } from '@health-med/ui';
import { trpc } from '../../lib/trpc';
import { AchievementBadge } from '../../components/AchievementBadge';

interface Achievement {
  id: string;
  type: string;
  emoji: string;
  title: string;
  description: string;
  requirement: string;
}

const ALL_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first_medication',
    type: 'first_medication',
    emoji: '🎯',
    title: 'Primeiro Passo',
    description: 'Adicionou seu primeiro medicamento',
    requirement: 'Adicione um medicamento',
  },
  {
    id: 'streak_7',
    type: 'streak_7',
    emoji: '🔥',
    title: '1 Semana',
    description: '7 dias consecutivos de adesão perfeita',
    requirement: 'Complete 7 dias seguidos',
  },
  {
    id: 'streak_30',
    type: 'streak_30',
    emoji: '⭐',
    title: '1 Mês',
    description: '30 dias consecutivos de adesão perfeita',
    requirement: 'Complete 30 dias seguidos',
  },
  {
    id: 'streak_100',
    type: 'streak_100',
    emoji: '👑',
    title: '100 Dias',
    description: '100 dias consecutivos de adesão perfeita',
    requirement: 'Complete 100 dias seguidos',
  },
  {
    id: 'perfect_week',
    type: 'perfect_week',
    emoji: '💯',
    title: 'Semana Perfeita',
    description: 'Adesão de 100% por uma semana',
    requirement: '100% de adesão por 7 dias',
  },
  {
    id: 'perfect_month',
    type: 'perfect_month',
    emoji: '🏆',
    title: 'Mês Impecável',
    description: 'Adesão de 100% por um mês inteiro',
    requirement: '100% de adesão por 30 dias',
  },
  {
    id: 'early_bird',
    type: 'early_bird',
    emoji: '🌅',
    title: 'Madrugador',
    description: 'Tomou 30 medicamentos antes das 8h',
    requirement: 'Tome 30 doses antes das 8h',
  },
  {
    id: 'night_owl',
    type: 'night_owl',
    emoji: '🦉',
    title: 'Coruja da Noite',
    description: 'Tomou 30 medicamentos após as 22h',
    requirement: 'Tome 30 doses após as 22h',
  },
  {
    id: 'mood_tracker',
    type: 'mood_tracker',
    emoji: '😊',
    title: 'Autoconhecimento',
    description: 'Registrou humor em 50 doses',
    requirement: 'Registre humor 50 vezes',
  },
  {
    id: 'note_taker',
    type: 'note_taker',
    emoji: '📝',
    title: 'Observador',
    description: 'Adicionou notas em 25 doses',
    requirement: 'Adicione notas 25 vezes',
  },
  {
    id: 'scanner_pro',
    type: 'scanner_pro',
    emoji: '📸',
    title: 'Scanner Pro',
    description: 'Escaneou 10 receitas com OCR',
    requirement: 'Escaneie 10 receitas',
  },
  {
    id: 'ai_buddy',
    type: 'ai_buddy',
    emoji: '🤖',
    title: 'Amigo da IA',
    description: 'Usou o assistente IA 20 vezes',
    requirement: 'Use o assistente 20 vezes',
  },
];

export function AchievementsScreen() {
  const { data: userAchievements, isLoading } = trpc.user.getAchievements.useQuery();
  const { data: stats } = trpc.user.getStats.useQuery();

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={styles.loadingText}>Carregando conquistas...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const unlockedTypes = new Set(userAchievements?.map((a: any) => a.type) || []);
  const unlockedCount = unlockedTypes.size;
  const totalCount = ALL_ACHIEVEMENTS.length;
  const progress = Math.round((unlockedCount / totalCount) * 100);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>🏆 Suas Conquistas</Text>
          <View style={styles.progressCard}>
            <Text style={styles.progressText}>
              {unlockedCount}/{totalCount}
            </Text>
            <Text style={styles.progressLabel}>Conquistas desbloqueadas</Text>
            <View style={styles.progressBarBackground}>
              <View
                style={[
                  styles.progressBarFill,
                  {
                    width: `${progress}%`,
                    backgroundColor:
                      progress === 100
                        ? theme.colors.success
                        : progress >= 50
                        ? theme.colors.primary
                        : theme.colors.warning,
                  },
                ]}
              />
            </View>
            <Text style={styles.progressPercentage}>{progress}% completado</Text>
          </View>
        </View>

        {/* Achievements Grid */}
        <View style={styles.grid}>
          {ALL_ACHIEVEMENTS.map((achievement) => {
            const unlocked = unlockedTypes.has(achievement.type);
            const userAchievement = userAchievements?.find((a: any) => a.type === achievement.type);

            return (
              <AchievementBadge
                key={achievement.id}
                emoji={achievement.emoji}
                title={achievement.title}
                description={achievement.description}
                unlocked={unlocked}
                date={userAchievement?.unlockedAt ? new Date(userAchievement.unlockedAt) : undefined}
                size="medium"
              />
            );
          })}
        </View>

        {/* Motivational Message */}
        {unlockedCount === 0 && (
          <View style={styles.motivationCard}>
            <Text style={styles.motivationEmoji}>🎯</Text>
            <Text style={styles.motivationTitle}>Comece sua jornada!</Text>
            <Text style={styles.motivationText}>
              Adicione seu primeiro medicamento e comece a desbloquear conquistas incríveis!
            </Text>
          </View>
        )}

        {unlockedCount > 0 && unlockedCount < totalCount && (
          <View style={styles.motivationCard}>
            <Text style={styles.motivationEmoji}>💪</Text>
            <Text style={styles.motivationTitle}>Continue assim!</Text>
            <Text style={styles.motivationText}>
              Você já desbloqueou {unlockedCount} de {totalCount} conquistas. Continue cuidando da sua
              saúde!
            </Text>
          </View>
        )}

        {unlockedCount === totalCount && (
          <View style={styles.motivationCard}>
            <Text style={styles.motivationEmoji}>🎉</Text>
            <Text style={styles.motivationTitle}>Parabéns, Campeão!</Text>
            <Text style={styles.motivationText}>
              Você desbloqueou TODAS as conquistas! Você é um exemplo de dedicação à saúde!
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: theme.spacing.md,
    fontSize: 16,
    color: theme.colors.textSecondary,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: theme.spacing.md,
    paddingBottom: theme.spacing.xl,
  },
  header: {
    marginBottom: theme.spacing.lg,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  progressCard: {
    backgroundColor: theme.colors.backgroundLight,
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    alignItems: 'center',
    ...theme.shadows.md,
  },
  progressText: {
    fontSize: 40,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  progressLabel: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginTop: 4,
    marginBottom: theme.spacing.md,
  },
  progressBarBackground: {
    width: '100%',
    height: 12,
    backgroundColor: theme.colors.border,
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 6,
  },
  progressPercentage: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
    marginTop: theme.spacing.sm,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  motivationCard: {
    backgroundColor: theme.colors.primaryLight,
    padding: theme.spacing.xl,
    borderRadius: theme.borderRadius.lg,
    alignItems: 'center',
    ...theme.shadows.sm,
  },
  motivationEmoji: {
    fontSize: 64,
    marginBottom: theme.spacing.md,
  },
  motivationTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
    textAlign: 'center',
  },
  motivationText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
});
