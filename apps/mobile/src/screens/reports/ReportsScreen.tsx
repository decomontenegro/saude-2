import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { theme } from '@health-med/ui';
import { useThemedStyles } from '../../hooks/useThemedStyles';
import { Card } from '@health-med/ui';
import { Icon } from '../../components/Icon';
import { trpc } from '../../lib/trpc';
import { generateAdherenceReport, generateHistoryReport, generateInventoryReport, sharePDF } from '../../utils/pdfGenerator';

type ReportType = 'adherence' | 'history' | 'inventory';

interface ReportOption {
  id: ReportType;
  title: string;
  description: string;
  icon: string;
  color: string;
}

const REPORT_OPTIONS: ReportOption[] = [
  {
    id: 'adherence',
    title: 'Relatório de Adesão',
    description: 'Taxa de adesão e estatísticas detalhadas por medicamento',
    icon: 'chart',
    color: '#78A8CF',
  },
  {
    id: 'history',
    title: 'Histórico de Medicamentos',
    description: 'Registro completo de todas as doses tomadas e eventos',
    icon: 'calendar',
    color: '#A8D5BA',
  },
  {
    id: 'inventory',
    title: 'Relatório de Inventário',
    description: 'Status do estoque, validades e alertas',
    icon: 'package',
    color: '#FFC857',
  },
];

export function ReportsScreen() {
  const themedStyles = useThemedStyles();
  const [generatingReport, setGeneratingReport] = useState<ReportType | null>(null);

  // Get user data for reports
  const { data: user } = trpc.user.me.useQuery();

  const dynamicStyles = {
    title: {
      fontSize: themedStyles.typography.h2.fontSize,
      fontWeight: themedStyles.typography.h2.fontWeight,
      color: themedStyles.colors.text,
    },
    subtitle: {
      fontSize: themedStyles.typography.bodySmall.fontSize,
      color: themedStyles.colors.textSecondary,
      marginTop: 4,
    },
    reportTitle: {
      fontSize: themedStyles.typography.body.fontSize,
      fontWeight: '600' as const,
      color: themedStyles.colors.text,
    },
    reportDescription: {
      fontSize: themedStyles.typography.bodySmall.fontSize,
      color: themedStyles.colors.textSecondary,
      marginTop: 4,
      lineHeight: 20,
    },
  };

  const handleGenerateReport = async (reportType: ReportType) => {
    if (!user) {
      Alert.alert('Erro', 'Usuário não encontrado');
      return;
    }

    setGeneratingReport(reportType);

    try {
      let filePath: string;

      switch (reportType) {
        case 'adherence':
          // Mock data - in real app, fetch from tRPC
          const adherenceData = {
            userName: user.name,
            period: {
              start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
              end: new Date(),
            },
            overallAdherence: 85.5,
            totalDoses: 120,
            takenDoses: 103,
            missedDoses: 17,
            medications: [
              {
                name: 'Losartana',
                dosage: '50mg',
                adherence: 90.0,
                totalDoses: 30,
                takenDoses: 27,
              },
              {
                name: 'Metformina',
                dosage: '850mg',
                adherence: 83.3,
                totalDoses: 60,
                takenDoses: 50,
              },
            ],
          };
          filePath = await generateAdherenceReport(adherenceData);
          break;

        case 'history':
          const historyData = {
            userName: user.name,
            period: {
              start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
              end: new Date(),
            },
            medications: [
              {
                name: 'Losartana',
                dosage: '50mg',
                frequency: 'Uma vez ao dia',
                startDate: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
                totalDoses: 30,
                logs: [
                  {
                    date: new Date(),
                    time: '08:00',
                    status: 'taken',
                    notes: 'Tomado com café da manhã',
                  },
                  {
                    date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
                    time: '08:00',
                    status: 'taken',
                  },
                ],
              },
            ],
          };
          filePath = await generateHistoryReport(historyData);
          break;

        case 'inventory':
          const inventoryData = {
            userName: user.name,
            generatedDate: new Date(),
            medications: [
              {
                name: 'Losartana',
                dosage: '50mg',
                stockQuantity: 15,
                alertThreshold: 10,
                expirationDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
                isLowStock: false,
                isExpiring: true,
                batches: [
                  {
                    batchNumber: 'L12345',
                    quantity: 15,
                    expirationDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
                    location: 'Armário',
                  },
                ],
              },
              {
                name: 'Metformina',
                dosage: '850mg',
                stockQuantity: 5,
                alertThreshold: 10,
                expirationDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
                isLowStock: true,
                isExpiring: false,
                batches: [],
              },
            ],
          };
          filePath = await generateInventoryReport(inventoryData);
          break;

        default:
          throw new Error('Unknown report type');
      }

      // Share the generated file
      await sharePDF(filePath);

      Alert.alert(
        'Sucesso',
        'Relatório gerado com sucesso!',
        [{ text: 'OK' }]
      );
    } catch (error) {
      console.error('Error generating report:', error);
      Alert.alert(
        'Erro',
        'Não foi possível gerar o relatório. Tente novamente.',
        [{ text: 'OK' }]
      );
    } finally {
      setGeneratingReport(null);
    }
  };

  const renderReportOption = (option: ReportOption) => {
    const isGenerating = generatingReport === option.id;

    return (
      <TouchableOpacity
        key={option.id}
        onPress={() => handleGenerateReport(option.id)}
        disabled={isGenerating || !!generatingReport}
        activeOpacity={0.7}
      >
        <Card style={styles.reportCard}>
          <View style={styles.reportHeader}>
            <View style={[styles.iconContainer, { backgroundColor: option.color + '20' }]}>
              <Icon name={option.icon} size={28} color={option.color} />
            </View>
            <View style={styles.reportInfo}>
              <Text style={dynamicStyles.reportTitle}>{option.title}</Text>
              <Text style={dynamicStyles.reportDescription}>
                {option.description}
              </Text>
            </View>
          </View>

          <View style={styles.reportFooter}>
            {isGenerating ? (
              <View style={styles.generatingContainer}>
                <ActivityIndicator size="small" color={option.color} />
                <Text style={[styles.generatingText, { color: themedStyles.colors.textSecondary }]}>
                  Gerando relatório...
                </Text>
              </View>
            ) : (
              <View style={[styles.generateButton, { backgroundColor: option.color + '15' }]}>
                <Icon name="download" size={16} color={option.color} />
                <Text style={[styles.generateButtonText, { color: option.color }]}>
                  Gerar PDF
                </Text>
              </View>
            )}
          </View>
        </Card>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: themedStyles.colors.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={dynamicStyles.title}>Relatórios</Text>
          <Text style={dynamicStyles.subtitle}>
            Gere e compartilhe relatórios em PDF
          </Text>
        </View>

        {/* Info Card */}
        <View style={styles.infoCardContainer}>
          <Card style={[styles.infoCard, { backgroundColor: themedStyles.colors.info + '10' }]}>
            <View style={styles.infoRow}>
              <Icon name="info" size={20} color={themedStyles.colors.info} />
              <Text style={[styles.infoText, { color: themedStyles.colors.text }]}>
                Os relatórios são gerados em formato PDF e podem ser compartilhados com médicos,
                cuidadores ou salvos para seu registro pessoal.
              </Text>
            </View>
          </Card>
        </View>

        {/* Report Options */}
        <View style={styles.reportsList}>
          {REPORT_OPTIONS.map(renderReportOption)}
        </View>

        {/* Tips Section */}
        <View style={styles.tipsSection}>
          <Text style={[styles.tipsTitle, { color: themedStyles.colors.text }]}>
            Dicas
          </Text>
          <View style={styles.tipItem}>
            <Icon name="check" size={16} color={themedStyles.colors.success} />
            <Text style={[styles.tipText, { color: themedStyles.colors.textSecondary }]}>
              Compartilhe seu relatório de adesão com seu médico nas consultas
            </Text>
          </View>
          <View style={styles.tipItem}>
            <Icon name="check" size={16} color={themedStyles.colors.success} />
            <Text style={[styles.tipText, { color: themedStyles.colors.textSecondary }]}>
              Use o histórico para acompanhar sua evolução ao longo do tempo
            </Text>
          </View>
          <View style={styles.tipItem}>
            <Icon name="check" size={16} color={themedStyles.colors.success} />
            <Text style={[styles.tipText, { color: themedStyles.colors.textSecondary }]}>
              O relatório de inventário ajuda a planejar compras de medicamentos
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingBottom: theme.spacing.xl,
  },
  header: {
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.md,
  },
  infoCardContainer: {
    paddingHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
  },
  infoCard: {
    padding: theme.spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 20,
  },
  reportsList: {
    paddingHorizontal: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  reportCard: {
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.sm,
  },
  reportHeader: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  reportInfo: {
    flex: 1,
  },
  reportFooter: {
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  generateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.xs,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
  },
  generateButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  generatingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.sm,
  },
  generatingText: {
    fontSize: 13,
  },
  tipsSection: {
    marginTop: theme.spacing.xl,
    paddingHorizontal: theme.spacing.lg,
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: theme.spacing.md,
  },
  tipItem: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
    alignItems: 'flex-start',
  },
  tipText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 20,
  },
});
