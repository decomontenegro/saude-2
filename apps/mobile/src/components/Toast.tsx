import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Animated, TouchableOpacity } from 'react-native';
import { theme } from '@health-med/ui';
import { useThemedStyles } from '../hooks/useThemedStyles';
import { Icon } from './Icon';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

interface ToastProps {
  visible: boolean;
  message: string;
  type?: ToastType;
  duration?: number;
  onHide?: () => void;
  action?: {
    label: string;
    onPress: () => void;
  };
}

/**
 * Toast Notification Component
 * Shows temporary notification at bottom of screen
 */
export const Toast: React.FC<ToastProps> = ({
  visible,
  message,
  type = 'info',
  duration = 3000,
  onHide,
  action,
}) => {
  const themedStyles = useThemedStyles();
  const translateY = React.useRef(new Animated.Value(100)).current;
  const opacity = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      // Show toast
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();

      // Auto hide after duration
      if (duration > 0) {
        const timer = setTimeout(() => {
          hideToast();
        }, duration);

        return () => clearTimeout(timer);
      }
    } else {
      hideToast();
    }
  }, [visible]);

  const hideToast = () => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: 100,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => {
      if (onHide) onHide();
    });
  };

  const getToastColor = () => {
    switch (type) {
      case 'success':
        return themedStyles.colors.success;
      case 'error':
        return themedStyles.colors.error;
      case 'warning':
        return themedStyles.colors.warning;
      case 'info':
      default:
        return themedStyles.colors.info;
    }
  };

  const getIcon = () => {
    switch (type) {
      case 'success':
        return 'check';
      case 'error':
        return 'x';
      case 'warning':
        return 'alert';
      case 'info':
      default:
        return 'info';
    }
  };

  const toastColor = getToastColor();

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [{ translateY }],
          opacity,
          backgroundColor: themedStyles.colors.backgroundLight,
          borderLeftColor: toastColor,
        },
      ]}
    >
      <View style={styles.content}>
        <View style={[styles.iconContainer, { backgroundColor: toastColor + '20' }]}>
          <Icon name={getIcon()} size={20} color={toastColor} />
        </View>

        <Text
          style={[styles.message, { color: themedStyles.colors.text }]}
          numberOfLines={2}
        >
          {message}
        </Text>

        {action && (
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => {
              action.onPress();
              hideToast();
            }}
          >
            <Text style={[styles.actionText, { color: toastColor }]}>
              {action.label}
            </Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={styles.closeButton} onPress={hideToast}>
          <Icon name="x" size={20} color={themedStyles.colors.textSecondary} />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 20,
    left: 16,
    right: 16,
    borderRadius: theme.borderRadius.md,
    borderLeftWidth: 4,
    ...theme.shadows.lg,
    zIndex: 9999,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  message: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  actionButton: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  closeButton: {
    padding: 4,
  },
});

/**
 * Toast Manager Context
 */
interface ToastContextData {
  showToast: (message: string, type?: ToastType, action?: ToastProps['action']) => void;
  hideToast: () => void;
}

const ToastContext = React.createContext<ToastContextData>({} as ToastContextData);

export const useToast = () => {
  const context = React.useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return context;
};

interface ToastProviderProps {
  children: React.ReactNode;
}

export const ToastProvider: React.FC<ToastProviderProps> = ({ children }) => {
  const [toast, setToast] = React.useState<{
    visible: boolean;
    message: string;
    type: ToastType;
    action?: ToastProps['action'];
  }>({
    visible: false,
    message: '',
    type: 'info',
  });

  const showToast = React.useCallback(
    (message: string, type: ToastType = 'info', action?: ToastProps['action']) => {
      setToast({ visible: true, message, type, action });
    },
    []
  );

  const hideToast = React.useCallback(() => {
    setToast(prev => ({ ...prev, visible: false }));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast, hideToast }}>
      {children}
      <Toast
        visible={toast.visible}
        message={toast.message}
        type={toast.type}
        action={toast.action}
        onHide={hideToast}
      />
    </ToastContext.Provider>
  );
};
