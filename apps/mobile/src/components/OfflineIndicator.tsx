/**
 * Offline Indicator Component
 * Shows network status banner when offline
 */

import React from 'react';
import { View, Text, StyleSheet, Animated, Platform } from 'react-native';
import { theme } from '@health-med/ui';
import { useNetworkStatus } from '../services/offlineService';

export const OfflineIndicator: React.FC = () => {
  const { isOnline, isChecking } = useNetworkStatus();
  const slideAnim = React.useRef(new Animated.Value(-60)).current;

  React.useEffect(() => {
    if (isChecking) return;

    if (!isOnline) {
      // Slide down when offline
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      // Slide up when online
      Animated.timing(slideAnim, {
        toValue: -60,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [isOnline, isChecking]);

  if (isChecking) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [{ translateY: slideAnim }],
        },
      ]}
      pointerEvents="none"
    >
      <View style={styles.content}>
        <Text style={styles.icon}>📡</Text>
        <Text style={styles.text}>Você está offline</Text>
        <Text style={styles.subtext}>Suas alterações serão sincronizadas quando voltar online</Text>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 9999,
    backgroundColor: theme.colors.warning,
    paddingTop: Platform.OS === 'ios' ? 50 : 30, // Account for status bar
    paddingBottom: 12,
    paddingHorizontal: theme.spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  icon: {
    fontSize: 16,
    marginRight: theme.spacing.sm,
  },
  text: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
    marginRight: theme.spacing.xs,
  },
  subtext: {
    fontSize: 12,
    color: '#000',
    opacity: 0.7,
    flexShrink: 1,
  },
});
