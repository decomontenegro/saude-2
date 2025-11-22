import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import { Card } from '@health-med/ui';
import { theme } from '@health-med/ui';
import { useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { HistoryStackParamList } from '../../navigation/HistoryStack';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

type DayDetailsRouteProp = RouteProp<HistoryStackParamList, 'DayDetails'>;

export function DayDetailsScreen() {
  const route = useRoute<DayDetailsRouteProp>();
  const { date } = route.params;
  const dayDate = parseISO(date);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>
          {format(dayDate, "EEEE, d 'de' MMMM", { locale: ptBR })}
        </Text>

        <Card style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Resumo do Dia</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Doses programadas:</Text>
            <Text style={styles.summaryValue}>5</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Doses tomadas:</Text>
            <Text style={styles.summaryValue}>4</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Taxa de adesão:</Text>
            <Text style={[styles.summaryValue, { color: theme.colors.success }]}>80%</Text>
          </View>
        </Card>

        <Card style={styles.medicationsCard}>
          <Text style={styles.sectionTitle}>Medicamentos do Dia</Text>
          <Text style={styles.placeholderText}>
            Em desenvolvimento: Detalhes completos dos medicamentos serão exibidos aqui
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
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.lg,
    textTransform: 'capitalize',
  },
  summaryCard: {
    marginBottom: theme.spacing.lg,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm,
  },
  summaryLabel: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
  },
  medicationsCard: {
    marginBottom: theme.spacing.lg,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  placeholderText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    fontStyle: 'italic',
  },
});

