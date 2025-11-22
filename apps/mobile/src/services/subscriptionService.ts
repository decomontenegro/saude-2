/**
 * Subscription Service
 * Handles RevenueCat integration for in-app purchases and subscriptions
 */

import Purchases, {
  LOG_LEVEL,
  PurchasesOffering,
  PurchasesPackage,
  CustomerInfo,
  PurchasesStoreProduct,
} from 'react-native-purchases';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const REVENUECAT_API_KEY_IOS = process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY || '';
const REVENUECAT_API_KEY_ANDROID = process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY || '';

const SUBSCRIPTION_CACHE_KEY = '@health-med:subscription-info';

export type SubscriptionPlan = 'free' | 'premium' | 'family';

export interface SubscriptionInfo {
  plan: SubscriptionPlan;
  isActive: boolean;
  expirationDate: Date | null;
  productIdentifier: string | null;
  willRenew: boolean;
}

/**
 * Check if RevenueCat is configured
 */
function isRevenueCatConfigured(): boolean {
  const key = Platform.OS === 'ios' ? REVENUECAT_API_KEY_IOS : REVENUECAT_API_KEY_ANDROID;
  return !!key && !key.includes('placeholder');
}

/**
 * Subscription service
 */
export const subscriptionService = {
  /**
   * Initialize RevenueCat SDK
   * Call this on app startup
   */
  async initialize(userId?: string): Promise<void> {
    if (!isRevenueCatConfigured()) {
      console.log('⚠️ RevenueCat not configured - running in free mode');
      return;
    }

    try {
      // Configure SDK
      if (Platform.OS === 'ios') {
        await Purchases.configure({ apiKey: REVENUECAT_API_KEY_IOS });
      } else {
        await Purchases.configure({ apiKey: REVENUECAT_API_KEY_ANDROID });
      }

      // Set log level (debug in development)
      if (__DEV__) {
        await Purchases.setLogLevel(LOG_LEVEL.DEBUG);
      }

      // Identify user if provided
      if (userId) {
        await Purchases.logIn(userId);
      }

      console.log('✅ RevenueCat initialized');
    } catch (error) {
      console.error('Error initializing RevenueCat:', error);
    }
  },

  /**
   * Login user (call after authentication)
   */
  async login(userId: string): Promise<void> {
    if (!isRevenueCatConfigured()) return;

    try {
      const { customerInfo } = await Purchases.logIn(userId);
      console.log('✅ User logged in to RevenueCat:', customerInfo.originalAppUserId);
    } catch (error) {
      console.error('Error logging in to RevenueCat:', error);
    }
  },

  /**
   * Logout user
   */
  async logout(): Promise<void> {
    if (!isRevenueCatConfigured()) return;

    try {
      await Purchases.logOut();
      await AsyncStorage.removeItem(SUBSCRIPTION_CACHE_KEY);
      console.log('✅ User logged out from RevenueCat');
    } catch (error) {
      console.error('Error logging out from RevenueCat:', error);
    }
  },

  /**
   * Get current offerings (subscription plans)
   */
  async getOfferings(): Promise<PurchasesOffering | null> {
    if (!isRevenueCatConfigured()) return null;

    try {
      const offerings = await Purchases.getOfferings();
      if (offerings.current !== null) {
        return offerings.current;
      }
      return null;
    } catch (error) {
      console.error('Error getting offerings:', error);
      return null;
    }
  },

  /**
   * Purchase a package
   */
  async purchasePackage(pkg: PurchasesPackage): Promise<boolean> {
    if (!isRevenueCatConfigured()) {
      throw new Error('RevenueCat não está configurado');
    }

    try {
      const { customerInfo } = await Purchases.purchasePackage(pkg);

      // Update cache
      const subscriptionInfo = this.parseCustomerInfo(customerInfo);
      await AsyncStorage.setItem(SUBSCRIPTION_CACHE_KEY, JSON.stringify(subscriptionInfo));

      console.log('✅ Purchase successful:', customerInfo);
      return true;
    } catch (error: any) {
      if (error.userCancelled) {
        console.log('User cancelled purchase');
        return false;
      }
      console.error('Error purchasing package:', error);
      throw error;
    }
  },

  /**
   * Restore purchases
   */
  async restorePurchases(): Promise<boolean> {
    if (!isRevenueCatConfigured()) return false;

    try {
      const customerInfo = await Purchases.restorePurchases();

      // Update cache
      const subscriptionInfo = this.parseCustomerInfo(customerInfo);
      await AsyncStorage.setItem(SUBSCRIPTION_CACHE_KEY, JSON.stringify(subscriptionInfo));

      console.log('✅ Purchases restored:', customerInfo);
      return true;
    } catch (error) {
      console.error('Error restoring purchases:', error);
      return false;
    }
  },

  /**
   * Get current subscription info
   */
  async getSubscriptionInfo(): Promise<SubscriptionInfo> {
    // Try to get from cache first
    try {
      const cached = await AsyncStorage.getItem(SUBSCRIPTION_CACHE_KEY);
      if (cached) {
        const info = JSON.parse(cached);
        // Check if cache is still valid (less than 1 hour old)
        if (info.cachedAt && Date.now() - info.cachedAt < 3600000) {
          return info;
        }
      }
    } catch (error) {
      // Ignore cache errors
    }

    // Get fresh data from RevenueCat
    if (!isRevenueCatConfigured()) {
      return {
        plan: 'free',
        isActive: false,
        expirationDate: null,
        productIdentifier: null,
        willRenew: false,
      };
    }

    try {
      const customerInfo = await Purchases.getCustomerInfo();
      const subscriptionInfo = this.parseCustomerInfo(customerInfo);

      // Update cache
      await AsyncStorage.setItem(
        SUBSCRIPTION_CACHE_KEY,
        JSON.stringify({ ...subscriptionInfo, cachedAt: Date.now() })
      );

      return subscriptionInfo;
    } catch (error) {
      console.error('Error getting subscription info:', error);
      return {
        plan: 'free',
        isActive: false,
        expirationDate: null,
        productIdentifier: null,
        willRenew: false,
      };
    }
  },

  /**
   * Check if user has active subscription
   */
  async hasActiveSubscription(): Promise<boolean> {
    const info = await this.getSubscriptionInfo();
    return info.isActive;
  },

  /**
   * Check if user has premium plan
   */
  async hasPremium(): Promise<boolean> {
    const info = await this.getSubscriptionInfo();
    return info.isActive && (info.plan === 'premium' || info.plan === 'family');
  },

  /**
   * Check if user has family plan
   */
  async hasFamily(): Promise<boolean> {
    const info = await this.getSubscriptionInfo();
    return info.isActive && info.plan === 'family';
  },

  /**
   * Parse CustomerInfo to SubscriptionInfo
   */
  parseCustomerInfo(customerInfo: CustomerInfo): SubscriptionInfo {
    const entitlements = customerInfo.entitlements.active;

    // Check for premium entitlement
    if (entitlements.premium) {
      const premium = entitlements.premium;
      return {
        plan: 'premium',
        isActive: true,
        expirationDate: premium.expirationDate ? new Date(premium.expirationDate) : null,
        productIdentifier: premium.productIdentifier,
        willRenew: premium.willRenew,
      };
    }

    // Check for family entitlement
    if (entitlements.family) {
      const family = entitlements.family;
      return {
        plan: 'family',
        isActive: true,
        expirationDate: family.expirationDate ? new Date(family.expirationDate) : null,
        productIdentifier: family.productIdentifier,
        willRenew: family.willRenew,
      };
    }

    // Free plan (no active entitlements)
    return {
      plan: 'free',
      isActive: false,
      expirationDate: null,
      productIdentifier: null,
      willRenew: false,
    };
  },

  /**
   * Add listener for subscription changes
   */
  addCustomerInfoUpdateListener(
    callback: (info: SubscriptionInfo) => void
  ): () => void {
    if (!isRevenueCatConfigured()) {
      return () => {}; // No-op
    }

    const listener = Purchases.addCustomerInfoUpdateListener((customerInfo) => {
      const subscriptionInfo = this.parseCustomerInfo(customerInfo);
      callback(subscriptionInfo);
    });

    return () => {
      listener.remove();
    };
  },

  /**
   * Check if feature is available for current plan
   */
  async canAccessFeature(feature: string): Promise<boolean> {
    const info = await this.getSubscriptionInfo();

    // Define feature gates
    const featureGates: Record<string, SubscriptionPlan[]> = {
      // Free features
      'basic_medication': ['free', 'premium', 'family'],
      'basic_reminders': ['free', 'premium', 'family'],
      'basic_history': ['free', 'premium', 'family'],

      // Premium features
      'unlimited_medications': ['premium', 'family'],
      'advanced_analytics': ['premium', 'family'],
      'pdf_reports': ['premium', 'family'],
      'ai_assistant': ['premium', 'family'],
      'custom_themes': ['premium', 'family'],
      'priority_support': ['premium', 'family'],

      // Family features
      'caregiver_mode': ['family'],
      'multi_patient': ['family'],
      'family_sharing': ['family'],
    };

    const allowedPlans = featureGates[feature];
    if (!allowedPlans) {
      // Feature not defined, allow by default
      return true;
    }

    return info.isActive
      ? allowedPlans.includes(info.plan)
      : allowedPlans.includes('free');
  },

  /**
   * Get product info for display
   */
  async getProducts(): Promise<PurchasesStoreProduct[]> {
    if (!isRevenueCatConfigured()) return [];

    try {
      const offerings = await this.getOfferings();
      if (!offerings) return [];

      // Get all packages and extract products
      const products: PurchasesStoreProduct[] = [];
      offerings.availablePackages.forEach((pkg) => {
        if (pkg.product) {
          products.push(pkg.product);
        }
      });

      return products;
    } catch (error) {
      console.error('Error getting products:', error);
      return [];
    }
  },
};

/**
 * Hook for using subscription info in components
 */
export function useSubscription() {
  const [subscriptionInfo, setSubscriptionInfo] = React.useState<SubscriptionInfo>({
    plan: 'free',
    isActive: false,
    expirationDate: null,
    productIdentifier: null,
    willRenew: false,
  });
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    // Get initial subscription info
    subscriptionService.getSubscriptionInfo().then((info) => {
      setSubscriptionInfo(info);
      setLoading(false);
    });

    // Listen for updates
    const unsubscribe = subscriptionService.addCustomerInfoUpdateListener((info) => {
      setSubscriptionInfo(info);
    });

    return unsubscribe;
  }, []);

  return {
    ...subscriptionInfo,
    loading,
    hasActiveSubscription: subscriptionInfo.isActive,
    hasPremium: subscriptionInfo.isActive && (subscriptionInfo.plan === 'premium' || subscriptionInfo.plan === 'family'),
    hasFamily: subscriptionInfo.isActive && subscriptionInfo.plan === 'family',
  };
}

import React from 'react';
