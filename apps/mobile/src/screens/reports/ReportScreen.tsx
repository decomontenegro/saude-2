import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Card, Button } from '@health-med/ui';
import { theme } from '@health-med/ui';
import { trpc } from '../../lib/trpc';
import { generateAndSharePDF } from '../../services/pdfGenerator';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Platform } from 'react-native';

const isWeb = Platform.OS === 'web';

// Safe import of DateTimePicker (only on native) - lazy load
function getDateTimePicker() {
  if (isWeb) {
    return null;
  }
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('@react-native-community/datetimepicker').default;
  } catch (error) {
    return null;
  }
}

type PeriodOption = 'week' | 'month' | 'custom';

export function ReportScreen() {
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodOption>('week');
  const [startDate, setStartDate] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() - 7);
    return date;
  });
  const [endDate, setEndDate] = useState(new Date());
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const [reportData, setReportData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  const generateReportMutation = trpc.report.generateReportData.useQuery(
    {
      startDate,
      endDate,
    },
    {
      enabled: false, // Só busca quando clicar em gerar
    }
  );

  const handlePeriodChange = (period: PeriodOption) => {
    setSelectedPeriod(period);
    const now = new Date();
    const newStartDate = new Date();

    switch (period) {
      case 'week':
        newStartDate.setDate(now.getDate() - 7);
        break;
      case 'month':
        newStartDate.setMonth(now.getMonth() - 1);
        break;
      case 'custom':
        // Mantém as datas atuais
        return;
    }

    setStartDate(newStartDate);
    setEndDate(now);
  };

  const handleGenerate = async () => {
    if (startDate >= endDate) {
      Alert.alert('Erro', 'A data inicial deve ser anterior à data final');
      return;
    }

    setIsGenerating(true);
    setIsLoading(true);
    try {
      // Buscar dados do relatório
      const result = await generateReportMutation.refetch();
      
      if (result.data) {
        setReportData(result.data);
        // Gerar e compartilhar PDF
        await generateAndSharePDF(result.data);
        Alert.alert('Sucesso', 'Relatório gerado com sucesso!');
      }
    } catch (error: any) {
      Alert.alert('Erro', error.message || 'Erro ao gerar relatório');
    } finally {
      setIsGenerating(false);
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Card style={styles.headerCard}>
          <Text style={styles.headerTitle}>Gerar Relatório PDF</Text>
          <Text style={styles.headerDescription}>
            Selecione o período e gere um relatório completo da sua adesão medicamentosa
          </Text>
        </Card>

        {/* Seleção de Período */}
        <Card style={styles.periodCard}>
          <Text style={styles.sectionTitle}>Período</Text>
          <View style={styles.periodButtons}>
            <TouchableOpacity
              style={[
                styles.periodButton,
                selectedPeriod === 'week' && styles.periodButtonActive,
              ]}
              onPress={() => handlePeriodChange('week')}
            >
              <Text
                style={[
                  styles.periodButtonText,
                  selectedPeriod === 'week' && styles.periodButtonTextActive,
                ]}
              >
                Última Semana
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.periodButton,
                selectedPeriod === 'month' && styles.periodButtonActive,
              ]}
              onPress={() => handlePeriodChange('month')}
            >
              <Text
                style={[
                  styles.periodButtonText,
                  selectedPeriod === 'month' && styles.periodButtonTextActive,
                ]}
              >
                Último Mês
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.periodButton,
                selectedPeriod === 'custom' && styles.periodButtonActive,
              ]}
              onPress={() => handlePeriodChange('custom')}
            >
              <Text
                style={[
                  styles.periodButtonText,
                  selectedPeriod === 'custom' && styles.periodButtonTextActive,
                ]}
              >
                Personalizado
              </Text>
            </TouchableOpacity>
          </View>

          {/* Seleção de Datas */}
          <View style={styles.dateContainer}>
            <View style={styles.dateInput}>
              <Text style={styles.dateLabel}>Data Inicial</Text>
              <TouchableOpacity
                style={styles.dateButton}
                onPress={() => setShowStartPicker(true)}
              >
                <Text style={styles.dateButtonText}>
                  {format(startDate, "d 'de' MMMM 'de' yyyy", { locale: ptBR })}
                </Text>
              </TouchableOpacity>
              {showStartPicker && !isWeb && Platform.OS === 'android' && (() => {
                const Picker = getDateTimePicker();
                return Picker ? (
                  <Picker
                    value={startDate}
                    mode="date"
                    display="default"
                    onChange={(event, selectedDate) => {
                      setShowStartPicker(false);
                      if (selectedDate) {
                        setStartDate(selectedDate);
                      }
                    }}
                  />
                ) : null;
              })()}
              {showStartPicker && !isWeb && Platform.OS === 'ios' && (() => {
                const Picker = getDateTimePicker();
                return Picker ? (
                  <Picker
                    value={startDate}
                    mode="date"
                    display="spinner"
                    onChange={(event, selectedDate) => {
                      if (selectedDate) {
                        setStartDate(selectedDate);
                      }
                    }}
                  />
                ) : null;
              })()}
              {showStartPicker && isWeb && (
                <input
                  type="date"
                  value={format(startDate, 'yyyy-MM-dd')}
                  onChange={(e) => {
                    if (e.target.value) {
                      setStartDate(new Date(e.target.value));
                      setShowStartPicker(false);
                    }
                  }}
                  style={{
                    padding: '8px',
                    borderRadius: '8px',
                    border: '1px solid #ccc',
                    fontSize: '16px',
                  }}
                />
              )}
            </View>

            <View style={styles.dateInput}>
              <Text style={styles.dateLabel}>Data Final</Text>
              <TouchableOpacity
                style={styles.dateButton}
                onPress={() => setShowEndPicker(true)}
              >
                <Text style={styles.dateButtonText}>
                  {format(endDate, "d 'de' MMMM 'de' yyyy", { locale: ptBR })}
                </Text>
              </TouchableOpacity>
              {showEndPicker && !isWeb && Platform.OS === 'android' && (() => {
                const Picker = getDateTimePicker();
                return Picker ? (
                  <Picker
                    value={endDate}
                    mode="date"
                    display="default"
                    onChange={(event, selectedDate) => {
                      setShowEndPicker(false);
                      if (selectedDate) {
                        setEndDate(selectedDate);
                      }
                    }}
                  />
                ) : null;
              })()}
              {showEndPicker && !isWeb && Platform.OS === 'ios' && (() => {
                const Picker = getDateTimePicker();
                return Picker ? (
                  <Picker
                    value={endDate}
                    mode="date"
                    display="spinner"
                    onChange={(event, selectedDate) => {
                      if (selectedDate) {
                        setEndDate(selectedDate);
                      }
                    }}
                  />
                ) : null;
              })()}
              {showEndPicker && isWeb && (
                <input
                  type="date"
                  value={format(endDate, 'yyyy-MM-dd')}
                  onChange={(e) => {
                    if (e.target.value) {
                      setEndDate(new Date(e.target.value));
                      setShowEndPicker(false);
                    }
                  }}
                  style={{
                    padding: '8px',
                    borderRadius: '8px',
                    border: '1px solid #ccc',
                    fontSize: '16px',
                  }}
                />
              )}
            </View>
          </View>
        </Card>

        {/* Preview de Informações */}
        {reportData && (
          <Card style={styles.previewCard}>
            <Text style={styles.sectionTitle}>Preview do Relatório</Text>
            <View style={styles.previewGrid}>
              <View style={styles.previewItem}>
                <Text style={styles.previewLabel}>Taxa de Adesão</Text>
                <Text style={[styles.previewValue, { color: theme.colors.primary }]}>
                  {reportData.summary.adherenceRate}%
                </Text>
              </View>
              <View style={styles.previewItem}>
                <Text style={styles.previewLabel}>Medicamentos</Text>
                <Text style={styles.previewValue}>{reportData.summary.totalMedications}</Text>
              </View>
              <View style={styles.previewItem}>
                <Text style={styles.previewLabel}>Doses Totais</Text>
                <Text style={styles.previewValue}>{reportData.summary.totalDoses}</Text>
              </View>
              <View style={styles.previewItem}>
                <Text style={styles.previewLabel}>Doses Tomadas</Text>
                <Text style={[styles.previewValue, { color: theme.colors.success }]}>
                  {reportData.summary.takenDoses}
                </Text>
              </View>
            </View>
          </Card>
        )}

        {/* Botão Gerar */}
        <Button
          onPress={handleGenerate}
          disabled={isGenerating}
          style={styles.generateButton}
        >
          {isGenerating ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color={theme.colors.textInverted} />
              <Text style={styles.generateButtonText}>Gerando...</Text>
            </View>
          ) : (
            'Gerar e Compartilhar PDF'
          )}
        </Button>

        <Text style={styles.infoText}>
          O relatório será gerado em PDF e você poderá compartilhá-lo por email, WhatsApp ou salvar
          no dispositivo.
        </Text>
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
  periodCard: {
    marginBottom: theme.spacing.lg,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  periodButtons: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  periodButton: {
    flex: 1,
    padding: theme.spacing.sm,
    borderRadius: 8,
    backgroundColor: theme.colors.surface,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
  },
  periodButtonActive: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primaryLight,
  },
  periodButtonText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  periodButtonTextActive: {
    color: theme.colors.primary,
    fontWeight: '600',
  },
  dateContainer: {
    gap: theme.spacing.md,
  },
  dateInput: {
    marginBottom: theme.spacing.sm,
  },
  dateLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  dateButton: {
    padding: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  dateButtonText: {
    fontSize: 16,
    color: theme.colors.text,
  },
  previewCard: {
    marginBottom: theme.spacing.lg,
  },
  previewGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
  },
  previewItem: {
    flex: 1,
    minWidth: '45%',
    padding: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderRadius: 8,
  },
  previewLabel: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginBottom: 4,
  },
  previewValue: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.text,
  },
  generateButton: {
    marginBottom: theme.spacing.md,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  generateButtonText: {
    color: theme.colors.textInverted,
    fontSize: 16,
    fontWeight: '600',
  },
  infoText: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },
});

