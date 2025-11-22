import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Card, Button, Checkbox } from '@health-med/ui';
import { theme } from '@health-med/ui';
import { useDailySchedule, ScheduledDose } from '../../hooks/useDailySchedule';
import { useMarkDose } from '../../hooks/useMarkDose';
import { useNavigation } from '@react-navigation/native';

export function DifficultDayScreen() {
  const navigation = useNavigation();
  const { schedule } = useDailySchedule();
  const { markAsTaken } = useMarkDose();
  const [selectedDoses, setSelectedDoses] = useState<Set<string>>(new Set());

  // Flatten all doses from all periods
  const allDoses = schedule.flatMap((period) => period.doses);

  const handleToggleDose = (doseId: string) => {
    const newSelected = new Set(selectedDoses);
    if (newSelected.has(doseId)) {
      newSelected.delete(doseId);
    } else {
      newSelected.add(doseId);
    }
    setSelectedDoses(newSelected);
  };

  const handleMarkAll = () => {
    Alert.alert(
      'Confirmar',
      'Deseja marcar todos os medicamentos como tomados agora?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar',
          onPress: () => {
            allDoses.forEach((dose) => {
              if (dose.status !== 'taken') {
                markAsTaken({
                  medicationId: dose.medicationId,
                  scheduledTime: dose.scheduledTime,
                });
              }
            });
            Alert.alert('Pronto!', 'Todos os medicamentos foram marcados.', [
              { text: 'OK', onPress: () => navigation.goBack() },
            ]);
          },
        },
      ]
    );
  };

  const handleMarkSelected = () => {
    if (selectedDoses.size === 0) {
      Alert.alert('Atenção', 'Selecione pelo menos um medicamento');
      return;
    }

    selectedDoses.forEach((doseId) => {
      const dose = allDoses.find((d) => d.id === doseId);
      if (dose && dose.status !== 'taken') {
        markAsTaken({
          medicationId: dose.medicationId,
          scheduledTime: dose.scheduledTime,
        });
      }
    });

    Alert.alert('Pronto!', 'Medicamentos selecionados foram marcados.', [
      { text: 'OK', onPress: () => navigation.goBack() },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.emoji}>💙</Text>
          <Text style={styles.title}>Entendo que hoje é um dia difícil</Text>
          <Text style={styles.subtitle}>
            Vamos simplificar: marque apenas o que conseguir.{'\n'}
            Você está fazendo o seu melhor.
          </Text>
        </View>

        <Card style={styles.instructionsCard}>
          <Text style={styles.instructionsTitle}>Como usar:</Text>
          <Text style={styles.instructionsText}>
            • Toque nos medicamentos que você já tomou{'\n'}
            • Ou use "Marcar todos" se tomou tudo{'\n'}
            • Não se preocupe se não conseguir marcar tudo
          </Text>
        </Card>

        <View style={styles.dosesList}>
          {allDoses.map((dose) => {
            const isSelected = selectedDoses.has(dose.id);
            const isTaken = dose.status === 'taken';

            return (
              <TouchableOpacity
                key={dose.id}
                style={[
                  styles.doseItem,
                  isTaken && styles.doseItemTaken,
                  isSelected && !isTaken && styles.doseItemSelected,
                ]}
                onPress={() => !isTaken && handleToggleDose(dose.id)}
                disabled={isTaken}
              >
                <Checkbox
                  checked={isTaken || isSelected}
                  onChange={() => handleToggleDose(dose.id)}
                  size={32}
                  disabled={isTaken}
                />
                <View style={styles.doseInfo}>
                  <Text style={styles.doseName}>{dose.medicationName}</Text>
                  <Text style={styles.doseDosage}>{dose.dosage}</Text>
                </View>
                {isTaken && (
                  <Text style={styles.takenLabel}>✓ Tomado</Text>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.actions}>
          <Button
            onPress={handleMarkSelected}
            variant="secondary"
            size="large"
            fullWidth
            disabled={selectedDoses.size === 0}
          >
            Marcar Selecionados ({selectedDoses.size})
          </Button>
          <Button
            onPress={handleMarkAll}
            size="large"
            fullWidth
            style={styles.markAllButton}
          >
            Marcar Todos Agora
          </Button>
          <Button
            onPress={() => navigation.goBack()}
            variant="ghost"
            fullWidth
          >
            Voltar ao Planner Normal
          </Button>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    padding: theme.spacing.md,
  },
  header: {
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  emoji: {
    fontSize: 64,
    marginBottom: theme.spacing.md,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: theme.spacing.sm,
  },
  subtitle: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  instructionsCard: {
    marginBottom: theme.spacing.lg,
  },
  instructionsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  instructionsText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    lineHeight: 22,
  },
  dosesList: {
    marginBottom: theme.spacing.xl,
  },
  doseItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.lg,
    backgroundColor: theme.colors.backgroundLight,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.md,
    ...theme.shadows.sm,
  },
  doseItemSelected: {
    backgroundColor: theme.colors.primaryLight,
    borderWidth: 2,
    borderColor: theme.colors.primary,
  },
  doseItemTaken: {
    backgroundColor: theme.colors.success,
    opacity: 0.7,
  },
  doseInfo: {
    flex: 1,
    marginLeft: theme.spacing.md,
  },
  doseName: {
    fontSize: 20,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 4,
  },
  doseDosage: {
    fontSize: 16,
    color: theme.colors.textSecondary,
  },
  takenLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.success,
  },
  actions: {
    gap: theme.spacing.md,
  },
  markAllButton: {
    marginTop: theme.spacing.sm,
  },
});

