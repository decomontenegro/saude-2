import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { theme } from '@health-med/ui';
import { useThemedStyles } from '../hooks/useThemedStyles';
import { Icon } from './Icon';

export interface TimelineEvent {
  id: string;
  medicationName: string;
  dosage: string;
  time: string;
  status: 'taken' | 'skipped' | 'delayed' | 'pending';
  scheduledTime: string;
  takenTime?: string;
  mood?: number; // 1-4
  notes?: string;
  skipReason?: string;
}

interface MedicationTimelineProps {
  events: TimelineEvent[];
  date: Date;
}

export const MedicationTimeline: React.FC<MedicationTimelineProps> = ({
  events,
  date,
}) => {
  const themedStyles = useThemedStyles();

  const getStatusIcon = (status: string): string => {
    switch (status) {
      case 'taken': return 'check';
      case 'skipped': return 'x';
      case 'delayed': return 'clock';
      case 'pending': return 'circle';
      default: return 'circle';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'taken': return themedStyles.colors.success;
      case 'skipped': return themedStyles.colors.error;
      case 'delayed': return themedStyles.colors.warning;
      case 'pending': return themedStyles.colors.textLight;
      default: return themedStyles.colors.textLight;
    }
  };

  const getStatusText = (status: string): string => {
    switch (status) {
      case 'taken': return 'Tomado';
      case 'skipped': return 'Pulado';
      case 'delayed': return 'Atrasado';
      case 'pending': return 'Pendente';
      default: return status;
    }
  };

  const getMoodEmoji = (mood?: number): string => {
    switch (mood) {
      case 1: return '😊';
      case 2: return '😐';
      case 3: return '😕';
      case 4: return '😣';
      default: return '';
    }
  };

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString('pt-BR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const dynamicStyles = {
    dateHeader: {
      fontSize: themedStyles.typography.h3.fontSize,
      fontWeight: themedStyles.typography.h3.fontWeight,
      color: themedStyles.colors.text,
      textTransform: 'capitalize' as const,
    },
    medicationName: {
      fontSize: themedStyles.typography.body.fontSize,
      fontWeight: '600' as const,
      color: themedStyles.colors.text,
    },
    dosage: {
      fontSize: themedStyles.typography.bodySmall.fontSize,
      color: themedStyles.colors.textSecondary,
      marginTop: 2,
    },
    time: {
      fontSize: themedStyles.typography.bodySmall.fontSize,
      fontWeight: '600' as const,
      color: themedStyles.colors.textSecondary,
    },
    status: {
      fontSize: themedStyles.typography.caption.fontSize,
      fontWeight: '600' as const,
      marginLeft: 4,
    },
    notes: {
      fontSize: themedStyles.typography.bodySmall.fontSize,
      color: themedStyles.colors.textSecondary,
      fontStyle: 'italic' as const,
      marginTop: 4,
    },
  };

  if (events.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Icon name="calendar" size={48} color={themedStyles.colors.textLight} />
        <Text style={[styles.emptyText, { color: themedStyles.colors.textSecondary }]}>
          Nenhum evento neste dia
        </Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Date Header */}
      <View style={styles.dateHeader}>
        <Text style={dynamicStyles.dateHeader}>{formatDate(date)}</Text>
        <Text style={[styles.eventCount, { color: themedStyles.colors.textSecondary }]}>
          {events.length} {events.length === 1 ? 'evento' : 'eventos'}
        </Text>
      </View>

      {/* Timeline */}
      <View style={styles.timeline}>
        {events.map((event, index) => {
          const statusColor = getStatusColor(event.status);
          const isLast = index === events.length - 1;

          return (
            <View key={event.id} style={styles.timelineItem}>
              {/* Timeline Line */}
              <View style={styles.timelineLineContainer}>
                <View style={[styles.timelineDot, { backgroundColor: statusColor }]}>
                  <Icon
                    name={getStatusIcon(event.status)}
                    size={12}
                    color="#FFFFFF"
                  />
                </View>
                {!isLast && (
                  <View style={[styles.timelineLine, { backgroundColor: themedStyles.colors.border }]} />
                )}
              </View>

              {/* Event Content */}
              <View style={[styles.eventContent, { backgroundColor: themedStyles.colors.backgroundLight }]}>
                {/* Header */}
                <View style={styles.eventHeader}>
                  <View style={styles.eventInfo}>
                    <Text style={dynamicStyles.medicationName}>{event.medicationName}</Text>
                    <Text style={dynamicStyles.dosage}>{event.dosage}</Text>
                  </View>
                  <View style={styles.timeInfo}>
                    <Text style={dynamicStyles.time}>{event.time}</Text>
                  </View>
                </View>

                {/* Status */}
                <View style={styles.statusRow}>
                  <View style={[styles.statusBadge, { backgroundColor: statusColor + '20' }]}>
                    <Icon name={getStatusIcon(event.status)} size={14} color={statusColor} />
                    <Text style={[dynamicStyles.status, { color: statusColor }]}>
                      {getStatusText(event.status)}
                    </Text>
                  </View>

                  {event.mood && (
                    <View style={styles.moodBadge}>
                      <Text style={styles.moodEmoji}>{getMoodEmoji(event.mood)}</Text>
                    </View>
                  )}
                </View>

                {/* Timing Details */}
                {event.status === 'delayed' && event.takenTime && (
                  <View style={styles.timingDetail}>
                    <Icon name="clock" size={14} color={themedStyles.colors.warning} />
                    <Text style={[styles.timingText, { color: themedStyles.colors.textSecondary }]}>
                      Previsto: {event.scheduledTime} • Tomado: {event.takenTime}
                    </Text>
                  </View>
                )}

                {/* Skip Reason */}
                {event.status === 'skipped' && event.skipReason && (
                  <View style={styles.timingDetail}>
                    <Icon name="info" size={14} color={themedStyles.colors.error} />
                    <Text style={[styles.timingText, { color: themedStyles.colors.textSecondary }]}>
                      Motivo: {event.skipReason}
                    </Text>
                  </View>
                )}

                {/* Notes */}
                {event.notes && (
                  <View style={styles.notesContainer}>
                    <Icon name="message" size={14} color={themedStyles.colors.textSecondary} />
                    <Text style={dynamicStyles.notes}>{event.notes}</Text>
                  </View>
                )}
              </View>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xl,
  },
  emptyText: {
    fontSize: 14,
    marginTop: theme.spacing.md,
  },
  dateHeader: {
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.md,
  },
  eventCount: {
    fontSize: 13,
    marginTop: 4,
  },
  timeline: {
    paddingHorizontal: theme.spacing.lg,
    paddingBottom: theme.spacing.xl,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: theme.spacing.md,
  },
  timelineLineContainer: {
    width: 32,
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  timelineDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  timelineLine: {
    position: 'absolute',
    top: 32,
    bottom: -theme.spacing.md,
    width: 2,
  },
  eventContent: {
    flex: 1,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderLeftWidth: 3,
    borderLeftColor: 'transparent',
  },
  eventHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm,
  },
  eventInfo: {
    flex: 1,
  },
  timeInfo: {
    marginLeft: theme.spacing.sm,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.xs,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.sm,
  },
  moodBadge: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  moodEmoji: {
    fontSize: 18,
  },
  timingDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    marginTop: theme.spacing.xs,
  },
  timingText: {
    fontSize: 12,
  },
  notesContainer: {
    flexDirection: 'row',
    gap: theme.spacing.xs,
    marginTop: theme.spacing.sm,
    paddingTop: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
});
