/**
 * Premium Feature Example
 * Shows how to use FeatureGate component in various scenarios
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { FeatureGate, FeatureBadge, FeatureLock } from './FeatureGate';
import { Button } from '@health-med/ui';
import { theme } from '@health-med/ui';
import { useNavigation } from '@react-navigation/native';

/**
 * Example 1: Gating an entire screen/section
 */
export const AIAssistantButton: React.FC = () => {
  const navigation = useNavigation();

  return (
    <FeatureGate
      feature="ai_assistant"
      onUpgradePress={() => navigation.navigate('Paywall' as never)}
    >
      <Button onPress={() => navigation.navigate('AIAssistant' as never)}>
        🤖 Conversar com Assistente IA
      </Button>
    </FeatureGate>
  );
};

/**
 * Example 2: Showing premium badge next to feature
 */
export const AdvancedAnalyticsCard: React.FC = () => {
  const navigation = useNavigation();

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>Análises Avançadas</Text>
        <FeatureBadge plan="premium" size="small" />
      </View>

      <FeatureGate
        feature="advanced_analytics"
        onUpgradePress={() => navigation.navigate('Paywall' as never)}
      >
        <Text style={styles.cardContent}>
          Veja gráficos detalhados de adesão, tendências e padrões de uso.
        </Text>
        <Button onPress={() => navigation.navigate('Analytics' as never)} variant="outline">
          Ver Análises
        </Button>
      </FeatureGate>
    </View>
  );
};

/**
 * Example 3: Locking a setting/option
 */
export const ThemeCustomizationOption: React.FC = () => {
  const navigation = useNavigation();

  return (
    <View style={styles.settingRow}>
      <FeatureLock
        feature="custom_themes"
        label="Personalizar Paleta de Cores"
        onPress={() => navigation.navigate('Paywall' as never)}
      />
    </View>
  );
};

/**
 * Example 4: Limiting quantity based on plan
 */
export const AddMedicationButton: React.FC = () => {
  const navigation = useNavigation();
  const [medicationCount, setMedicationCount] = React.useState(0);
  const [canAddMore, setCanAddMore] = React.useState(true);

  React.useEffect(() => {
    // Check if user can add more medications
    // This would use subscriptionService.getUsageLimits() and compare with current count
    // For now, simplified
    setCanAddMore(medicationCount < 5); // Free limit: 5 medications
  }, [medicationCount]);

  const handleAddMedication = () => {
    if (!canAddMore) {
      navigation.navigate('Paywall' as never);
    } else {
      navigation.navigate('AddMedication' as never);
    }
  };

  return (
    <View>
      <Button onPress={handleAddMedication} fullWidth>
        ➕ Adicionar Medicamento
      </Button>

      {!canAddMore && (
        <Text style={styles.limitWarning}>
          Você atingiu o limite de 5 medicamentos. Faça upgrade para Premium para adicionar
          ilimitados!
        </Text>
      )}
    </View>
  );
};

/**
 * Example 5: PDF Export with gate
 */
export const ExportPDFButton: React.FC<{ reportData: any }> = ({ reportData }) => {
  const navigation = useNavigation();

  const handleExport = () => {
    // Export logic here
    console.log('Exporting PDF...');
  };

  return (
    <FeatureGate
      feature="pdf_reports"
      onUpgradePress={() => navigation.navigate('Paywall' as never)}
      fallback={
        <View style={styles.fallbackCard}>
          <Text style={styles.fallbackTitle}>📄 Exportar Relatório em PDF</Text>
          <Text style={styles.fallbackText}>
            Disponível apenas para assinantes Premium. Gere relatórios profissionais para
            compartilhar com médicos.
          </Text>
          <Button onPress={() => navigation.navigate('Paywall' as never)}>
            Fazer Upgrade
          </Button>
        </View>
      }
    >
      <Button onPress={handleExport} variant="outline" fullWidth>
        📄 Exportar como PDF
      </Button>
    </FeatureGate>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.backgroundLight,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text,
  },
  cardContent: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.md,
    lineHeight: 20,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  limitWarning: {
    marginTop: theme.spacing.sm,
    fontSize: 12,
    color: theme.colors.warning,
    textAlign: 'center',
  },
  fallbackCard: {
    padding: theme.spacing.lg,
    backgroundColor: theme.colors.secondaryLight,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
  },
  fallbackTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  fallbackText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: theme.spacing.md,
    lineHeight: 20,
  },
});
