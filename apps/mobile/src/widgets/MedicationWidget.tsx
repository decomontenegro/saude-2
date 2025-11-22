/**
 * Medication Widget
 * Home screen widget showing today's medications
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { theme } from '@health-med/ui';

export interface MedicationWidgetData {
  nextMedication?: {
    name: string;
    time: string;
    dosage: string;
  };
  todayStats: {
    total: number;
    taken: number;
    pending: number;
  };
  streak: number;
}

interface MedicationWidgetProps {
  data: MedicationWidgetData;
  size: 'small' | 'medium' | 'large';
}

/**
 * Small widget - Shows next medication only
 */
const SmallWidget: React.FC<{ data: MedicationWidgetData }> = ({ data }) => {
  const { nextMedication, todayStats } = data;

  return (
    <View style={[styles.container, styles.smallContainer]}>
      <View style={styles.header}>
        <Text style={styles.emoji}>💊</Text>
        <Text style={styles.appName}>Health Med</Text>
      </View>

      {nextMedication ? (
        <View style={styles.nextMedication}>
          <Text style={styles.time}>{nextMedication.time}</Text>
          <Text style={styles.medicationName} numberOfLines={1}>
            {nextMedication.name}
          </Text>
          <Text style={styles.dosage} numberOfLines={1}>
            {nextMedication.dosage}
          </Text>
        </View>
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>✅</Text>
          <Text style={styles.emptyText}>Tudo feito!</Text>
        </View>
      )}

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          {todayStats.taken}/{todayStats.total} hoje
        </Text>
      </View>
    </View>
  );
};

/**
 * Medium widget - Shows next medication + stats
 */
const MediumWidget: React.FC<{ data: MedicationWidgetData }> = ({ data }) => {
  const { nextMedication, todayStats, streak } = data;

  return (
    <View style={[styles.container, styles.mediumContainer]}>
      <View style={styles.header}>
        <View>
          <Text style={styles.emoji}>💊</Text>
          <Text style={styles.appName}>Health Med</Text>
        </View>
        <View style={styles.streakBadge}>
          <Text style={styles.streakEmoji}>🔥</Text>
          <Text style={styles.streakText}>{streak}</Text>
        </View>
      </View>

      {nextMedication ? (
        <View style={styles.nextMedicationLarge}>
          <Text style={styles.label}>Próxima dose</Text>
          <Text style={styles.timeLarge}>{nextMedication.time}</Text>
          <Text style={styles.medicationNameLarge} numberOfLines={2}>
            {nextMedication.name}
          </Text>
          <Text style={styles.dosageLarge}>{nextMedication.dosage}</Text>
        </View>
      ) : (
        <View style={styles.emptyStateLarge}>
          <Text style={styles.emptyEmojiLarge}>✅</Text>
          <Text style={styles.emptyTextLarge}>Todas as doses tomadas!</Text>
        </View>
      )}

      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{todayStats.taken}</Text>
          <Text style={styles.statLabel}>Tomadas</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{todayStats.pending}</Text>
          <Text style={styles.statLabel}>Pendentes</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{todayStats.total}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
      </View>
    </View>
  );
};

/**
 * Large widget - Shows today's schedule
 */
const LargeWidget: React.FC<{ data: MedicationWidgetData }> = ({ data }) => {
  const { todayStats, streak } = data;

  // Mock schedule data - in real implementation, this would come from props
  const schedule = [
    { time: '08:00', name: 'Losartana 50mg', status: 'taken' },
    { time: '12:00', name: 'Metformina 850mg', status: 'taken' },
    { time: '14:00', name: 'Atorvastatina 20mg', status: 'pending' },
    { time: '20:00', name: 'Losartana 50mg', status: 'pending' },
  ];

  return (
    <View style={[styles.container, styles.largeContainer]}>
      <View style={styles.headerLarge}>
        <View>
          <Text style={styles.emojiLarge}>💊</Text>
          <Text style={styles.appNameLarge}>Medicações de Hoje</Text>
        </View>
        <View style={styles.streakBadgeLarge}>
          <Text style={styles.streakEmojiLarge}>🔥</Text>
          <Text style={styles.streakTextLarge}>{streak} dias</Text>
        </View>
      </View>

      <View style={styles.scheduleList}>
        {schedule.map((item, index) => (
          <View key={index} style={styles.scheduleItem}>
            <View
              style={[
                styles.scheduleStatus,
                item.status === 'taken' ? styles.statusTaken : styles.statusPending,
              ]}
            />
            <Text style={styles.scheduleTime}>{item.time}</Text>
            <Text style={styles.scheduleName} numberOfLines={1}>
              {item.name}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.progressBar}>
        <View
          style={[
            styles.progressFill,
            { width: `${(todayStats.taken / todayStats.total) * 100}%` },
          ]}
        />
      </View>
      <Text style={styles.progressText}>
        {todayStats.taken} de {todayStats.total} doses tomadas
      </Text>
    </View>
  );
};

/**
 * Main widget component
 */
export const MedicationWidget: React.FC<MedicationWidgetProps> = ({ data, size }) => {
  switch (size) {
    case 'small':
      return <SmallWidget data={data} />;
    case 'medium':
      return <MediumWidget data={data} />;
    case 'large':
      return <LargeWidget data={data} />;
    default:
      return <SmallWidget data={data} />;
  }
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.backgroundLight,
    borderRadius: 16,
    padding: 16,
  },
  smallContainer: {
    width: 155,
    height: 155,
  },
  mediumContainer: {
    width: 329,
    height: 155,
  },
  largeContainer: {
    width: 329,
    height: 345,
  },

  // Header styles
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  emoji: {
    fontSize: 20,
  },
  appName: {
    fontSize: 10,
    fontWeight: '600',
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  streakEmoji: {
    fontSize: 14,
    marginRight: 4,
  },
  streakText: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.colors.text,
  },

  // Next medication (small)
  nextMedication: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  time: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.primary,
    marginBottom: 4,
  },
  medicationName: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: 2,
  },
  dosage: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },

  // Next medication (large)
  nextMedicationLarge: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    color: theme.colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  timeLarge: {
    fontSize: 32,
    fontWeight: '700',
    color: theme.colors.primary,
    marginBottom: 6,
  },
  medicationNameLarge: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 4,
  },
  dosageLarge: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },

  // Empty state
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyEmoji: {
    fontSize: 32,
    marginBottom: 4,
  },
  emptyText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.textSecondary,
  },
  emptyStateLarge: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyEmojiLarge: {
    fontSize: 48,
    marginBottom: 8,
  },
  emptyTextLarge: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.textSecondary,
  },

  // Footer
  footer: {
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    paddingTop: 8,
  },
  footerText: {
    fontSize: 11,
    fontWeight: '600',
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },

  // Stats row
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.primary,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: theme.colors.textSecondary,
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: theme.colors.border,
  },

  // Large widget header
  headerLarge: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  emojiLarge: {
    fontSize: 24,
    marginBottom: 4,
  },
  appNameLarge: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.text,
  },
  streakBadgeLarge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
  },
  streakEmojiLarge: {
    fontSize: 16,
    marginRight: 4,
  },
  streakTextLarge: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.text,
  },

  // Schedule list
  scheduleList: {
    flex: 1,
    gap: 8,
  },
  scheduleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    borderRadius: 10,
    padding: 12,
  },
  scheduleStatus: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 12,
  },
  statusTaken: {
    backgroundColor: theme.colors.success,
  },
  statusPending: {
    backgroundColor: theme.colors.border,
  },
  scheduleTime: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.text,
    marginRight: 12,
    width: 48,
  },
  scheduleName: {
    fontSize: 14,
    color: theme.colors.text,
    flex: 1,
  },

  // Progress bar
  progressBar: {
    height: 6,
    backgroundColor: theme.colors.border,
    borderRadius: 3,
    marginTop: 16,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: theme.colors.success,
    borderRadius: 3,
  },
  progressText: {
    fontSize: 11,
    fontWeight: '600',
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginTop: 6,
  },
});
