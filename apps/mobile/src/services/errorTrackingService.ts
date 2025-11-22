/**
 * Error Tracking Service
 * Handles error monitoring and crash reporting using Sentry
 */

import React from 'react';
import * as Sentry from '@sentry/react-native';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

const SENTRY_DSN = process.env.EXPO_PUBLIC_SENTRY_DSN || '';
const IS_DEV = __DEV__;

export const errorTrackingService = {
  /**
   * Initialize Sentry
   * Call this on app startup
   */
  initialize(): void {
    if (!SENTRY_DSN || SENTRY_DSN.includes('placeholder')) {
      console.log('⚠️ Sentry not configured - error tracking disabled');
      return;
    }

    try {
      Sentry.init({
        dsn: SENTRY_DSN,

        // Set environment
        environment: IS_DEV ? 'development' : 'production',

        // Enable/disable in dev
        enabled: !IS_DEV,

        // Release tracking
        release: Constants.expoConfig?.version || '0.1.0',
        dist: Constants.expoConfig?.ios?.buildNumber || Constants.expoConfig?.android?.versionCode?.toString(),

        // Sample rate (100% in dev, 20% in production to save quota)
        tracesSampleRate: IS_DEV ? 1.0 : 0.2,

        // Performance monitoring
        enableAutoSessionTracking: true,
        sessionTrackingIntervalMillis: 30000,

        // Breadcrumbs
        maxBreadcrumbs: 50,

        // Integrations
        integrations: [
          new Sentry.ReactNativeTracing({
            routingInstrumentation: new Sentry.ReactNavigationInstrumentation(),
            enableNativeFramesTracking: !IS_DEV,
          }),
        ],

        // Before send - filter sensitive data
        beforeSend(event, hint) {
          // Don't send in dev
          if (IS_DEV) return null;

          // Filter out sensitive information
          if (event.request?.url) {
            // Remove query parameters that might contain tokens
            event.request.url = event.request.url.split('?')[0];
          }

          // Remove sensitive context data
          if (event.contexts?.user) {
            delete event.contexts.user.email;
            delete event.contexts.user.ip_address;
          }

          return event;
        },
      });

      // Set default tags
      Sentry.setTags({
        platform: Platform.OS,
        version: Constants.expoConfig?.version || '0.1.0',
      });

      console.log('✅ Error tracking initialized');
    } catch (error) {
      console.error('Failed to initialize error tracking:', error);
    }
  },

  /**
   * Set user context
   */
  setUser(userId: string, email?: string, username?: string): void {
    Sentry.setUser({
      id: userId,
      username: username || email,
      // Don't include email in production for privacy
      ...(IS_DEV && email ? { email } : {}),
    });
  },

  /**
   * Clear user context (on logout)
   */
  clearUser(): void {
    Sentry.setUser(null);
  },

  /**
   * Set custom context
   */
  setContext(key: string, context: Record<string, any>): void {
    Sentry.setContext(key, context);
  },

  /**
   * Add breadcrumb (for debugging)
   */
  addBreadcrumb(params: {
    message: string;
    category?: string;
    level?: 'debug' | 'info' | 'warning' | 'error' | 'fatal';
    data?: Record<string, any>;
  }): void {
    Sentry.addBreadcrumb({
      message: params.message,
      category: params.category || 'custom',
      level: params.level || 'info',
      data: params.data,
      timestamp: Date.now() / 1000,
    });
  },

  /**
   * Capture exception
   */
  captureException(error: Error, context?: Record<string, any>): void {
    if (context) {
      Sentry.withScope((scope) => {
        Object.entries(context).forEach(([key, value]) => {
          scope.setContext(key, value);
        });
        Sentry.captureException(error);
      });
    } else {
      Sentry.captureException(error);
    }
  },

  /**
   * Capture message
   */
  captureMessage(message: string, level?: Sentry.SeverityLevel): void {
    Sentry.captureMessage(message, level || 'info');
  },

  /**
   * Track screen view
   */
  trackScreen(screenName: string): void {
    this.addBreadcrumb({
      message: `Screen viewed: ${screenName}`,
      category: 'navigation',
      level: 'info',
      data: { screen: screenName },
    });
  },

  /**
   * Track API call
   */
  trackAPICall(params: {
    endpoint: string;
    method: string;
    status?: number;
    duration?: number;
  }): void {
    this.addBreadcrumb({
      message: `API: ${params.method} ${params.endpoint}`,
      category: 'api',
      level: params.status && params.status >= 400 ? 'error' : 'info',
      data: params,
    });
  },

  /**
   * Track user action
   */
  trackAction(action: string, data?: Record<string, any>): void {
    this.addBreadcrumb({
      message: `Action: ${action}`,
      category: 'user',
      level: 'info',
      data,
    });
  },

  /**
   * Start transaction (for performance monitoring)
   */
  startTransaction(name: string, operation: string): Sentry.Transaction {
    return Sentry.startTransaction({
      name,
      op: operation,
    });
  },

  /**
   * Wrap async function with error tracking
   */
  wrapAsync<T>(fn: () => Promise<T>, context?: Record<string, any>): Promise<T> {
    return fn().catch((error) => {
      this.captureException(error, context);
      throw error;
    });
  },
};

/**
 * Hook for tracking screen in component
 */
export function useErrorTracking(screenName: string) {
  React.useEffect(() => {
    errorTrackingService.trackScreen(screenName);
  }, [screenName]);
}

/**
 * Hook for tracking component lifecycle
 */
export function useComponentErrorTracking(componentName: string) {
  React.useEffect(() => {
    errorTrackingService.addBreadcrumb({
      message: `${componentName} mounted`,
      category: 'lifecycle',
    });

    return () => {
      errorTrackingService.addBreadcrumb({
        message: `${componentName} unmounted`,
        category: 'lifecycle',
      });
    };
  }, [componentName]);
}

/**
 * HOC for wrapping component with error boundary
 */
export function withErrorTracking<P extends object>(
  Component: React.ComponentType<P>,
  componentName: string
): React.FC<P> {
  return (props: P) => {
    useComponentErrorTracking(componentName);
    return React.createElement(Component, props);
  };
}
