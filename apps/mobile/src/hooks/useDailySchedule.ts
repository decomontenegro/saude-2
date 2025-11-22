import { useQuery } from '@tanstack/react-query';
import { trpc } from '../lib/trpc';
import { useMemo } from 'react';
import { format, parse, startOfDay, addDays } from 'date-fns';

export interface ScheduledDose {
  id: string;
  medicationId: string;
  medicationName: string;
  dosage: string;
  scheduledTime: Date;
  status: 'pending' | 'taken' | 'skipped' | 'delayed';
  takenAt?: Date;
  mood?: number;
  notes?: string;
}

export interface PeriodDoses {
  period: 'morning' | 'afternoon' | 'evening' | 'night';
  periodLabel: string;
  emoji: string;
  doses: ScheduledDose[];
  completed: number;
  total: number;
}

export function useDailySchedule(date: Date = new Date()) {
  const startOfSelectedDay = startOfDay(date);
  const endOfSelectedDay = addDays(startOfSelectedDay, 1);

  const { data: medications = [], isLoading: medicationsLoading, error: medicationsError } = trpc.medication.list.useQuery(
    undefined,
    {
      retry: false,
      refetchOnWindowFocus: false,
    }
  );

  const { data: logs = [], isLoading: logsLoading, error: logsError } = trpc.medicationLog.getByDateRange.useQuery(
    {
      startDate: startOfSelectedDay,
      endDate: endOfSelectedDay,
    },
    {
      retry: false,
      refetchOnWindowFocus: false,
      enabled: !medicationsError, // Only fetch logs if medications query succeeded
    }
  );

  // Log errors but don't throw
  if (medicationsError) {
    console.warn('Error loading medications:', medicationsError);
  }
  if (logsError) {
    console.warn('Error loading medication logs:', logsError);
  }

  const schedule = useMemo(() => {
    if (!medications.length) return [];

    const periods: PeriodDoses[] = [
      { period: 'morning', periodLabel: 'MANHÃ', emoji: '☀️', doses: [], completed: 0, total: 0 },
      { period: 'afternoon', periodLabel: 'TARDE', emoji: '🌤️', doses: [], completed: 0, total: 0 },
      { period: 'evening', periodLabel: 'NOITE', emoji: '🌙', doses: [], completed: 0, total: 0 },
      { period: 'night', periodLabel: 'MADRUGADA', emoji: '🌜', doses: [], completed: 0, total: 0 },
    ];

    // Generate doses for each medication
    medications.forEach((medication: any) => {
      // Skip if medication doesn't have an ID
      if (!medication.id) {
        console.warn('Medication has no ID:', medication);
        return;
      }

      const timesOfDay = medication.timesOfDay as Array<{
        time: string;
        period: string;
        instruction?: string;
      }>;

      timesOfDay.forEach((timeSlot) => {
        // Skip if time is not defined
        if (!timeSlot.time) {
          console.warn('Medication has no time defined:', medication.name, timeSlot);
          return;
        }

        const timeParts = timeSlot.time.split(':');
        const hours = parseInt(timeParts[0], 10);
        const minutes = parseInt(timeParts[1] || '0', 10);

        // Validate time values
        if (isNaN(hours) || isNaN(minutes) || hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
          console.warn('Invalid time format:', timeSlot.time, 'for medication:', medication.name);
          return;
        }

        const scheduledTime = new Date(startOfSelectedDay);
        scheduledTime.setHours(hours, minutes, 0, 0);

        // Find existing log for this dose
        const existingLog = logs.find(
          (log: any) =>
            log.medicationId === medication.id &&
            Math.abs(new Date(log.scheduledTime).getTime() - scheduledTime.getTime()) < 60000
        );

        const dose: ScheduledDose = {
          id: existingLog?.id || `${medication.id}-${timeSlot.time}`,
          medicationId: medication.id,
          medicationName: medication.name,
          dosage: medication.dosage,
          scheduledTime,
          status: (existingLog?.status as any) || 'pending',
          takenAt: existingLog?.takenAt ? new Date(existingLog.takenAt) : undefined,
          mood: existingLog?.mood || undefined,
          notes: existingLog?.notes || undefined,
        };

        // Determine period
        const hour = scheduledTime.getHours();
        let periodIndex = 0;
        if (hour >= 6 && hour < 12) periodIndex = 0; // morning
        else if (hour >= 12 && hour < 18) periodIndex = 1; // afternoon
        else if (hour >= 18 && hour < 23) periodIndex = 2; // evening
        else periodIndex = 3; // night

        periods[periodIndex].doses.push(dose);
        periods[periodIndex].total++;
        if (dose.status === 'taken') {
          periods[periodIndex].completed++;
        }
      });
    });

    // Sort doses within each period by time
    periods.forEach((period) => {
      period.doses.sort((a, b) => a.scheduledTime.getTime() - b.scheduledTime.getTime());
    });

    // Filter out empty periods
    return periods.filter((p) => p.total > 0);
  }, [medications, logs, startOfSelectedDay]);

  const totalDoses = schedule.reduce((sum, p) => sum + p.total, 0);
  const completedDoses = schedule.reduce((sum, p) => sum + p.completed, 0);
  const progress = totalDoses > 0 ? (completedDoses / totalDoses) * 100 : 0;

  return {
    schedule,
    totalDoses,
    completedDoses,
    progress: Math.round(progress),
    isLoading: medicationsLoading || logsLoading,
  };
}

