import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import { theme } from '@health-med/ui';
import { ThemeSelector } from '../../components/ThemeSelector';
import { ViewModeToggle } from '../../components/ViewModeToggle';
import { InterfaceModeSelector } from '../../components/InterfaceModeSelector';
import { Card } from '@health-med/ui';

export function AppearanceScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Aparência</Text>
          <Text style={styles.subtitle}>
            Personalize a aparência do app de acordo com suas preferências
          </Text>
        </View>

        {/* Theme Palette Section */}
        <ThemeSelector />

        {/* Interface Mode Section */}
        <InterfaceModeSelector />

        {/* View Mode Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Modo de Visualização</Text>
          <Text style={styles.sectionDescription}>
            Escolha entre visualização compacta ou expandida para listas de medicamentos
          </Text>
          <Card style={styles.viewModeCard}>
            <View style={styles.viewModeRow}>
              <View style={styles.viewModeInfo}>
                <Text style={styles.viewModeLabel}>Modo de Lista</Text>
                <Text style={styles.viewModeDescription}>
                  Alterne entre visualização compacta (economia de espaço) e expandida (mais detalhes)
                </Text>
              </View>
              <ViewModeToggle showLabel={true} />
            </View>
          </Card>
        </View>

        {/* Preview Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pré-visualização</Text>
          <Card style={styles.previewCard}>
            <View style={styles.previewRow}>
              <View style={styles.previewColorBlock} style={{ backgroundColor: theme.colors.primary }}>
                <Text style={styles.previewLabel}>Primary</Text>
              </View>
              <View style={styles.previewColorBlock} style={{ backgroundColor: theme.colors.accent }}>
                <Text style={styles.previewLabel}>Accent</Text>
              </View>
              <View style={styles.previewColorBlock} style={{ backgroundColor: theme.colors.success }}>
                <Text style={styles.previewLabel}>Success</Text>
              </View>
            </View>
            <View style={styles.previewRow}>
              <View style={styles.previewColorBlock} style={{ backgroundColor: theme.colors.warning }}>
                <Text style={styles.previewLabel}>Warning</Text>
              </View>
              <View style={styles.previewColorBlock} style={{ backgroundColor: theme.colors.error }}>
                <Text style={styles.previewLabel}>Error</Text>
              </View>
              <View style={styles.previewColorBlock} style={{ backgroundColor: theme.colors.info }}>
                <Text style={styles.previewLabel}>Info</Text>
              </View>
            </View>
          </Card>
        </View>

        {/* Info */}
        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            💡 As cores escolhidas serão aplicadas em todo o aplicativo, incluindo gráficos, botões e indicadores.
          </Text>
        </View>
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
    paddingBottom: theme.spacing.xl,
  },
  header: {
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.md,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    lineHeight: 20,
  },
  section: {
    marginTop: theme.spacing.lg,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
    paddingHorizontal: theme.spacing.md,
  },
  sectionDescription: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.md,
    paddingHorizontal: theme.spacing.md,
  },
  viewModeCard: {
    marginHorizontal: theme.spacing.md,
    padding: theme.spacing.lg,
  },
  viewModeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.md,
  },
  viewModeInfo: {
    flex: 1,
  },
  viewModeLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 4,
  },
  viewModeDescription: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    lineHeight: 18,
  },
  previewCard: {
    marginHorizontal: theme.spacing.md,
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  previewRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  previewColorBlock: {
    flex: 1,
    height: 60,
    borderRadius: theme.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFFFFF',
    textTransform: 'uppercase',
  },
  infoBox: {
    marginHorizontal: theme.spacing.md,
    marginTop: theme.spacing.lg,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.info + '10',
    borderRadius: theme.borderRadius.md,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.info,
  },
  infoText: {
    fontSize: 13,
    color: theme.colors.text,
    lineHeight: 19,
  },
});
