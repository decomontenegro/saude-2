/**
 * Loading States Components
 * Skeleton screens and loading indicators for better UX
 */

import React from 'react';
import { View, StyleSheet, Animated, ViewStyle } from 'react-native';
import { theme } from '@health-med/ui';

/**
 * Skeleton component with shimmer effect
 */
interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = 20,
  borderRadius = 4,
  style,
}) => {
  const animatedValue = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [animatedValue]);

  const opacity = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  return (
    <Animated.View
      style={[
        styles.skeleton,
        {
          width,
          height,
          borderRadius,
          opacity,
        },
        style,
      ]}
    />
  );
};

/**
 * Skeleton for medication card
 */
export const MedicationCardSkeleton: React.FC = () => {
  return (
    <View style={styles.medicationCard}>
      <View style={styles.medicationCardHeader}>
        <Skeleton width={40} height={40} borderRadius={20} />
        <View style={styles.medicationCardInfo}>
          <Skeleton width="70%" height={18} />
          <Skeleton width="50%" height={14} style={{ marginTop: 8 }} />
        </View>
      </View>
      <View style={styles.medicationCardBody}>
        <Skeleton width="40%" height={14} />
        <Skeleton width="30%" height={14} style={{ marginTop: 8 }} />
      </View>
    </View>
  );
};

/**
 * Skeleton for list of medication cards
 */
interface MedicationListSkeletonProps {
  count?: number;
}

export const MedicationListSkeleton: React.FC<MedicationListSkeletonProps> = ({ count = 3 }) => {
  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <MedicationCardSkeleton key={index} />
      ))}
    </>
  );
};

/**
 * Skeleton for calendar view
 */
export const CalendarSkeleton: React.FC = () => {
  return (
    <View style={styles.calendar}>
      {/* Header */}
      <View style={styles.calendarHeader}>
        <Skeleton width={120} height={24} />
        <View style={styles.calendarNav}>
          <Skeleton width={40} height={40} borderRadius={20} />
          <Skeleton width={40} height={40} borderRadius={20} />
        </View>
      </View>

      {/* Days of week */}
      <View style={styles.calendarDays}>
        {Array.from({ length: 7 }).map((_, index) => (
          <Skeleton key={index} width={40} height={20} />
        ))}
      </View>

      {/* Calendar grid */}
      {Array.from({ length: 5 }).map((_, row) => (
        <View key={row} style={styles.calendarRow}>
          {Array.from({ length: 7 }).map((_, col) => (
            <Skeleton key={col} width={40} height={40} borderRadius={20} />
          ))}
        </View>
      ))}
    </View>
  );
};

/**
 * Skeleton for analytics chart
 */
export const ChartSkeleton: React.FC = () => {
  return (
    <View style={styles.chart}>
      <Skeleton width="50%" height={24} style={{ marginBottom: 16 }} />
      <View style={styles.chartBars}>
        {Array.from({ length: 7 }).map((_, index) => (
          <View key={index} style={styles.chartBar}>
            <Skeleton width={40} height={Math.random() * 100 + 50} />
            <Skeleton width={30} height={12} style={{ marginTop: 8 }} />
          </View>
        ))}
      </View>
    </View>
  );
};

/**
 * Skeleton for profile header
 */
export const ProfileHeaderSkeleton: React.FC = () => {
  return (
    <View style={styles.profileHeader}>
      <Skeleton width={80} height={80} borderRadius={40} />
      <Skeleton width="60%" height={24} style={{ marginTop: 16 }} />
      <Skeleton width="40%" height={16} style={{ marginTop: 8 }} />
      <View style={styles.profileStats}>
        {Array.from({ length: 3 }).map((_, index) => (
          <View key={index} style={styles.profileStat}>
            <Skeleton width={40} height={28} />
            <Skeleton width={60} height={14} style={{ marginTop: 4 }} />
          </View>
        ))}
      </View>
    </View>
  );
};

/**
 * Skeleton for settings list
 */
interface SettingsListSkeletonProps {
  count?: number;
}

export const SettingsListSkeleton: React.FC<SettingsListSkeletonProps> = ({ count = 5 }) => {
  return (
    <View style={styles.settingsList}>
      {Array.from({ length: count }).map((_, index) => (
        <View key={index} style={styles.settingsItem}>
          <View style={styles.settingsItemLeft}>
            <Skeleton width={24} height={24} borderRadius={4} />
            <Skeleton width={120} height={16} style={{ marginLeft: 16 }} />
          </View>
          <Skeleton width={16} height={16} />
        </View>
      ))}
    </View>
  );
};

/**
 * Full page loading with message
 */
interface PageLoadingProps {
  message?: string;
}

export const PageLoading: React.FC<PageLoadingProps> = ({ message = 'Carregando...' }) => {
  const spinValue = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.loop(
      Animated.timing(spinValue, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      })
    ).start();
  }, [spinValue]);

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.pageLoading}>
      <Animated.View style={[styles.spinner, { transform: [{ rotate: spin }] }]} />
      {message && <View style={styles.loadingTextContainer}>
        <Skeleton width={150} height={16} />
      </View>}
    </View>
  );
};

/**
 * Inline loading spinner
 */
interface InlineLoadingProps {
  size?: number;
  color?: string;
}

export const InlineLoading: React.FC<InlineLoadingProps> = ({
  size = 20,
  color = theme.colors.primary,
}) => {
  const spinValue = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.loop(
      Animated.timing(spinValue, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      })
    ).start();
  }, [spinValue]);

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <Animated.View
      style={[
        styles.inlineSpinner,
        {
          width: size,
          height: size,
          borderColor: color,
          borderTopColor: 'transparent',
          transform: [{ rotate: spin }],
        },
      ]}
    />
  );
};

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: theme.colors.border,
  },
  medicationCard: {
    backgroundColor: theme.colors.backgroundLight,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md,
  },
  medicationCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  medicationCardInfo: {
    marginLeft: theme.spacing.md,
    flex: 1,
  },
  medicationCardBody: {
    marginTop: theme.spacing.sm,
  },
  calendar: {
    padding: theme.spacing.md,
  },
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  calendarNav: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  calendarDays: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.md,
  },
  calendarRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm,
  },
  chart: {
    padding: theme.spacing.lg,
    backgroundColor: theme.colors.backgroundLight,
    borderRadius: theme.borderRadius.lg,
  },
  chartBars: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  chartBar: {
    alignItems: 'center',
  },
  profileHeader: {
    alignItems: 'center',
    padding: theme.spacing.xl,
  },
  profileStats: {
    flexDirection: 'row',
    marginTop: theme.spacing.xl,
    gap: theme.spacing.xl,
  },
  profileStat: {
    alignItems: 'center',
  },
  settingsList: {
    backgroundColor: theme.colors.backgroundLight,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
  },
  settingsItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  settingsItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pageLoading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },
  spinner: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: theme.colors.primary,
    borderTopColor: 'transparent',
  },
  loadingTextContainer: {
    marginTop: theme.spacing.lg,
  },
  inlineSpinner: {
    borderRadius: 10,
    borderWidth: 2,
  },
});
