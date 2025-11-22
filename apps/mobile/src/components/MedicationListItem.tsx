import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Card } from '@health-med/ui';
import { theme } from '@health-med/ui';
import { Icon } from './Icon';
import { useViewMode } from '../contexts/ViewModeContext';
import { useThemedStyles } from '../hooks/useThemedStyles';

export interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  nextDoseTime?: string;
  adherenceRate?: number;
  active: boolean;
}

interface MedicationListItemProps {
  medication: Medication;
  onPress?: () => void;
  showAdherence?: boolean;
}

export const MedicationListItem: React.FC<MedicationListItemProps> = ({
  medication,
  onPress,
  showAdherence = true,
}) => {
  const { isCompact } = useViewMode();
  const themedStyles = useThemedStyles();

  const getAdherenceColor = (rate: number) => {
    if (rate >= 90) return themedStyles.colors.success;
    if (rate >= 70) return themedStyles.colors.warning;
    return themedStyles.colors.error;
  };

  // Create mode-aware dynamic styles
  const dynamicStyles = {
    compactName: {
      fontSize: themedStyles.typography.bodySmall.fontSize,
      fontWeight: themedStyles.typography.bodySmall.fontWeight,
      color: themedStyles.colors.text,
      marginBottom: 2,
    },
    compactDosage: {
      fontSize: themedStyles.typography.caption.fontSize,
      color: themedStyles.colors.textSecondary,
    },
    compactTime: {
      fontSize: themedStyles.typography.caption.fontSize,
      color: themedStyles.colors.textSecondary,
    },
    expandedName: {
      fontSize: themedStyles.typography.body.fontSize,
      fontWeight: '600' as const,
      color: themedStyles.colors.text,
      marginBottom: 4,
    },
    expandedDosage: {
      fontSize: themedStyles.typography.bodySmall.fontSize,
      color: themedStyles.colors.textSecondary,
    },
    expandedDetailLabel: {
      fontSize: themedStyles.typography.bodySmall.fontSize,
      color: themedStyles.colors.textSecondary,
      minWidth: 80,
    },
    expandedDetailValue: {
      fontSize: themedStyles.typography.bodySmall.fontSize,
      color: themedStyles.colors.text,
      fontWeight: '500' as const,
      flex: 1,
    },
  };

  if (isCompact) {
    // Compact View
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
        <View style={styles.compactContainer}>
          {/* Left: Name and Dosage */}
          <View style={styles.compactInfo}>
            <Text style={dynamicStyles.compactName} numberOfLines={1}>
              {medication.name}
            </Text>
            <Text style={dynamicStyles.compactDosage}>{medication.dosage}</Text>
          </View>

          {/* Center: Next Dose */}
          {medication.nextDoseTime && (
            <View style={styles.compactNext}>
              <Icon name="clock" size={14} color={themedStyles.colors.textSecondary} />
              <Text style={dynamicStyles.compactTime}>{medication.nextDoseTime}</Text>
            </View>
          )}

          {/* Right: Adherence Badge */}
          {showAdherence && medication.adherenceRate !== undefined && (
            <View
              style={[
                styles.compactBadge,
                { backgroundColor: getAdherenceColor(medication.adherenceRate) + '20' },
              ]}
            >
              <Text
                style={[
                  styles.compactBadgeText,
                  { color: getAdherenceColor(medication.adherenceRate) },
                ]}
              >
                {medication.adherenceRate}%
              </Text>
            </View>
          )}

          {/* Arrow */}
          <Icon name="chevron-right" size={20} color={theme.colors.textLight} />
        </View>
      </TouchableOpacity>
    );
  }

  // Expanded View
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <Card style={styles.expandedCard}>
        <View style={styles.expandedHeader}>
          <View style={styles.expandedIcon}>
            <Icon name="pill" size={24} color={themedStyles.colors.primary} />
          </View>
          <View style={styles.expandedInfo}>
            <Text style={dynamicStyles.expandedName}>{medication.name}</Text>
            <Text style={dynamicStyles.expandedDosage}>{medication.dosage}</Text>
          </View>
          {!medication.active && (
            <View style={styles.inactiveBadge}>
              <Text style={styles.inactiveBadgeText}>Inativo</Text>
            </View>
          )}
        </View>

        <View style={styles.expandedDivider} />

        <View style={styles.expandedDetails}>
          {/* Frequency */}
          <View style={styles.expandedDetailRow}>
            <Icon name="calendar" size={16} color={themedStyles.colors.textSecondary} />
            <Text style={dynamicStyles.expandedDetailLabel}>Frequência:</Text>
            <Text style={dynamicStyles.expandedDetailValue}>{medication.frequency}</Text>
          </View>

          {/* Next Dose */}
          {medication.nextDoseTime && (
            <View style={styles.expandedDetailRow}>
              <Icon name="clock" size={16} color={themedStyles.colors.textSecondary} />
              <Text style={dynamicStyles.expandedDetailLabel}>Próxima dose:</Text>
              <Text style={dynamicStyles.expandedDetailValue}>{medication.nextDoseTime}</Text>
            </View>
          )}

          {/* Adherence */}
          {showAdherence && medication.adherenceRate !== undefined && (
            <View style={styles.expandedDetailRow}>
              <Icon name="chart" size={16} color={themedStyles.colors.textSecondary} />
              <Text style={dynamicStyles.expandedDetailLabel}>Adesão:</Text>
              <View style={styles.expandedAdherenceContainer}>
                <View style={styles.expandedAdherenceBar}>
                  <View
                    style={[
                      styles.expandedAdherenceFill,
                      {
                        width: `${medication.adherenceRate}%`,
                        backgroundColor: getAdherenceColor(medication.adherenceRate),
                      },
                    ]}
                  />
                </View>
                <Text
                  style={[
                    styles.expandedAdherenceText,
                    { color: getAdherenceColor(medication.adherenceRate) },
                  ]}
                >
                  {medication.adherenceRate}%
                </Text>
              </View>
            </View>
          )}
        </View>
      </Card>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  // Compact Styles
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.md,
    backgroundColor: theme.colors.backgroundLight,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.sm,
    gap: theme.spacing.sm,
  },
  compactInfo: {
    flex: 1,
    minWidth: 0,
  },
  compactName: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 2,
  },
  compactDosage: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  compactNext: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  compactTime: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  compactBadge: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.sm,
  },
  compactBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },

  // Expanded Styles
  expandedCard: {
    marginBottom: theme.spacing.md,
    padding: theme.spacing.lg,
  },
  expandedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  expandedIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.primaryLight + '20',
    justifyContent: 'center',
    alignItems: 'center',
  },
  expandedInfo: {
    flex: 1,
  },
  expandedName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 4,
  },
  expandedDosage: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  inactiveBadge: {
    backgroundColor: theme.colors.textLight + '20',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.sm,
  },
  inactiveBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: theme.colors.textSecondary,
  },
  expandedDivider: {
    height: 1,
    backgroundColor: theme.colors.border,
    marginVertical: theme.spacing.md,
  },
  expandedDetails: {
    gap: theme.spacing.sm,
  },
  expandedDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  expandedDetailLabel: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    minWidth: 80,
  },
  expandedDetailValue: {
    fontSize: 13,
    color: theme.colors.text,
    fontWeight: '500',
    flex: 1,
  },
  expandedAdherenceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: theme.spacing.sm,
  },
  expandedAdherenceBar: {
    flex: 1,
    height: 6,
    backgroundColor: theme.colors.border,
    borderRadius: 3,
    overflow: 'hidden',
  },
  expandedAdherenceFill: {
    height: '100%',
    borderRadius: 3,
  },
  expandedAdherenceText: {
    fontSize: 12,
    fontWeight: '600',
    minWidth: 40,
    textAlign: 'right',
  },
});
