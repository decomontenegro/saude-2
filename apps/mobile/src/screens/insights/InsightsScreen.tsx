import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
  Share,
  Alert,
} from 'react-native';
import { theme } from '@health-med/ui';
import { trpc } from '../../lib/trpc';
import { ProgressRing } from '../../components/ProgressRing';
import { LineChart } from '../../components/LineChart';
import { AdvancedCharts } from '../../components/AdvancedCharts';

const { width: screenWidth } = Dimensions.get('window');

type Period = 'week' | 'month';

export function InsightsScreen() {
  const [period, setPeriod] = useState<Period>('week');
  const days = period === 'week' ? 7 : 30;

  const { data: stats, isLoading: statsLoading } = trpc.user.getStats.useQuery();
  const { data: insights, isLoading: insightsLoading } = trpc.medicationLog.getInsights.useQuery({
    days,
  });
  const generateReport = trpc.user.generateReport.useQuery({ days });

  const isLoading = statsLoading || insightsLoading;

  const handleShareReport = async () => {
    if (!generateReport.data) {
      Alert.alert('Erro', 'Não foi possível gerar o relatório');
      return;
    }

    try {
      await Share.share({
        message: generateReport.data.report,
        title: 'Relatório de Medicamentos - Health Med',
      });
    } catch (error) {
      console.error('Error sharing report:', error);
      Alert.alert('Erro', 'Não foi possível compartilhar o relatório');
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={styles.loadingText}>Carregando insights...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const renderPeriodSelector = () => (
    <View style={styles.periodSelector}>
      <TouchableOpacity
        style={[styles.periodButton, period === 'week' && styles.periodButtonActive]}
        onPress={() => setPeriod('week')}
      >
        <Text style={[styles.periodButtonText, period === 'week' && styles.periodButtonTextActive]}>
          7 dias
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.periodButton, period === 'month' && styles.periodButtonActive]}
        onPress={() => setPeriod('month')}
      >
        <Text style={[styles.periodButtonText, period === 'month' && styles.periodButtonTextActive]}>
          30 dias
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.titleRow}>
        <Text style={styles.title}>📊 Seus Insights</Text>
        <TouchableOpacity style={styles.shareButton} onPress={handleShareReport}>
          <Text style={styles.shareEmoji}>📤</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.headerCards}>
        <View style={styles.headerCard}>
          <ProgressRing
            progress={stats?.adherenceRate || 0}
            size={100}
            strokeWidth={10}
            showLabel={false}
          />
          <Text style={styles.headerCardValue}>{stats?.adherenceRate || 0}%</Text>
          <Text style={styles.headerCardLabel}>Adesão (7 dias)</Text>
        </View>
        <View style={styles.headerCard}>
          <Text style={styles.streakEmoji}>🔥</Text>
          <Text style={styles.headerCardValue}>{stats?.currentStreak || 0}</Text>
          <Text style={styles.headerCardLabel}>Dias seguidos</Text>
          <Text style={styles.headerCardSubtext}>
            Recorde: {stats?.longestStreak || 0} dias
          </Text>
        </View>
      </View>
    </View>
  );

  const renderDailyChart = () => {
    if (!insights?.dailyAdherence || insights.dailyAdherence.length === 0) {
      return (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>📈 Tendência de Adesão</Text>
          <Text style={styles.emptyText}>Sem dados para este período</Text>
        </View>
      );
    }

    // Transform data for LineChart
    const chartData = insights.dailyAdherence.map((day) => {
      const date = new Date(day.date);
      const label = date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
      return {
        label,
        value: day.rate,
      };
    });

    return (
      <View style={styles.card}>
        <Text style={styles.cardTitle}>📈 Tendência de Adesão</Text>
        <Text style={styles.chartSubtitle}>Taxa de adesão diária ao longo do tempo</Text>
        <LineChart
          data={chartData}
          width={screenWidth - theme.spacing.md * 4}
          height={220}
          showDots={true}
          showLabels={true}
          color={theme.colors.primary}
          fillArea={true}
        />
      </View>
    );
  };

  const renderMedicationAdherence = () => {
    if (!insights?.medicationAdherence || insights.medicationAdherence.length === 0) {
      return null;
    }

    return (
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Adesão por Medicamento</Text>
        {insights.medicationAdherence.map((med, index) => (
          <View key={index} style={styles.medicationItem}>
            <View style={styles.medicationInfo}>
              <Text style={styles.medicationName}>{med.name}</Text>
              <Text style={styles.medicationStats}>
                {med.taken}/{med.total} doses
              </Text>
            </View>
            <View style={styles.medicationProgress}>
              <View style={styles.progressBarBackground}>
                <View
                  style={[
                    styles.progressBarFill,
                    {
                      width: `${med.adherenceRate}%`,
                      backgroundColor:
                        med.adherenceRate === 100
                          ? theme.colors.success
                          : med.adherenceRate >= 75
                          ? theme.colors.primary
                          : med.adherenceRate >= 50
                          ? theme.colors.warning
                          : theme.colors.error,
                    },
                  ]}
                />
              </View>
              <Text style={styles.medicationRate}>{med.adherenceRate}%</Text>
            </View>
          </View>
        ))}
      </View>
    );
  };

  const renderTimePatterns = () => {
    if (!insights?.timePatterns || insights.timePatterns.length === 0) {
      return null;
    }

    const periodEmojis: Record<string, string> = {
      morning: '🌅',
      afternoon: '☀️',
      evening: '🌆',
      night: '🌙',
    };

    const periodLabels: Record<string, string> = {
      morning: 'Manhã',
      afternoon: 'Tarde',
      evening: 'Noite',
      night: 'Madrugada',
    };

    return (
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Adesão por Período do Dia</Text>
        <View style={styles.timeGrid}>
          {insights.timePatterns.map((pattern, index) => (
            <View key={index} style={styles.timeCard}>
              <Text style={styles.timeEmoji}>{periodEmojis[pattern.period]}</Text>
              <Text style={styles.timePeriod}>{periodLabels[pattern.period]}</Text>
              <Text style={styles.timeRate}>{pattern.adherenceRate}%</Text>
              <Text style={styles.timeStats}>
                {pattern.taken}/{pattern.total}
              </Text>
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderRecentMissed = () => {
    if (!insights?.recentMissed || insights.recentMissed.length === 0) {
      return (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Doses Recentes Perdidas</Text>
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🎉</Text>
            <Text style={styles.emptyText}>Nenhuma dose perdida!</Text>
            <Text style={styles.emptySubtext}>Continue assim!</Text>
          </View>
        </View>
      );
    }

    return (
      <View style={styles.card}>
        <Text style={styles.cardTitle}>⚠️ Doses Recentes Perdidas</Text>
        {insights.recentMissed.map((missed, index) => {
          const date = new Date(missed.scheduledTime);
          const timeStr = date.toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit',
          });
          const dateStr = date.toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: 'short',
          });

          return (
            <View key={index} style={styles.missedItem}>
              <View style={styles.missedDot} />
              <View style={styles.missedInfo}>
                <Text style={styles.missedMedication}>{missed.medicationName}</Text>
                <Text style={styles.missedTime}>
                  {dateStr} às {timeStr}
                </Text>
              </View>
              <View
                style={[
                  styles.missedBadge,
                  missed.status === 'skipped'
                    ? styles.missedBadgeSkipped
                    : styles.missedBadgePending,
                ]}
              >
                <Text style={styles.missedBadgeText}>
                  {missed.status === 'skipped' ? 'Pulado' : 'Pendente'}
                </Text>
              </View>
            </View>
          );
        })}
      </View>
    );
  };

  const renderMoodSummary = () => {
    if (!insights?.avgMood) {
      return null;
    }

    const moodEmojis = ['😢', '😕', '😊', '😄'];
    const moodLabels = ['Ruim', 'Regular', 'Bom', 'Ótimo'];
    const moodIndex = Math.min(Math.ceil(insights.avgMood) - 1, 3);

    return (
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Como Você Tem Se Sentido</Text>
        <View style={styles.moodContainer}>
          <Text style={styles.moodEmoji}>{moodEmojis[moodIndex]}</Text>
          <Text style={styles.moodLabel}>{moodLabels[moodIndex]}</Text>
          <Text style={styles.moodValue}>Média: {insights.avgMood.toFixed(1)}/4</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        {renderHeader()}
        {renderPeriodSelector()}

        {/* Advanced Charts Dashboard */}
        <View style={styles.advancedChartsContainer}>
          <AdvancedCharts width={screenWidth - theme.spacing.md * 4} />
        </View>

        {renderDailyChart()}
        {renderMedicationAdherence()}
        {renderTimePatterns()}
        {renderMoodSummary()}
        {renderRecentMissed()}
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
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: theme.colors.text,
  },
  shareButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...theme.shadows.md,
  },
  shareEmoji: {
    fontSize: 24,
  },
  headerCards: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  headerCard: {
    flex: 1,
    backgroundColor: theme.colors.backgroundLight,
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    alignItems: 'center',
    ...theme.shadows.md,
  },
  streakEmoji: {
    fontSize: 48,
    marginBottom: theme.spacing.sm,
  },
  headerCardValue: {
    fontSize: 32,
    fontWeight: '700',
    color: theme.colors.primary,
    marginTop: theme.spacing.sm,
  },
  headerCardLabel: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
  headerCardSubtext: {
    fontSize: 10,
    color: theme.colors.textSecondary,
    marginTop: 4,
  },
  periodSelector: {
    flexDirection: 'row',
    backgroundColor: theme.colors.backgroundLight,
    borderRadius: theme.borderRadius.md,
    padding: 4,
    marginBottom: theme.spacing.lg,
  },
  periodButton: {
    flex: 1,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.sm,
    alignItems: 'center',
  },
  periodButtonActive: {
    backgroundColor: theme.colors.primary,
  },
  periodButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.textSecondary,
  },
  periodButtonTextActive: {
    color: '#FFFFFF',
  },
  card: {
    backgroundColor: theme.colors.backgroundLight,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md,
    ...theme.shadows.sm,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  chartSubtitle: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.md,
  },
  medicationItem: {
    marginBottom: theme.spacing.md,
  },
  medicationInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
  },
  medicationName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
  },
  medicationStats: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  medicationProgress: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  progressBarBackground: {
    flex: 1,
    height: 8,
    backgroundColor: theme.colors.border,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  medicationRate: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
    minWidth: 40,
    textAlign: 'right',
  },
  timeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  timeCard: {
    width: '48%',
    backgroundColor: theme.colors.background,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
  },
  timeEmoji: {
    fontSize: 32,
    marginBottom: theme.spacing.xs,
  },
  timePeriod: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 4,
  },
  timeRate: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  timeStats: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  missedItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  missedDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.colors.error,
    marginRight: theme.spacing.sm,
  },
  missedInfo: {
    flex: 1,
  },
  missedMedication: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
  },
  missedTime: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  missedBadge: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.sm,
  },
  missedBadgeSkipped: {
    backgroundColor: theme.colors.error + '20',
  },
  missedBadgePending: {
    backgroundColor: theme.colors.warning + '20',
  },
  missedBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: theme.colors.text,
  },
  moodContainer: {
    alignItems: 'center',
    paddingVertical: theme.spacing.lg,
  },
  moodEmoji: {
    fontSize: 64,
    marginBottom: theme.spacing.sm,
  },
  moodLabel: {
    fontSize: 20,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  moodValue: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: theme.spacing.xl,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: theme.spacing.sm,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  emptySubtext: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  advancedChartsContainer: {
    marginBottom: theme.spacing.lg,
  },
});
