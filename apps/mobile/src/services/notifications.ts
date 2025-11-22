/**
 * Serviço de Notificações Push
 * Usa Firebase Cloud Messaging (FCM)
 */

import { Platform } from 'react-native';

// Safe import of Notifications (only on native) - lazy load
function getNotifications() {
  if (Platform.OS === 'web') {
    return {
      setNotificationHandler: () => {},
      requestPermissionsAsync: async () => ({ status: 'granted' }),
      scheduleNotificationAsync: async () => '',
      cancelScheduledNotificationAsync: async () => {},
      getAllScheduledNotificationsAsync: async () => [],
      addNotificationReceivedListener: () => ({ remove: () => {} }),
      addNotificationResponseReceivedListener: () => ({ remove: () => {} }),
    };
  }
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('expo-notifications');
  } catch (error) {
    // Fallback mock if not available
    return {
      setNotificationHandler: () => {},
      requestPermissionsAsync: async () => ({ status: 'granted' }),
      scheduleNotificationAsync: async () => '',
      cancelScheduledNotificationAsync: async () => {},
      getAllScheduledNotificationsAsync: async () => [],
      addNotificationReceivedListener: () => ({ remove: () => {} }),
      addNotificationResponseReceivedListener: () => ({ remove: () => {} }),
    };
  }
}

const Notifications = getNotifications();

// Configurar comportamento das notificações
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export interface NotificationConfig {
  medicationId: string;
  medicationName: string;
  scheduledTime: Date;
  minutesBefore: number; // Quantos minutos antes notificar
}

/**
 * Solicita permissão para notificações
 */
export async function requestNotificationPermission(): Promise<boolean> {
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

/**
 * Agenda uma notificação de lembrete de medicamento
 */
export async function scheduleMedicationReminder(
  config: NotificationConfig
): Promise<string> {
  const permissionGranted = await requestNotificationPermission();
  if (!permissionGranted) {
    throw new Error('Permissão de notificações não concedida');
  }

  const notificationTime = new Date(
    config.scheduledTime.getTime() - config.minutesBefore * 60 * 1000
  );

  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Lembrete gentil 💊',
      body: `Seu ${config.medicationName} em ${config.minutesBefore} minutos`,
      sound: true,
      data: {
        medicationId: config.medicationId,
        scheduledTime: config.scheduledTime.toISOString(),
      },
    },
    trigger: notificationTime,
  });

  return notificationId;
}

/**
 * Agenda notificação de dose atrasada
 */
export async function scheduleDelayedDoseNotification(
  config: NotificationConfig
): Promise<string> {
  const permissionGranted = await requestNotificationPermission();
  if (!permissionGranted) {
    return '';
  }

  // Notificar 30 minutos após o horário programado
  const notificationTime = new Date(
    config.scheduledTime.getTime() + 30 * 60 * 1000
  );

  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Você ainda não tomou...',
      body: `Seu ${config.medicationName} de ${formatTime(config.scheduledTime)}. Está tudo bem?`,
      sound: true,
      data: {
        medicationId: config.medicationId,
        scheduledTime: config.scheduledTime.toISOString(),
        type: 'delayed',
      },
    },
    trigger: notificationTime,
  });

  return notificationId;
}

/**
 * Cancela uma notificação agendada
 */
export async function cancelNotification(notificationId: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(notificationId);
}

/**
 * Cancela todas as notificações de um medicamento
 */
export async function cancelMedicationNotifications(
  medicationId: string
): Promise<void> {
  const scheduledNotifications = await Notifications.getAllScheduledNotificationsAsync();
  
  for (const notification of scheduledNotifications) {
    if (notification.content.data?.medicationId === medicationId) {
      await Notifications.cancelScheduledNotificationAsync(notification.identifier);
    }
  }
}

/**
 * Agenda notificação de celebração de streak
 */
export async function scheduleStreakCelebration(
  streakDays: number
): Promise<string> {
  const permissionGranted = await requestNotificationPermission();
  if (!permissionGranted) {
    return '';
  }

  let message = '';
  if (streakDays === 7) {
    message = '7 dias seguidos cuidando da sua saúde! 🌱';
  } else if (streakDays === 30) {
    message = '1 mês de cuidado. Continue assim! 💙';
  } else {
    message = `${streakDays} dias seguidos! Parabéns! 🎉`;
  }

  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Parabéns! 🎉',
      body: message,
      sound: true,
      data: {
        type: 'streak',
        streakDays,
      },
    },
    trigger: null, // Notificar imediatamente
  });

  return notificationId;
}

/**
 * Formata hora para exibição
 */
function formatTime(date: Date): string {
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${hours}h${minutes}`;
}

/**
 * Agenda notificação para cuidador sobre dose não tomada
 */
export async function scheduleCaregiverAlert(
  patientName: string,
  medicationName: string,
  scheduledTime: Date,
  hoursLate: number
): Promise<string> {
  const permissionGranted = await requestNotificationPermission();
  if (!permissionGranted) {
    return '';
  }

  const message =
    hoursLate >= 2
      ? `${patientName} não tomou ${medicationName} há ${hoursLate} horas`
      : `${patientName} não tomou ${medicationName} às ${formatTime(scheduledTime)}`;

  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Alerta de Dose Não Tomada ⚠️',
      body: message,
      sound: true,
      data: {
        type: 'caregiver_alert',
        patientName,
        medicationName,
        scheduledTime: scheduledTime.toISOString(),
      },
    },
    trigger: null, // Notificar imediatamente
  });

  return notificationId;
}

/**
 * Configura listeners de notificações
 */
export function setupNotificationListeners(
  onNotificationReceived?: (notification: Notifications.Notification) => void,
  onNotificationTapped?: (response: Notifications.NotificationResponse) => void
) {
  // Listener para quando a notificação é recebida
  if (onNotificationReceived) {
    Notifications.addNotificationReceivedListener(onNotificationReceived);
  }

  // Listener para quando o usuário toca na notificação
  if (onNotificationTapped) {
    Notifications.addNotificationResponseReceivedListener(onNotificationTapped);
  }
}

