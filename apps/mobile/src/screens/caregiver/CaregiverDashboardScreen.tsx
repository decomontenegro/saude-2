import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Card, EmptyState } from '@health-med/ui';
import { theme } from '@health-med/ui';
import { trpc } from '../../lib/trpc';
import { useNavigation } from '@react-navigation/native';
import type { ProfileStackParamList } from '../../navigation/ProfileStack';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { scheduleCaregiverAlert } from '../../services/notifications';

type NavigationProp = NativeStackNavigationProp<ProfileStackParamList>;

export function CaregiverDashboardScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { data: patients, isLoading } = trpc.caregiver.listPatients.useQuery();
  const { data: alerts } = trpc.caregiver.getMissedDoseAlerts.useQuery(undefined, {
    refetchInterval: 5 * 60 * 1000, // Verificar a cada 5 minutos
  });

  // Notificar cuidadores sobre doses não tomadas
  // Nota: Em produção, isso deveria ser feito no backend com FCM para evitar notificações duplicadas
  useEffect(() => {
    if (alerts && alerts.length > 0) {
      // Evitar notificações duplicadas verificando se já foram enviadas
      // Em produção, usar um sistema de tracking de notificações já enviadas
      alerts.forEach((alert) => {
        alert.missedDoses.forEach((dose) => {
          // Verificar se a dose já tem mais de 2 horas (para evitar spam)
          const hoursLate = Math.floor(
            (new Date().getTime() - new Date(dose.scheduledTime).getTime()) / (60 * 60 * 1000)
          );
          if (hoursLate >= 2) {
            scheduleCaregiverAlert(
              alert.patientName,
              dose.medicationName,
              new Date(dose.scheduledTime),
              hoursLate
            );
          }
        });
      });
    }
  }, [alerts]);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Card style={styles.headerCard}>
          <Text style={styles.headerTitle}>Dashboard do Cuidador</Text>
          <Text style={styles.headerDescription}>
            Acompanhe a adesão medicamentosa dos seus pacientes
          </Text>
        </Card>

        {!patients || patients.length === 0 ? (
          <Card style={styles.emptyCard}>
            <EmptyState
              emoji="👥"
              title="Nenhum paciente ainda"
              description="Você ainda não foi adicionado como cuidador de nenhum paciente"
            />
          </Card>
        ) : (
          patients.map((patient, index) => (
            <Card key={patient.id} style={styles.patientCard}>
              <TouchableOpacity
                onPress={() =>
                  navigation.navigate('PatientDetails', { patientId: patient.patientId })
                }
                activeOpacity={0.7}
              >
                <View style={styles.patientHeader}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                      {patient.patient.name.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <View style={styles.patientInfo}>
                    <Text style={styles.patientName}>{patient.patient.name}</Text>
                    <Text style={styles.patientEmail}>{patient.patient.email}</Text>
                  </View>
                  <Text style={styles.arrow}>›</Text>
                </View>

                <View style={styles.statsRow}>
                  <View style={styles.statItem}>
                    <Text style={styles.statValue}>{patient.stats.activeMedications}</Text>
                    <Text style={styles.statLabel}>Medicamentos</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text
                      style={[
                        styles.statValue,
                        {
                          color:
                            patient.stats.adherenceRate >= 80
                              ? theme.colors.success
                              : patient.stats.adherenceRate >= 50
                              ? theme.colors.warning
                              : theme.colors.error,
                        },
                      ]}
                    >
                      {patient.stats.adherenceRate}%
                    </Text>
                    <Text style={styles.statLabel}>Adesão</Text>
                  </View>
                  {patient.stats.missedDosesLast24h > 0 && (
                    <View style={styles.statItem}>
                      <Text style={[styles.statValue, { color: theme.colors.error }]}>
                        {patient.stats.missedDosesLast24h}
                      </Text>
                      <Text style={styles.statLabel}>Doses perdidas</Text>
                    </View>
                  )}
                </View>

                {patient.stats.missedDosesLast24h > 0 && (
                  <View style={styles.alertBanner}>
                    <Text style={styles.alertText}>
                      ⚠️ {patient.stats.missedDosesLast24h} dose(s) não tomada(s) nas últimas 24h
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            </Card>
          ))
        )}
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
  headerCard: {
    marginBottom: theme.spacing.lg,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  headerDescription: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    lineHeight: 20,
  },
  emptyCard: {
    marginBottom: theme.spacing.lg,
  },
  patientCard: {
    marginBottom: theme.spacing.md,
  },
  patientHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.textInverted,
  },
  patientInfo: {
    flex: 1,
  },
  patientName: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 2,
  },
  patientEmail: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  arrow: {
    fontSize: 24,
    color: theme.colors.textLight,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  statItem: {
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
  alertBanner: {
    marginTop: theme.spacing.md,
    padding: theme.spacing.sm,
    backgroundColor: theme.colors.errorLight,
    borderRadius: 8,
  },
  alertText: {
    fontSize: 14,
    color: theme.colors.error,
    fontWeight: '600',
  },
});

