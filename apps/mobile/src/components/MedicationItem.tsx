import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Checkbox } from '@health-med/ui';
import { theme } from '@health-med/ui';
import { ScheduledDose } from '../hooks/useDailySchedule';
import { formatTime, getMoodEmoji, getStatusColor } from '../utils/formatters';

interface MedicationItemProps {
  dose: ScheduledDose;
  onToggle: () => void;
  onPress?: () => void;
}

export const MedicationItem: React.FC<MedicationItemProps> = ({ dose, onToggle, onPress }) => {
  const isTaken = dose.status === 'taken';
  const isDelayed = dose.status === 'delayed' || (dose.status === 'pending' && new Date() > dose.scheduledTime);

  return (
    <TouchableOpacity
      style={[
        styles.container,
        {
          backgroundColor: isTaken ? getStatusColor('taken') : getStatusColor(dose.status),
          borderLeftWidth: 4,
          borderLeftColor: isDelayed ? theme.colors.warning : theme.colors.primary,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.content}>
        <View style={styles.left}>
          <Checkbox checked={isTaken} onChange={onToggle} size={24} />
          <View style={styles.info}>
            <Text style={styles.name}>{dose.medicationName}</Text>
            <Text style={styles.dosage}>{dose.dosage}</Text>
            <View style={styles.meta}>
              <Text style={styles.time}>{formatTime(dose.scheduledTime)}</Text>
              {isTaken && dose.takenAt && (
                <Text style={styles.takenAt}>
                  Tomado às {formatTime(dose.takenAt)}
                </Text>
              )}
              {isDelayed && !isTaken && (
                <Text style={styles.delayed}>⚠️ Atrasado</Text>
              )}
              {dose.mood && (
                <Text style={styles.mood}>{getMoodEmoji(dose.mood)}</Text>
              )}
            </View>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.sm,
    ...theme.shadows.sm,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  info: {
    marginLeft: theme.spacing.md,
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 4,
  },
  dosage: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: 4,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginTop: 4,
  },
  time: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    fontWeight: '600',
  },
  takenAt: {
    fontSize: 11,
    color: theme.colors.textLight,
    fontStyle: 'italic',
  },
  delayed: {
    fontSize: 11,
    color: theme.colors.warning,
    fontWeight: '600',
  },
  mood: {
    fontSize: 16,
  },
});

