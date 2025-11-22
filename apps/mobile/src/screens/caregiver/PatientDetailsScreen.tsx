import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Card } from '@health-med/ui';
import { theme } from '@health-med/ui';
import { trpc } from '../../lib/trpc';
import { useRoute, RouteProp } from '@react-navigation/native';
import type { ProfileStackParamList } from '../../navigation/ProfileStack';
import { formatDate, formatTime } from '../../utils/formatters';

type PatientDetailsRouteProp = RouteProp<ProfileStackParamList, 'PatientDetails'>;

export function PatientDetailsScreen() {
  const route = useRoute<PatientDetailsRouteProp>();
  const { patientId } = route.params;

  const { data, isLoading } = trpc.caregiver.getPatientDetails.useQuery({ patientId });

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (!data) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.errorText}>Paciente não encontrado</Text>
        </View>
      </SafeAreaView>
    );
  }

  const { patient, medications, logs, stats, permissionLevel } = data;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Patient Header */}
        <Card style={styles.headerCard}>
          <View style={styles.patientHeader}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {patient.name.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={styles.patientInfo}>
              <Text style={styles.patientName}>{patient.name}</Text>
              <Text style={styles.patientEmail}>{patient.email}</Text>
            </View>
          </View>
        </Card>

        {/* Stats */}
        <Card style={styles.statsCard}>
          <Text style={styles.sectionTitle}>Estatísticas</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{stats.adherenceRate}%</Text>
              <Text style={styles.statLabel}>Taxa de Adesão</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{stats.currentStreak}</Text>
              <Text style={styles.statLabel}>Dias Seguidos</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{medications.length}</Text>
              <Text style={styles.statLabel}>Medicamentos</Text>
            </View>
          </View>
        </Card>

        {/* Active Medications */}
        <Card style={styles.medicationsCard}>
          <Text style={styles.sectionTitle}>Medicamentos Ativos</Text>
          {medications.length === 0 ? (
            <Text style={styles.emptyText}>Nenhum medicamento ativo</Text>
          ) : (
            medications.map((medication) => (
              <View key={medication.id} style={styles.medicationItem}>
                <Text style={styles.medicationName}>{medication.name}</Text>
                <Text style={styles.medicationDosage}>{medication.dosage}</Text>
                {medication.specialInstructions && (
                  <Text style={styles.medicationInstructions}>
                    📝 {medication.specialInstructions}
                  </Text>
                )}
              </View>
            ))
          )}
        </Card>

        {/* Recent Logs */}
        <Card style={styles.logsCard}>
          <Text style={styles.sectionTitle}>Histórico Recente (7 dias)</Text>
          {logs.length === 0 ? (
            <Text style={styles.emptyText}>Nenhum registro ainda</Text>
          ) : (
            logs.map((log) => (
              <View key={log.id} style={styles.logItem}>
                <View style={styles.logHeader}>
                  <Text style={styles.logMedicationName}>{log.medication.name}</Text>
                  <View
                    style={[
                      styles.statusBadge,
                      {
                        backgroundColor:
                          log.status === 'taken'
                            ? theme.colors.successLight
                            : log.status === 'skipped'
                            ? theme.colors.errorLight
                            : theme.colors.warningLight,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        {
                          color:
                            log.status === 'taken'
                              ? theme.colors.success
                              : log.status === 'skipped'
                              ? theme.colors.error
                              : theme.colors.warning,
                        },
                      ]}
                    >
                      {log.status === 'taken'
                        ? '✓ Tomado'
                        : log.status === 'skipped'
                        ? '⏭️ Pulado'
                        : '⏰ Pendente'}
                    </Text>
                  </View>
                </View>
                <Text style={styles.logTime}>
                  {formatDate(log.scheduledTime)} às {formatTime(log.scheduledTime)}
                </Text>
                {log.takenAt && (
                  <Text style={styles.logTakenAt}>
                    Tomado às {formatTime(log.takenAt)}
                  </Text>
                )}
                {log.notes && (
                  <Text style={styles.logNotes}>📝 {log.notes}</Text>
                )}
              </View>
            ))
          )}
        </Card>

        {/* Permission Info */}
        <Card style={styles.permissionCard}>
          <Text style={styles.permissionTitle}>Suas Permissões</Text>
          <Text style={styles.permissionText}>
            {permissionLevel === 'view'
              ? 'Você pode apenas visualizar as informações deste paciente'
              : permissionLevel === 'edit'
              ? 'Você pode visualizar e editar medicamentos deste paciente'
              : 'Você pode visualizar, editar e receber alertas sobre este paciente'}
          </Text>
        </Card>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: theme.colors.error,
  },
  headerCard: {
    marginBottom: theme.spacing.lg,
  },
  patientHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  avatarText: {
    fontSize: 28,
    fontWeight: '700',
    color: theme.colors.textInverted,
  },
  patientInfo: {
    flex: 1,
  },
  patientName: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 4,
  },
  patientEmail: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  statsCard: {
    marginBottom: theme.spacing.lg,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statBox: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.primary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  medicationsCard: {
    marginBottom: theme.spacing.lg,
  },
  medicationItem: {
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  medicationName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 4,
  },
  medicationDosage: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: 4,
  },
  medicationInstructions: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    fontStyle: 'italic',
  },
  logsCard: {
    marginBottom: theme.spacing.lg,
  },
  logItem: {
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  logMedicationName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  logTime: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: 2,
  },
  logTakenAt: {
    fontSize: 12,
    color: theme.colors.success,
    marginBottom: 4,
  },
  logNotes: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    fontStyle: 'italic',
  },
  emptyText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    fontStyle: 'italic',
    textAlign: 'center',
    paddingVertical: theme.spacing.md,
  },
  permissionCard: {
    marginBottom: theme.spacing.lg,
    backgroundColor: theme.colors.primaryLight,
  },
  permissionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  permissionText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    lineHeight: 20,
  },
});


