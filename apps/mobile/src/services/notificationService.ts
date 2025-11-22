/**
 * Push Notification Service
 * Handles notification permissions, scheduling, and delivery
 */

import React from 'react';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const PUSH_TOKEN_KEY = '@health-med:push-token';
const NOTIFICATIONS_ENABLED_KEY = '@health-med:notifications-enabled';

/**
 * Configure notification handler
 * Determines how notifications are displayed when app is in foreground
 */
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

/**
 * Notification service
 */
export const notificationService = {
  /**
   * Initialize notification service
   * Call this on app startup
   */
  async initialize(): Promise<void> {
    if (!Device.isDevice) {
      console.log('Notifications only work on physical devices');
      return;
    }

    // Request permissions
    const token = await this.registerForPushNotifications();
    if (token) {
      console.log('Push notification token:', token);
      await AsyncStorage.setItem(PUSH_TOKEN_KEY, token);
    }

    // Set up notification channels (Android)
    if (Platform.OS === 'android') {
      await this.setupAndroidChannels();
    }
  },

  /**
   * Request permission and get push token
   */
  async registerForPushNotifications(): Promise<string | null> {
    if (!Device.isDevice) {
      return null;
    }

    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        console.log('Failed to get push token - permission not granted');
        await AsyncStorage.setItem(NOTIFICATIONS_ENABLED_KEY, 'false');
        return null;
      }

      // Get the token
      const token = (await Notifications.getExpoPushTokenAsync()).data;
      await AsyncStorage.setItem(NOTIFICATIONS_ENABLED_KEY, 'true');

      return token;
    } catch (error) {
      console.error('Error getting push token:', error);
      return null;
    }
  },

  /**
   * Setup Android notification channels
   */
  async setupAndroidChannels(): Promise<void> {
    if (Platform.OS !== 'android') return;

    // Medication reminders channel
    await Notifications.setNotificationChannelAsync('medication-reminders', {
      name: 'Lembretes de Medicamentos',
      description: 'Notificações para lembrar de tomar medicamentos',
      importance: Notifications.AndroidImportance.HIGH,
      sound: 'default',
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#78A8CF',
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
    });

    // Low stock alerts channel
    await Notifications.setNotificationChannelAsync('inventory-alerts', {
      name: 'Alertas de Estoque',
      description: 'Notificações sobre estoque baixo ou vencimento',
      importance: Notifications.AndroidImportance.DEFAULT,
      sound: 'default',
    });

    // General notifications channel
    await Notifications.setNotificationChannelAsync('general', {
      name: 'Geral',
      description: 'Notificações gerais do app',
      importance: Notifications.AndroidImportance.DEFAULT,
      sound: 'default',
    });
  },

  /**
   * Schedule medication reminder
   */
  async scheduleMedicationReminder(params: {
    medicationId: string;
    medicationName: string;
    dosage: string;
    scheduledTime: Date;
  }): Promise<string> {
    const { medicationId, medicationName, dosage, scheduledTime } = params;

    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: `⏰ Hora do medicamento`,
        body: `${medicationName} - ${dosage}`,
        data: {
          type: 'medication-reminder',
          medicationId,
        },
        sound: 'default',
        badge: 1,
        categoryIdentifier: 'medication',
      },
      trigger: {
        date: scheduledTime,
        channelId: 'medication-reminders',
      },
    });

    return notificationId;
  },

  /**
   * Schedule recurring medication reminders
   */
  async scheduleRecurringReminder(params: {
    medicationId: string;
    medicationName: string;
    dosage: string;
    times: string[]; // ["08:00", "14:00", "20:00"]
  }): Promise<string[]> {
    const { medicationId, medicationName, dosage, times } = params;
    const notificationIds: string[] = [];

    for (const time of times) {
      const [hours, minutes] = time.split(':').map(Number);

      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: `⏰ Hora do medicamento`,
          body: `${medicationName} - ${dosage}`,
          data: {
            type: 'medication-reminder',
            medicationId,
          },
          sound: 'default',
          badge: 1,
          categoryIdentifier: 'medication',
        },
        trigger: {
          hour: hours,
          minute: minutes,
          repeats: true,
          channelId: 'medication-reminders',
        },
      });

      notificationIds.push(notificationId);
    }

    return notificationIds;
  },

  /**
   * Cancel medication reminder
   */
  async cancelMedicationReminder(notificationId: string): Promise<void> {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  },

  /**
   * Cancel all medication reminders for a medication
   */
  async cancelAllMedicationReminders(medicationId: string): Promise<void> {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();

    const toCancel = scheduled.filter(
      (notification) =>
        notification.content.data?.type === 'medication-reminder' &&
        notification.content.data?.medicationId === medicationId
    );

    await Promise.all(
      toCancel.map((notification) =>
        Notifications.cancelScheduledNotificationAsync(notification.identifier)
      )
    );
  },

  /**
   * Send immediate notification (for testing or instant alerts)
   */
  async sendImmediateNotification(params: {
    title: string;
    body: string;
    data?: Record<string, any>;
  }): Promise<string> {
    const { title, body, data } = params;

    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data,
        sound: 'default',
      },
      trigger: null, // Send immediately
    });

    return notificationId;
  },

  /**
   * Schedule low stock alert
   */
  async scheduleInventoryAlert(params: {
    medicationName: string;
    stockQuantity: number;
    alertThreshold: number;
  }): Promise<string> {
    const { medicationName, stockQuantity, alertThreshold } = params;

    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: `⚠️ Estoque baixo`,
        body: `${medicationName} está com apenas ${stockQuantity} unidades (alerta em ${alertThreshold})`,
        data: {
          type: 'inventory-alert',
          medicationName,
        },
        sound: 'default',
        channelId: 'inventory-alerts',
      },
      trigger: null, // Send immediately
    });

    return notificationId;
  },

  /**
   * Schedule expiration alert
   */
  async scheduleExpirationAlert(params: {
    medicationName: string;
    expirationDate: Date;
    daysUntilExpiration: number;
  }): Promise<string> {
    const { medicationName, expirationDate, daysUntilExpiration } = params;

    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: `⚠️ Medicamento vencendo`,
        body: `${medicationName} vence em ${daysUntilExpiration} dias`,
        data: {
          type: 'expiration-alert',
          medicationName,
          expirationDate: expirationDate.toISOString(),
        },
        sound: 'default',
        channelId: 'inventory-alerts',
      },
      trigger: null,
    });

    return notificationId;
  },

  /**
   * Get all scheduled notifications
   */
  async getAllScheduledNotifications(): Promise<Notifications.NotificationRequest[]> {
    return await Notifications.getAllScheduledNotificationsAsync();
  },

  /**
   * Cancel all notifications
   */
  async cancelAllNotifications(): Promise<void> {
    await Notifications.cancelAllScheduledNotificationsAsync();
  },

  /**
   * Get badge count
   */
  async getBadgeCount(): Promise<number> {
    return await Notifications.getBadgeCountAsync();
  },

  /**
   * Set badge count
   */
  async setBadgeCount(count: number): Promise<void> {
    await Notifications.setBadgeCountAsync(count);
  },

  /**
   * Clear badge
   */
  async clearBadge(): Promise<void> {
    await Notifications.setBadgeCountAsync(0);
  },

  /**
   * Check if notifications are enabled
   */
  async areNotificationsEnabled(): Promise<boolean> {
    const enabled = await AsyncStorage.getItem(NOTIFICATIONS_ENABLED_KEY);
    return enabled === 'true';
  },

  /**
   * Get push token
   */
  async getPushToken(): Promise<string | null> {
    return await AsyncStorage.getItem(PUSH_TOKEN_KEY);
  },

  /**
   * Add notification received listener
   */
  addNotificationReceivedListener(
    callback: (notification: Notifications.Notification) => void
  ): Notifications.Subscription {
    return Notifications.addNotificationReceivedListener(callback);
  },

  /**
   * Add notification response listener (when user taps notification)
   */
  addNotificationResponseListener(
    callback: (response: Notifications.NotificationResponse) => void
  ): Notifications.Subscription {
    return Notifications.addNotificationResponseReceivedListener(callback);
  },
};

/**
 * Hook for handling notification taps
 */
export function useNotificationHandler(
  onNotificationTap: (data: any) => void
) {
  React.useEffect(() => {
    const subscription = notificationService.addNotificationResponseListener((response) => {
      const data = response.notification.request.content.data;
      onNotificationTap(data);
    });

    return () => subscription.remove();
  }, [onNotificationTap]);
}

/**
 * Hook for handling received notifications (while app is open)
 */
export function useNotificationReceived(
  onNotificationReceived: (notification: Notifications.Notification) => void
) {
  React.useEffect(() => {
    const subscription = notificationService.addNotificationReceivedListener(
      onNotificationReceived
    );

    return () => subscription.remove();
  }, [onNotificationReceived]);
}
