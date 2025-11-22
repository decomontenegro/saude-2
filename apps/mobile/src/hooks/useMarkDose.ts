import { useMutation, useQueryClient } from '@tanstack/react-query';
import { trpc } from '../lib/trpc';
import { Alert } from 'react-native';

export function useMarkDose() {
  const queryClient = useQueryClient();
  const utils = trpc.useUtils();

  const markAsTaken = trpc.medicationLog.markAsTaken.useMutation({
    onSuccess: () => {
      utils.medication.getTodaySchedule.invalidate();
      utils.medicationLog.getByDateRange.invalidate();
      utils.user.getStats.invalidate();
    },
    onError: (error) => {
      Alert.alert('Erro', error.message || 'Não foi possível marcar como tomado');
    },
  });

  const markAsSkipped = trpc.medicationLog.markAsSkipped.useMutation({
    onSuccess: () => {
      utils.medication.getTodaySchedule.invalidate();
      utils.medicationLog.getByDateRange.invalidate();
    },
    onError: (error) => {
      Alert.alert('Erro', error.message || 'Não foi possível pular a dose');
    },
  });

  return {
    markAsTaken: (data: {
      medicationId: string;
      scheduledTime: Date;
      mood?: number;
      notes?: string;
    }) => markAsTaken.mutate(data),
    markAsSkipped: (data: {
      medicationId: string;
      scheduledTime: Date;
      skipReason?: string;
    }) => markAsSkipped.mutate(data),
    isLoading: markAsTaken.isPending || markAsSkipped.isPending,
  };
}

