import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Button, Card, theme } from '@health-med/ui';
import { Icon } from '../Icon';

type MedicationMethod = 'ocr' | 'manual' | 'chat' | undefined;

export interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

interface OnboardingProgressCardProps {
  patientName?: string;
  medicationMethod?: MedicationMethod;
  steps: ChecklistItem[];
  onOpenScanner: () => void;
  onAddManual: () => void;
  onOpenChat: () => void;
}

export const OnboardingProgressCard: React.FC<OnboardingProgressCardProps> = ({
  patientName,
  medicationMethod,
  steps,
  onOpenScanner,
  onAddManual,
  onOpenChat,
}) => {
  const pendingSteps = steps.filter((step) => !step.done);
  const hasPending = pendingSteps.length > 0;

  const primaryAction = (() => {
    switch (medicationMethod) {
      case 'manual':
        return { label: 'Adicionar manualmente', handler: onAddManual, icon: 'pencil' as const };
      case 'chat':
        return { label: 'Falar com IA', handler: onOpenChat, icon: 'bot' as const };
      default:
        return { label: 'Escanear receita', handler: onOpenScanner, icon: 'camera' as const };
    }
  })();

  return (
    <Card style={styles.card}>
      <Text style={styles.title}>
        {hasPending ? 'Finalize seu onboarding' : 'Tudo pronto para começar'}
      </Text>
      <Text style={styles.subtitle}>
        {patientName
          ? `Organize a rotina de ${patientName} com esses passos rápidos.`
          : 'Organize a primeira rotina de medicamentos.'}
      </Text>

      <View style={styles.checklist}>
        {steps.map((step) => (
          <View key={step.id} style={styles.checklistItem}>
            <View
              style={[
                styles.checkBadge,
                step.done ? styles.checkBadgeDone : styles.checkBadgePending,
              ]}
            >
              <Icon name={step.done ? 'check' : 'info'} size={14} color="#FFFFFF" />
            </View>
            <Text
              style={[
                styles.checkLabel,
                step.done ? styles.checkLabelDone : undefined,
              ]}
            >
              {step.label}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.actions}>
        <Button onPress={primaryAction.handler} fullWidth style={styles.primaryButton}>
          <View style={styles.buttonContent}>
            <Icon name={primaryAction.icon} size={18} color="#FFFFFF" />
            <Text style={styles.buttonText}>{primaryAction.label}</Text>
          </View>
        </Button>
        <View style={styles.secondaryActions}>
          <Button variant="ghost" size="small" onPress={onOpenScanner}>
            Scanner
          </Button>
          <Button variant="ghost" size="small" onPress={onAddManual}>
            Manual
          </Button>
          <Button variant="ghost" size="small" onPress={onOpenChat}>
            IA
          </Button>
        </View>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.primary,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    lineHeight: 20,
  },
  checklist: {
    gap: theme.spacing.sm,
  },
  checklistItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  checkBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBadgeDone: {
    backgroundColor: theme.colors.primary,
  },
  checkBadgePending: {
    backgroundColor: theme.colors.border,
  },
  checkLabel: {
    fontSize: 14,
    color: theme.colors.text,
  },
  checkLabelDone: {
    textDecorationLine: 'line-through',
    color: theme.colors.textSecondary,
  },
  actions: {
    gap: theme.spacing.sm,
  },
  primaryButton: {
    backgroundColor: theme.colors.primary,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.xs,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 15,
  },
  secondaryActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: theme.spacing.xs,
  },
});


