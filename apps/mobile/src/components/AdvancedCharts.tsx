import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, ScrollView } from 'react-native';
import { theme } from '@health-med/ui';
import { trpc } from '../lib/trpc';
import { LineChart } from './LineChart';
import { BarChart } from './BarChart';
import { PieChart, PieChartDataItem } from './PieChart';

type ChartType = 'trend' | 'heatmap' | 'distribution';
type Period = '7d' | '30d' | '90d' | '365d';

const CHART_TABS = [
  { id: 'trend' as ChartType, label: 'Tendências', icon: '📈' },
  { id: 'heatmap' as ChartType, label: 'Heatmap', icon: '🔥' },
  { id: 'distribution' as ChartType, label: 'Distribuição', icon: '📊' },
];

const PERIOD_OPTIONS = [
  { value: '7d' as Period, label: '7 dias' },
  { value: '30d' as Period, label: '30 dias' },
  { value: '90d' as Period, label: '90 dias' },
  { value: '365d' as Period, label: '1 ano' },
];

export interface AdvancedChartsProps {
  width?: number;
}

export function AdvancedCharts({ width = 340 }: AdvancedChartsProps) {
  const [selectedChart, setSelectedChart] = useState<ChartType>('trend');
  const [selectedPeriod, setSelectedPeriod] = useState<Period>('30d');

  // Query trend data
  const {
    data: trendData,
    isLoading: trendLoading,
    error: trendError,
  } = trpc.statistics.getTrendData.useQuery(
    { period: selectedPeriod },
    { enabled: selectedChart === 'trend' }
  );

  // Query heatmap data
  const {
    data: heatmapData,
    isLoading: heatmapLoading,
    error: heatmapError,
  } = trpc.statistics.getHeatmapData.useQuery(
    { period: selectedPeriod },
    { enabled: selectedChart === 'heatmap' }
  );

  // Query distribution data
  const {
    data: distributionData,
    isLoading: distributionLoading,
    error: distributionError,
  } = trpc.statistics.getDistributionData.useQuery(undefined, {
    enabled: selectedChart === 'distribution',
  });

  // Transform data for LineChart
  const lineChartData = useMemo(() => {
    if (!trendData?.data) return [];
    return trendData.data.map((item) => ({
      label: item.date,
      value: item.adesao,
    }));
  }, [trendData]);

  // Transform data for BarChart
  const barChartData = useMemo(() => {
    if (!heatmapData) return [];
    return heatmapData.map((item) => ({
      label: item.periodo,
      value: item.esquecidos,
      total: item.total,
    }));
  }, [heatmapData]);

  // Transform data for PieChart
  const pieChartData = useMemo(() => {
    if (!distributionData) return [];
    return distributionData.map(
      (item): PieChartDataItem => ({
        label: item.periodo,
        value: item.quantidade,
        percentage: item.porcentagem,
        color: item.fill,
      })
    );
  }, [distributionData]);

  const isLoading = trendLoading || heatmapLoading || distributionLoading;
  const error = trendError || heatmapError || distributionError;

  return (
    <View style={styles.container}>
      {/* Chart Type Tabs */}
      <View style={styles.tabsContainer}>
        {CHART_TABS.map((tab) => (
          <TouchableOpacity
            key={tab.id}
            style={[styles.tab, selectedChart === tab.id && styles.tabActive]}
            onPress={() => setSelectedChart(tab.id)}
            activeOpacity={0.7}
          >
            <Text style={styles.tabIcon}>{tab.icon}</Text>
            <Text style={[styles.tabLabel, selectedChart === tab.id && styles.tabLabelActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Period Selector (only for trend and heatmap) */}
      {(selectedChart === 'trend' || selectedChart === 'heatmap') && (
        <View style={styles.periodContainer}>
          {PERIOD_OPTIONS.map((option) => (
            <TouchableOpacity
              key={option.value}
              style={[styles.periodButton, selectedPeriod === option.value && styles.periodButtonActive]}
              onPress={() => setSelectedPeriod(option.value)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.periodButtonText,
                  selectedPeriod === option.value && styles.periodButtonTextActive,
                ]}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Chart Content */}
      <View style={styles.chartContainer}>
        {isLoading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={styles.loadingText}>Carregando dados...</Text>
          </View>
        )}

        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>Erro ao carregar dados</Text>
            <Text style={styles.errorSubtext}>{error.message}</Text>
          </View>
        )}

        {!isLoading && !error && (
          <>
            {/* Trend Chart */}
            {selectedChart === 'trend' && (
              <View>
                {trendData?.stats && (
                  <View style={styles.statsContainer}>
                    <View style={styles.statCard}>
                      <Text style={styles.statLabel}>Média</Text>
                      <Text style={styles.statValue}>{trendData.stats.media}%</Text>
                    </View>
                    <View style={styles.statCard}>
                      <Text style={styles.statLabel}>Melhor Dia</Text>
                      <Text style={styles.statValue}>{trendData.stats.melhorDia}%</Text>
                    </View>
                    <View style={styles.statCard}>
                      <Text style={styles.statLabel}>Dias Perfeitos</Text>
                      <Text style={styles.statValue}>{trendData.stats.diasPerfeitos}</Text>
                    </View>
                  </View>
                )}
                <LineChart
                  data={lineChartData}
                  width={width}
                  height={220}
                  color={theme.colors.primary}
                  showDots={lineChartData.length <= 31}
                  fillArea={true}
                />
              </View>
            )}

            {/* Heatmap Chart */}
            {selectedChart === 'heatmap' && (
              <View>
                <Text style={styles.chartTitle}>Medicamentos Esquecidos por Período</Text>
                <BarChart
                  data={barChartData}
                  width={width}
                  height={220}
                  color="#FF6B6B"
                  showLabels={true}
                  showValues={true}
                />
              </View>
            )}

            {/* Distribution Chart */}
            {selectedChart === 'distribution' && (
              <View>
                <Text style={styles.chartTitle}>Distribuição de Medicamentos</Text>
                <PieChart
                  data={pieChartData}
                  width={width}
                  height={300}
                  showLabels={true}
                  showLegend={true}
                />
              </View>
            )}
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  tabsContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    backgroundColor: theme.colors.background,
    borderRadius: 8,
    padding: 4,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  tabActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  tabIcon: {
    fontSize: 16,
    marginRight: 4,
  },
  tabLabel: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    fontWeight: '500',
  },
  tabLabelActive: {
    color: theme.colors.primary,
    fontWeight: '600',
  },
  periodContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 8,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  periodButtonActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  periodButtonText: {
    fontSize: 11,
    color: theme.colors.textSecondary,
    fontWeight: '500',
  },
  periodButtonTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  chartContainer: {
    minHeight: 250,
  },
  loadingContainer: {
    height: 250,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  errorContainer: {
    height: 250,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: theme.colors.error,
    fontWeight: '600',
    marginBottom: 8,
  },
  errorSubtext: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  chartTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 16,
    textAlign: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 8,
  },
  statCard: {
    flex: 1,
    backgroundColor: theme.colors.background,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 10,
    color: theme.colors.textSecondary,
    marginBottom: 4,
    textTransform: 'uppercase',
    fontWeight: '500',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
});
