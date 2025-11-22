/**
 * Widget Service
 * Manages home screen widget data and updates
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { MedicationWidgetData } from '../widgets/MedicationWidget';

const WIDGET_DATA_KEY = '@health-med:widget-data';

export const widgetService = {
  /**
   * Get current widget data
   */
  async getWidgetData(): Promise<MedicationWidgetData | null> {
    try {
      const data = await AsyncStorage.getItem(WIDGET_DATA_KEY);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Failed to get widget data:', error);
      return null;
    }
  },

  /**
   * Update widget data
   * Call this whenever medication data changes
   */
  async updateWidgetData(data: MedicationWidgetData): Promise<void> {
    try {
      await AsyncStorage.setItem(WIDGET_DATA_KEY, JSON.stringify(data));

      // Trigger widget update on iOS
      if (typeof SharedStorage !== 'undefined') {
        // @ts-expect-error - SharedStorage is provided by native widget extension
        await SharedStorage.set(JSON.stringify(data));
      }

      // Trigger widget update on Android
      if (typeof RNWidget !== 'undefined') {
        // @ts-expect-error - RNWidget is provided by react-native-android-widget
        await RNWidget.updateWidget('MedicationWidget', data);
      }

      console.log('✅ Widget data updated');
    } catch (error) {
      console.error('Failed to update widget data:', error);
    }
  },

  /**
   * Calculate widget data from medications
   */
  async calculateWidgetData(params: {
    medications: Array<{
      id: string;
      name: string;
      dosage: string;
      timesOfDay?: any;
    }>;
    logs: Array<{
      id: string;
      medicationId: string;
      scheduledTime: Date;
      status: 'taken' | 'skipped' | 'pending' | 'delayed';
    }>;
    streak: number;
  }): Promise<MedicationWidgetData> {
    const { medications, logs, streak } = params;

    // Get today's logs
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayLogs = logs.filter((log) => {
      const logDate = new Date(log.scheduledTime);
      return logDate >= today && logDate < tomorrow;
    });

    // Calculate stats
    const todayStats = {
      total: todayLogs.length,
      taken: todayLogs.filter((log) => log.status === 'taken').length,
      pending: todayLogs.filter((log) => log.status === 'pending').length,
    };

    // Find next medication
    const now = new Date();
    const upcomingLogs = todayLogs
      .filter((log) => {
        const logTime = new Date(log.scheduledTime);
        return logTime > now && log.status === 'pending';
      })
      .sort((a, b) => {
        return new Date(a.scheduledTime).getTime() - new Date(b.scheduledTime).getTime();
      });

    let nextMedication: MedicationWidgetData['nextMedication'] = undefined;

    if (upcomingLogs.length > 0) {
      const nextLog = upcomingLogs[0];
      const medication = medications.find((m) => m.id === nextLog.medicationId);

      if (medication) {
        const time = new Date(nextLog.scheduledTime);
        const hours = time.getHours().toString().padStart(2, '0');
        const minutes = time.getMinutes().toString().padStart(2, '0');

        nextMedication = {
          name: medication.name,
          time: `${hours}:${minutes}`,
          dosage: medication.dosage,
        };
      }
    }

    return {
      nextMedication,
      todayStats,
      streak,
    };
  },

  /**
   * Refresh widget with latest data
   * Call this after logging a dose or updating medications
   */
  async refreshWidget(params: {
    medications: any[];
    logs: any[];
    streak: number;
  }): Promise<void> {
    try {
      const widgetData = await this.calculateWidgetData(params);
      await this.updateWidgetData(widgetData);
    } catch (error) {
      console.error('Failed to refresh widget:', error);
    }
  },

  /**
   * Clear widget data (on logout)
   */
  async clearWidgetData(): Promise<void> {
    try {
      await AsyncStorage.removeItem(WIDGET_DATA_KEY);

      // Clear iOS widget
      if (typeof SharedStorage !== 'undefined') {
        // @ts-expect-error - SharedStorage is provided by native widget extension
        await SharedStorage.set(JSON.stringify(null));
      }

      // Clear Android widget
      if (typeof RNWidget !== 'undefined') {
        // @ts-expect-error - RNWidget is provided by react-native-android-widget
        await RNWidget.updateWidget('MedicationWidget', null);
      }

      console.log('✅ Widget data cleared');
    } catch (error) {
      console.error('Failed to clear widget data:', error);
    }
  },
};

/**
 * Hook for widget data management
 */
export function useWidgetData() {
  const [widgetData, setWidgetData] = React.useState<MedicationWidgetData | null>(null);

  React.useEffect(() => {
    // Load initial data
    widgetService.getWidgetData().then(setWidgetData);
  }, []);

  const updateWidget = React.useCallback(
    async (params: { medications: any[]; logs: any[]; streak: number }) => {
      const data = await widgetService.calculateWidgetData(params);
      setWidgetData(data);
      await widgetService.updateWidgetData(data);
    },
    []
  );

  const clearWidget = React.useCallback(async () => {
    setWidgetData(null);
    await widgetService.clearWidgetData();
  }, []);

  return {
    widgetData,
    updateWidget,
    clearWidget,
  };
}

import React from 'react';
