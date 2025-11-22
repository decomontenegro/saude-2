import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, Animated } from 'react-native';
import { theme } from '@health-med/ui';
import { Icon, IconName } from './Icon';
import { useContextualTooltip } from '../hooks/useContextualTooltip';

export interface ContextualTooltipProps {
  /** Unique ID for this tooltip */
  id: string;
  /** Tooltip title */
  title?: string;
  /** Tooltip content */
  content: string;
  /** Icon to display */
  icon?: IconName;
  /** Show tooltip automatically on mount */
  autoShow?: boolean;
  /** Delay before showing tooltip (ms) */
  delay?: number;
  /** Position on screen */
  position?: {
    top?: number;
    bottom?: number;
    left?: number;
    right?: number;
  };
  /** Whether to show backdrop */
  showBackdrop?: boolean;
  /** Callback when tooltip is dismissed */
  onDismiss?: () => void;
}

/**
 * ContextualTooltip
 *
 * A tooltip that appears once and can be permanently dismissed.
 * Perfect for showing hints and tips to first-time users.
 */
export const ContextualTooltip: React.FC<ContextualTooltipProps> = ({
  id,
  title,
  content,
  icon = 'lightbulb',
  autoShow = true,
  delay = 500,
  position = { top: 100, right: 20 },
  showBackdrop = false,
  onDismiss,
}) => {
  const { visible, hide, dismiss } = useContextualTooltip({ id, autoShow, delay });
  const scaleAnim = React.useRef(new Animated.Value(0)).current;
  const opacityAnim = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 8,
          tension: 40,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      scaleAnim.setValue(0);
      opacityAnim.setValue(0);
    }
  }, [visible]);

  const handleDismiss = async () => {
    await dismiss();
    await hide(false);
    onDismiss?.();
  };

  if (!visible) {
    return null;
  }

  return (
    <Modal visible={visible} transparent animationType="none">
      <View style={[styles.container, showBackdrop && styles.backdrop]}>
        <Animated.View
          style={[
            styles.tooltip,
            position,
            {
              opacity: opacityAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          {/* Icon */}
          <View style={styles.iconContainer}>
            <Icon name={icon} size={24} color={theme.colors.warning} />
          </View>

          {/* Content */}
          <View style={styles.content}>
            {title && <Text style={styles.title}>{title}</Text>}
            <Text style={styles.text}>{content}</Text>
          </View>

          {/* Dismiss Button */}
          <TouchableOpacity style={styles.closeButton} onPress={handleDismiss}>
            <Icon name="x" size={18} color={theme.colors.textSecondary} />
          </TouchableOpacity>

          {/* Got it Button */}
          <TouchableOpacity style={styles.dismissButton} onPress={handleDismiss}>
            <Text style={styles.dismissButtonText}>Entendi</Text>
          </TouchableOpacity>

          {/* Pointer */}
          <View style={styles.pointer} />
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backdrop: {
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  tooltip: {
    position: 'absolute',
    backgroundColor: theme.colors.backgroundLight,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    maxWidth: 280,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
    borderWidth: 2,
    borderColor: theme.colors.warning + '40',
  },
  iconContainer: {
    marginBottom: theme.spacing.sm,
  },
  content: {
    marginBottom: theme.spacing.md,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  text: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    lineHeight: 20,
  },
  closeButton: {
    position: 'absolute',
    top: theme.spacing.sm,
    right: theme.spacing.sm,
    padding: theme.spacing.xs,
  },
  dismissButton: {
    backgroundColor: theme.colors.primary,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.borderRadius.md,
    alignSelf: 'flex-end',
  },
  dismissButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  pointer: {
    position: 'absolute',
    top: -8,
    right: 40,
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderBottomWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: theme.colors.backgroundLight,
  },
});
