import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Card } from '@health-med/ui';
import { theme } from '@health-med/ui';
import { useTheme } from '../contexts/ThemeContext';
import { Icon } from './Icon';

interface ThemeSelectorProps {
  showDescription?: boolean;
}

export const ThemeSelector: React.FC<ThemeSelectorProps> = ({ showDescription = true }) => {
  const { palette, setPalette, availablePalettes } = useTheme();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Paleta de Cores</Text>
      {showDescription && (
        <Text style={styles.description}>
          Escolha a paleta de cores que mais combina com você
        </Text>
      )}

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {availablePalettes.map((p) => {
          const isSelected = p.id === palette.id;

          return (
            <TouchableOpacity
              key={p.id}
              onPress={() => setPalette(p.id)}
              activeOpacity={0.7}
            >
              <Card style={[styles.paletteCard, isSelected && styles.paletteCardSelected]}>
                {/* Color Preview */}
                <View style={styles.colorPreview}>
                  <View style={[styles.colorBlock, { backgroundColor: p.colors.primary }]} />
                  <View style={[styles.colorBlock, { backgroundColor: p.colors.accent }]} />
                  <View style={[styles.colorBlock, { backgroundColor: p.colors.success }]} />
                </View>

                {/* Name */}
                <Text style={styles.paletteName}>{p.name}</Text>

                {/* Description */}
                <Text style={styles.paletteDescription} numberOfLines={2}>
                  {p.description}
                </Text>

                {/* Selected Indicator */}
                {isSelected && (
                  <View style={styles.selectedBadge}>
                    <Icon name="check" size={16} color="#FFFFFF" />
                  </View>
                )}
              </Card>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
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
  scrollContent: {
    paddingHorizontal: theme.spacing.md,
    gap: theme.spacing.md,
  },
  paletteCard: {
    width: 140,
    padding: theme.spacing.md,
    position: 'relative',
  },
  paletteCardSelected: {
    borderWidth: 2,
    borderColor: theme.colors.primary,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  colorPreview: {
    flexDirection: 'row',
    gap: 4,
    marginBottom: theme.spacing.sm,
  },
  colorBlock: {
    flex: 1,
    height: 40,
    borderRadius: theme.borderRadius.sm,
  },
  paletteName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 4,
  },
  paletteDescription: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    lineHeight: 16,
  },
  selectedBadge: {
    position: 'absolute',
    top: theme.spacing.sm,
    right: theme.spacing.sm,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
