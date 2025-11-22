import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { theme } from '@health-med/ui';
import { PeriodDoses } from '../hooks/useDailySchedule';
import { MedicationItem } from './MedicationItem';

interface PeriodSectionProps {
  period: PeriodDoses;
  onToggleDose: (doseId: string) => void;
  onPressDose?: (doseId: string) => void;
}

export const PeriodSection: React.FC<PeriodSectionProps> = ({
  period,
  onToggleDose,
  onPressDose,
}) => {
  const [expanded, setExpanded] = useState(true);

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.header}
        onPress={() => setExpanded(!expanded)}
        activeOpacity={0.7}
      >
        <View style={styles.headerLeft}>
          <Text style={styles.emoji}>{period.emoji}</Text>
          <View>
            <Text style={styles.periodLabel}>{period.periodLabel}</Text>
            <Text style={styles.progress}>
              {period.completed}/{period.total} tomadas
            </Text>
          </View>
        </View>
        <View style={styles.headerRight}>
          <View
            style={[
              styles.progressBar,
              {
                width: `${(period.completed / period.total) * 100}%`,
                backgroundColor:
                  period.completed === period.total
                    ? theme.colors.success
                    : period.completed > 0
                    ? theme.colors.warning
                    : theme.colors.border,
              },
            ]}
          />
          <Text style={styles.expandIcon}>{expanded ? '▼' : '▶'}</Text>
        </View>
      </TouchableOpacity>

      {expanded && (
        <View style={styles.doses}>
          {period.doses.map((dose) => (
            <MedicationItem
              key={dose.id}
              dose={dose}
              onToggle={() => onToggleDose(dose.id)}
              onPress={() => onPressDose?.(dose.id)}
            />
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: theme.spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: theme.spacing.md,
    backgroundColor: theme.colors.backgroundLight,
    borderRadius: theme.borderRadius.md,
    ...theme.shadows.sm,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  emoji: {
    fontSize: 24,
    marginRight: theme.spacing.md,
  },
  periodLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
  },
  progress: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  headerRight: {
    alignItems: 'flex-end',
    width: 100,
  },
  progressBar: {
    height: 4,
    borderRadius: 2,
    marginBottom: 4,
    width: '100%',
  },
  expandIcon: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  doses: {
    marginTop: theme.spacing.sm,
  },
});

