import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { theme } from '@health-med/ui';
import { Icon } from './Icon';
import { useViewMode } from '../contexts/ViewModeContext';

interface ViewModeToggleProps {
  showLabel?: boolean;
}

export const ViewModeToggle: React.FC<ViewModeToggleProps> = ({ showLabel = false }) => {
  const { viewMode, toggleViewMode, isCompact } = useViewMode();

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={toggleViewMode}
      activeOpacity={0.7}
    >
      <Icon
        name={isCompact ? 'list' : 'grid'}
        size={20}
        color={theme.colors.text}
      />
      {showLabel && (
        <Text style={styles.label}>
          {isCompact ? 'Compacto' : 'Expandido'}
        </Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.backgroundLight,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.text,
  },
});
