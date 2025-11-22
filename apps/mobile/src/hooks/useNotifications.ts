import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import {
  requestNotificationPermission,
  scheduleMedicationReminder,
  scheduleDelayedDoseNotification,
  cancelMedicationNotifications,
  setupNotificationListeners,
} from '../services/notifications';
import { trpc } from '../lib/trpc';

const isWeb = Platform.OS === 'web';

export function useNotifications() {
  const [permissionGranted, setPermissionGranted] = useState(false);
  const { data: medications } = trpc.medication.list.useQuery();

  useEffect(() => {
    if (isWeb) {
      // Notificações não disponíveis no web
      return;
    }

    // Verificar permissão ao montar
    checkPermission();

    // Configurar listeners
    setupNotificationListeners(
      (notification) => {
        console.log('Notificação recebida:', notification);
      },
      (response) => {
        console.log('Notificação tocada:', response);
        // Navegar para o planner ou marcar dose diretamente
      }
    );
  }, []);

  const checkPermission = async () => {
    const granted = await requestNotificationPermission();
    setPermissionGranted(granted);
  };

  // Agendar notificações para todos os medicamentos ativos
  const scheduleAllReminders = async () => {
    if (isWeb || !permissionGranted || !medications) return;

    for (const medication of medications) {
      const timesOfDay = medication.timesOfDay as Array<{
        time: string;
        period: string;
      }>;

      for (const timeSlot of timesOfDay) {
        const [hours, minutes] = timeSlot.time.split(':').map(Number);
        const scheduledTime = new Date();
        scheduledTime.setHours(hours, minutes, 0, 0);

        // Se o horário já passou hoje, agendar para amanhã
        if (scheduledTime < new Date()) {
          scheduledTime.setDate(scheduledTime.getDate() + 1);
        }

        try {
          await scheduleMedicationReminder({
            medicationId: medication.id,
            medicationName: medication.name,
            scheduledTime,
            minutesBefore: 15, // 15 minutos antes
          });

          // Também agendar notificação de atraso
          await scheduleDelayedDoseNotification({
            medicationId: medication.id,
            medicationName: medication.name,
            scheduledTime,
            minutesBefore: 0,
          });
        } catch (error) {
          console.error(`Erro ao agendar notificação para ${medication.name}:`, error);
        }
      }
    }
  };

  // Cancelar notificações de um medicamento
  const cancelReminders = async (medicationId: string) => {
    await cancelMedicationNotifications(medicationId);
  };

  return {
    permissionGranted,
    checkPermission,
    scheduleAllReminders,
    cancelReminders,
  };
}

