/**
 * Feature Gate Component
 * Controls access to premium features and shows upgrade prompts
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { theme } from '@health-med/ui';
import { subscriptionService, useSubscription } from '../services/subscriptionService';

interface FeatureGateProps {
  feature: string;
  children: React.ReactNode;
  fallback?: React.ReactNode;
  onUpgradePress?: () => void;
}

/**
 * FeatureGate component
 * Wraps content that requires a premium subscription
 */
export const FeatureGate: React.FC<FeatureGateProps> = ({
  feature,
  children,
  fallback,
  onUpgradePress,
}) => {
  const { plan, isActive, loading } = useSubscription();
  const [canAccess, setCanAccess] = React.useState(false);
  const [checking, setChecking] = React.useState(true);

  React.useEffect(() => {
    subscriptionService.canAccessFeature(feature).then((hasAccess) => {
      setCanAccess(hasAccess);
      setChecking(false);
    });
  }, [feature, plan, isActive]);

  if (loading || checking) {
    return null; // Or a loading spinner
  }

  if (canAccess) {
    return <>{children}</>;
  }

  // User doesn't have access
  if (fallback) {
    return <>{fallback}</>;
  }

  // Default fallback: upgrade prompt
  return (
    <View style={styles.upgradeContainer}>
      <View style={styles.lockIcon}>
        <Text style={styles.lockEmoji}>🔒</Text>
      </View>
      <Text style={styles.upgradeTitle}>Recurso Premium</Text>
      <Text style={styles.upgradeText}>
        Este recurso está disponível apenas para assinantes Premium e Family.
      </Text>
      {onUpgradePress && (
        <TouchableOpacity style={styles.upgradeButton} onPress={onUpgradePress}>
          <Text style={styles.upgradeButtonText}>Fazer Upgrade</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

/**
 * Feature Badge component
 * Shows a "Premium" or "Family" badge
 */
interface FeatureBadgeProps {
  plan: 'premium' | 'family';
  size?: 'small' | 'medium' | 'large';
}

export const FeatureBadge: React.FC<FeatureBadgeProps> = ({ plan, size = 'medium' }) => {
  const sizeStyles = {
    small: { fontSize: 10, paddingHorizontal: 6, paddingVertical: 2 },
    medium: { fontSize: 11, paddingHorizontal: 8, paddingVertical: 3 },
    large: { fontSize: 12, paddingHorizontal: 10, paddingVertical: 4 },
  };

  const colors = {
    premium: { bg: '#FFD700', text: '#8B6508' },
    family: { bg: '#FF69B4', text: '#8B1A5D' },
  };

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: colors[plan].bg },
        sizeStyles[size],
      ]}
    >
      <Text style={[styles.badgeText, { color: colors[plan].text, fontSize: sizeStyles[size].fontSize }]}>
        {plan === 'premium' ? '⭐ Premium' : '👨‍👩‍👧‍👦 Family'}
      </Text>
    </View>
  );
};

/**
 * Inline Feature Lock component
 * Shows a lock icon next to a feature name
 */
interface FeatureLockProps {
  feature: string;
  label: string;
  onPress?: () => void;
}

export const FeatureLock: React.FC<FeatureLockProps> = ({ feature, label, onPress }) => {
  const [canAccess, setCanAccess] = React.useState(false);
  const { plan, isActive } = useSubscription();

  React.useEffect(() => {
    subscriptionService.canAccessFeature(feature).then(setCanAccess);
  }, [feature, plan, isActive]);

  if (canAccess) {
    return <Text style={styles.featureLabel}>{label}</Text>;
  }

  return (
    <TouchableOpacity style={styles.featureLockContainer} onPress={onPress}>
      <Text style={styles.featureLockLabel}>{label}</Text>
      <Text style={styles.featureLockIcon}>🔒</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  upgradeContainer: {
    padding: theme.spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.backgroundLight,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderStyle: 'dashed',
  },
  lockIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: theme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.md,
  },
  lockEmoji: {
    fontSize: 32,
  },
  upgradeTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
    textAlign: 'center',
  },
  upgradeText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: theme.spacing.lg,
    lineHeight: 20,
  },
  upgradeButton: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
  },
  upgradeButtonText: {
    color: theme.colors.backgroundLight,
    fontSize: 16,
    fontWeight: '600',
  },
  badge: {
    borderRadius: theme.borderRadius.sm,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  featureLabel: {
    fontSize: 16,
    color: theme.colors.text,
  },
  featureLockContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  featureLockLabel: {
    fontSize: 16,
    color: theme.colors.textLight,
  },
  featureLockIcon: {
    fontSize: 14,
  },
});
