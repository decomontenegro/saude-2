import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Animated,
  Dimensions,
  TouchableWithoutFeedback,
} from 'react-native';
import { theme } from '@health-med/ui';
import { Icon, IconName } from './Icon';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right';

interface TooltipProps {
  content: string;
  title?: string;
  placement?: TooltipPlacement;
  children: React.ReactElement;
  icon?: IconName;
  showArrow?: boolean;
  maxWidth?: number;
}

export const Tooltip: React.FC<TooltipProps> = ({
  content,
  title,
  placement = 'bottom',
  children,
  icon,
  showArrow = true,
  maxWidth = SCREEN_WIDTH - 40,
}) => {
  const [visible, setVisible] = useState(false);
  const [tooltipLayout, setTooltipLayout] = useState({ width: 0, height: 0 });
  const [childLayout, setChildLayout] = useState({ x: 0, y: 0, width: 0, height: 0 });
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  const showTooltip = () => {
    setVisible(true);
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
  };

  const hideTooltip = () => {
    Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setVisible(false);
    });
  };

  const getTooltipPosition = () => {
    const spacing = 8;
    const arrowSize = showArrow ? 8 : 0;

    let left = 0;
    let top = 0;

    switch (placement) {
      case 'top':
        left = childLayout.x + childLayout.width / 2 - tooltipLayout.width / 2;
        top = childLayout.y - tooltipLayout.height - arrowSize - spacing;
        break;
      case 'bottom':
        left = childLayout.x + childLayout.width / 2 - tooltipLayout.width / 2;
        top = childLayout.y + childLayout.height + arrowSize + spacing;
        break;
      case 'left':
        left = childLayout.x - tooltipLayout.width - arrowSize - spacing;
        top = childLayout.y + childLayout.height / 2 - tooltipLayout.height / 2;
        break;
      case 'right':
        left = childLayout.x + childLayout.width + arrowSize + spacing;
        top = childLayout.y + childLayout.height / 2 - tooltipLayout.height / 2;
        break;
    }

    // Keep tooltip within screen bounds
    left = Math.max(10, Math.min(left, SCREEN_WIDTH - tooltipLayout.width - 10));

    return { left, top };
  };

  const tooltipPosition = getTooltipPosition();

  return (
    <>
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={showTooltip}
        onLayout={(event) => {
          const { x, y, width, height } = event.nativeEvent.layout;
          // Get absolute position
          event.currentTarget.measureInWindow((x, y, width, height) => {
            setChildLayout({ x, y, width, height });
          });
        }}
      >
        {children}
      </TouchableOpacity>

      <Modal visible={visible} transparent animationType="none">
        <TouchableWithoutFeedback onPress={hideTooltip}>
          <View style={styles.overlay}>
            <Animated.View
              style={[
                styles.tooltipContainer,
                {
                  left: tooltipPosition.left,
                  top: tooltipPosition.top,
                  maxWidth,
                  opacity: opacityAnim,
                  transform: [{ scale: scaleAnim }],
                },
              ]}
              onLayout={(event) => {
                const { width, height } = event.nativeEvent.layout;
                setTooltipLayout({ width, height });
              }}
            >
              {/* Arrow */}
              {showArrow && (
                <View
                  style={[
                    styles.arrow,
                    placement === 'top' && styles.arrowBottom,
                    placement === 'bottom' && styles.arrowTop,
                    placement === 'left' && styles.arrowRight,
                    placement === 'right' && styles.arrowLeft,
                  ]}
                />
              )}

              {/* Content */}
              <View style={styles.content}>
                {icon && (
                  <View style={styles.iconContainer}>
                    <Icon name={icon} size={20} color={theme.colors.primary} />
                  </View>
                )}
                <View style={styles.textContainer}>
                  {title && <Text style={styles.title}>{title}</Text>}
                  <Text style={styles.text}>{content}</Text>
                </View>
                <TouchableOpacity style={styles.closeButton} onPress={hideTooltip}>
                  <Icon name="x" size={16} color={theme.colors.textSecondary} />
                </TouchableOpacity>
              </View>
            </Animated.View>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
  },
  tooltipContainer: {
    position: 'absolute',
    backgroundColor: theme.colors.backgroundLight,
    borderRadius: theme.borderRadius.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  content: {
    flexDirection: 'row',
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  iconContainer: {
    paddingTop: 2,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 4,
  },
  text: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    lineHeight: 18,
  },
  closeButton: {
    padding: theme.spacing.xs,
    marginTop: -4,
  },
  arrow: {
    position: 'absolute',
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
  },
  arrowTop: {
    top: -8,
    left: '50%',
    marginLeft: -8,
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderBottomWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: theme.colors.backgroundLight,
  },
  arrowBottom: {
    bottom: -8,
    left: '50%',
    marginLeft: -8,
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderTopWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: theme.colors.backgroundLight,
  },
  arrowLeft: {
    left: -8,
    top: '50%',
    marginTop: -8,
    borderTopWidth: 8,
    borderBottomWidth: 8,
    borderRightWidth: 8,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderRightColor: theme.colors.backgroundLight,
  },
  arrowRight: {
    right: -8,
    top: '50%',
    marginTop: -8,
    borderTopWidth: 8,
    borderBottomWidth: 8,
    borderLeftWidth: 8,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderLeftColor: theme.colors.backgroundLight,
  },
});
