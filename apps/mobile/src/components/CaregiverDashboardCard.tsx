import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Card } from '@health-med/ui';
import { theme } from '@health-med/ui';
import { useThemedStyles } from '../hooks/useThemedStyles';
import { Icon } from './Icon';

interface PatientMedicationSummary {
  patientId: string;
  patientName: string;
  age: number;
  totalMedications: number;
  pendingDoses: number;
  missedDoses: number;
  adherenceRate: number;
  lastActivity: string;
  urgentAlerts: number;
}

interface CaregiverDashboardCardProps {
  patient: PatientMedicationSummary;
  onPress?: () => void;
}

/**
 * High-density patient summary card for Caregiver mode
 * Displays multiple data points in a compact, scannable format
 */
export const CaregiverDashboardCard: React.FC<CaregiverDashboardCardProps> = ({
  patient,
  onPress,
}) => {
  const themedStyles = useThemedStyles();

  const getAdherenceColor = (rate: number) => {
    if (rate >= 90) return themedStyles.colors.success;
    if (rate >= 70) return themedStyles.colors.warning;
    return themedStyles.colors.error;
  };

  const getUrgencyColor = (alerts: number) => {
    if (alerts > 0) return themedStyles.colors.error;
    return themedStyles.colors.textSecondary;
  };

  // Use compact typography for caregiver mode
  const dynamicStyles = {
    patientName: {
      fontSize: themedStyles.typography.body.fontSize,
      fontWeight: '600' as const,
      color: themedStyles.colors.text,
    },
    patientAge: {
      fontSize: themedStyles.typography.caption.fontSize,
      color: themedStyles.colors.textSecondary,
    },
    metricValue: {
      fontSize: themedStyles.typography.h4.fontSize,
      fontWeight: '700' as const,
      color: themedStyles.colors.text,
    },
    metricLabel: {
      fontSize: themedStyles.typography.caption.fontSize,
      color: themedStyles.colors.textSecondary,
      marginTop: 2,
    },
    lastActivity: {
      fontSize: themedStyles.typography.caption.fontSize,
      color: themedStyles.colors.textSecondary,
    },
    adherenceRate: {
      fontSize: themedStyles.typography.bodySmall.fontSize,
      fontWeight: '600' as const,
    },
  };

  return (
    <Card style={styles.card}>
      {/* Header: Patient Info + Urgent Alerts */}
      <View style={styles.header}>
        <View style={styles.patientInfo}>
          <View style={styles.avatarCircle}>
            <Icon name="user" size={20} color={themedStyles.colors.primary} />
          </View>
          <View style={styles.patientDetails}>
            <Text style={dynamicStyles.patientName}>{patient.patientName}</Text>
            <Text style={dynamicStyles.patientAge}>{patient.age} anos</Text>
          </View>
        </View>

        {patient.urgentAlerts > 0 && (
          <View style={[styles.alertBadge, { backgroundColor: themedStyles.colors.error + '20' }]}>
            <Icon name="alert" size={14} color={themedStyles.colors.error} />
            <Text style={[styles.alertText, { color: themedStyles.colors.error }]}>
              {patient.urgentAlerts}
            </Text>
          </View>
        )}
      </View>

      {/* Metrics Grid: Compact 3-column layout */}
      <View style={styles.metricsGrid}>
        {/* Pending Doses */}
        <View style={styles.metricItem}>
          <Text style={[dynamicStyles.metricValue, { color: themedStyles.colors.warning }]}>
            {patient.pendingDoses}
          </Text>
          <Text style={dynamicStyles.metricLabel}>Pendentes</Text>
        </View>

        {/* Missed Doses */}
        <View style={styles.metricItem}>
          <Text style={[dynamicStyles.metricValue, { color: themedStyles.colors.error }]}>
            {patient.missedDoses}
          </Text>
          <Text style={dynamicStyles.metricLabel}>Perdidas</Text>
        </View>

        {/* Total Medications */}
        <View style={styles.metricItem}>
          <Text style={[dynamicStyles.metricValue, { color: themedStyles.colors.primary }]}>
            {patient.totalMedications}
          </Text>
          <Text style={dynamicStyles.metricLabel}>Medicações</Text>
        </View>
      </View>

      {/* Footer: Adherence + Last Activity */}
      <View style={styles.footer}>
        <View style={styles.adherenceContainer}>
          <View
            style={[
              styles.adherenceBar,
              {
                width: `${patient.adherenceRate}%`,
                backgroundColor: getAdherenceColor(patient.adherenceRate),
              },
            ]}
          />
        </View>
        <Text style={[dynamicStyles.adherenceRate, { color: getAdherenceColor(patient.adherenceRate) }]}>
          {patient.adherenceRate}%
        </Text>
      </View>

      <Text style={dynamicStyles.lastActivity}>
        Última atividade: {patient.lastActivity}
      </Text>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: theme.spacing.sm, // Compact padding for high density
    marginBottom: theme.spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm,
  },
  patientInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    flex: 1,
  },
  avatarCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: theme.colors.primaryLight + '20',
    justifyContent: 'center',
    alignItems: 'center',
  },
  patientDetails: {
    flex: 1,
  },
  alertBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: theme.spacing.xs,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.sm,
  },
  alertText: {
    fontSize: 12,
    fontWeight: '600',
  },
  metricsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: theme.colors.border,
  },
  metricItem: {
    alignItems: 'center',
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginBottom: 4,
  },
  adherenceContainer: {
    flex: 1,
    height: 6,
    backgroundColor: theme.colors.border,
    borderRadius: 3,
    overflow: 'hidden',
  },
  adherenceBar: {
    height: '100%',
    borderRadius: 3,
  },
});
