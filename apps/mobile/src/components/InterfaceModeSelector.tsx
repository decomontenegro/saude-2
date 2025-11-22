import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Card } from '@health-med/ui';
import { theme } from '@health-med/ui';
import { InterfaceMode } from '@health-med/ui';
import { useInterfaceMode } from '../contexts/InterfaceModeContext';
import { Icon } from './Icon';

interface ModeOption {
  id: InterfaceMode;
  name: string;
  description: string;
  icon: string;
  features: string[];
}

const MODE_OPTIONS: ModeOption[] = [
  {
    id: 'default',
    name: 'Padrão',
    description: 'Interface equilibrada para uso geral',
    icon: 'user',
    features: [
      'Tamanho de texto padrão',
      'Densidade média',
      'Ideal para adultos confortáveis com tecnologia',
    ],
  },
  {
    id: 'simple',
    name: 'Simples',
    description: 'Textos maiores e interface simplificada',
    icon: 'eye',
    features: [
      'Textos 25% maiores',
      'Botões maiores e mais espaçados',
      'Alto contraste para melhor legibilidade',
      'Ideal para idosos ou baixa visão',
    ],
  },
  {
    id: 'caregiver',
    name: 'Cuidador',
    description: 'Visão compacta para gerenciar múltiplos pacientes',
    icon: 'users',
    features: [
      'Interface compacta e densa',
      'Visualização de múltiplos pacientes',
      'Alertas prioritários destacados',
      'Ideal para profissionais de saúde',
    ],
  },
];

interface InterfaceModeSelectorProps {
  showDescription?: boolean;
}

export const InterfaceModeSelector: React.FC<InterfaceModeSelectorProps> = ({
  showDescription = true
}) => {
  const { interfaceMode, setInterfaceMode } = useInterfaceMode();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Modo de Interface</Text>
      {showDescription && (
        <Text style={styles.description}>
          Escolha o modo que melhor se adapta às suas necessidades
        </Text>
      )}

      <View style={styles.modesContainer}>
        {MODE_OPTIONS.map((mode) => {
          const isSelected = mode.id === interfaceMode;

          return (
            <TouchableOpacity
              key={mode.id}
              onPress={() => setInterfaceMode(mode.id)}
              activeOpacity={0.7}
            >
              <Card style={[styles.modeCard, isSelected && styles.modeCardSelected]}>
                {/* Header */}
                <View style={styles.modeHeader}>
                  <View style={styles.modeIconContainer}>
                    <Icon name={mode.icon} size={24} color={isSelected ? theme.colors.primary : theme.colors.textSecondary} />
                  </View>
                  <View style={styles.modeTitleContainer}>
                    <Text style={styles.modeName}>{mode.name}</Text>
                    <Text style={styles.modeDescription} numberOfLines={2}>
                      {mode.description}
                    </Text>
                  </View>
                  {isSelected && (
                    <View style={styles.selectedBadge}>
                      <Icon name="check" size={16} color="#FFFFFF" />
                    </View>
                  )}
                </View>

                {/* Features */}
                <View style={styles.featuresContainer}>
                  {mode.features.map((feature, index) => (
                    <View key={index} style={styles.featureRow}>
                      <View style={styles.featureBullet} />
                      <Text style={styles.featureText}>{feature}</Text>
                    </View>
                  ))}
                </View>
              </Card>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: theme.spacing.lg,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
    paddingHorizontal: theme.spacing.md,
  },
  description: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.md,
    paddingHorizontal: theme.spacing.md,
  },
  modesContainer: {
    gap: theme.spacing.md,
    paddingHorizontal: theme.spacing.md,
  },
  modeCard: {
    padding: theme.spacing.lg,
  },
  modeCardSelected: {
    borderWidth: 2,
    borderColor: theme.colors.primary,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  modeHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  modeIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modeTitleContainer: {
    flex: 1,
  },
  modeName: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 4,
  },
  modeDescription: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    lineHeight: 18,
  },
  selectedBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  featuresContainer: {
    gap: theme.spacing.xs,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.sm,
  },
  featureBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: theme.colors.primary,
    marginTop: 6,
  },
  featureText: {
    flex: 1,
    fontSize: 13,
    color: theme.colors.textSecondary,
    lineHeight: 20,
  },
});
