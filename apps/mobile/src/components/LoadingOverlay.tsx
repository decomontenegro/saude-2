import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Modal } from 'react-native';
import { theme } from '@health-med/ui';
import { useThemedStyles } from '../hooks/useThemedStyles';

interface LoadingOverlayProps {
  visible: boolean;
  message?: string;
  transparent?: boolean;
}

/**
 * Loading Overlay Component
 * Shows a fullscreen loading indicator with optional message
 */
export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
  visible,
  message = 'Carregando...',
  transparent = true,
}) => {
  const themedStyles = useThemedStyles();

  if (!visible) return null;

  return (
    <Modal
      transparent={transparent}
      animationType="fade"
      visible={visible}
      onRequestClose={() => {}}
    >
      <View style={[styles.overlay, transparent && styles.overlayTransparent]}>
        <View style={[styles.container, { backgroundColor: themedStyles.colors.backgroundLight }]}>
          <ActivityIndicator
            size="large"
            color={themedStyles.colors.primary}
            style={styles.spinner}
          />
          <Text style={[styles.message, { color: themedStyles.colors.text }]}>
            {message}
          </Text>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  overlayTransparent: {
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  container: {
    padding: theme.spacing.xl,
    borderRadius: theme.borderRadius.lg,
    alignItems: 'center',
    minWidth: 200,
    ...theme.shadows.lg,
  },
  spinner: {
    marginBottom: theme.spacing.md,
  },
  message: {
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
  },
});
