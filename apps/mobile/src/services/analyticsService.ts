/**
 * Analytics Service
 * Tracks user events and properties using Mixpanel
 */

import { Mixpanel } from 'mixpanel-react-native';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

const MIXPANEL_TOKEN = process.env.EXPO_PUBLIC_MIXPANEL_TOKEN || '';

let mixpanel: Mixpanel | null = null;

export const analyticsService = {
  /**
   * Initialize Mixpanel
   * Call this on app startup
   */
  async initialize(): Promise<void> {
    if (!MIXPANEL_TOKEN || MIXPANEL_TOKEN.includes('placeholder')) {
      console.log('⚠️ Mixpanel not configured - analytics disabled');
      return;
    }

    try {
      mixpanel = new Mixpanel(MIXPANEL_TOKEN);
      await mixpanel.init();

      // Set super properties (included in all events)
      mixpanel.registerSuperProperties({
        platform: Platform.OS,
        app_version: Constants.expoConfig?.version || '0.1.0',
        device_name: Constants.deviceName,
        os_version: Platform.Version,
      });

      console.log('✅ Analytics initialized');
    } catch (error) {
      console.error('Failed to initialize analytics:', error);
    }
  },

  /**
   * Identify user
   * Call after authentication
   */
  identify(userId: string, properties?: Record<string, any>): void {
    if (!mixpanel) return;

    try {
      mixpanel.identify(userId);

      if (properties) {
        mixpanel.getPeople().set(properties);
      }
    } catch (error) {
      console.error('Analytics identify error:', error);
    }
  },

  /**
   * Set user properties
   */
  setUserProperties(properties: Record<string, any>): void {
    if (!mixpanel) return;

    try {
      mixpanel.getPeople().set(properties);
    } catch (error) {
      console.error('Analytics setUserProperties error:', error);
    }
  },

  /**
   * Increment user property
   */
  incrementUserProperty(property: string, value: number = 1): void {
    if (!mixpanel) return;

    try {
      mixpanel.getPeople().increment(property, value);
    } catch (error) {
      console.error('Analytics incrementUserProperty error:', error);
    }
  },

  /**
   * Track event
   */
  track(eventName: string, properties?: Record<string, any>): void {
    if (!mixpanel) return;

    try {
      mixpanel.track(eventName, properties);
    } catch (error) {
      console.error('Analytics track error:', error);
    }
  },

  /**
   * Track screen view
   */
  trackScreen(screenName: string, properties?: Record<string, any>): void {
    this.track('Screen Viewed', {
      screen_name: screenName,
      ...properties,
    });
  },

  /**
   * Track authentication events
   */
  auth: {
    signUp(method: 'email' | 'google' | 'apple'): void {
      analyticsService.track('Sign Up', { method });
    },

    signIn(method: 'email' | 'google' | 'apple' | 'dev'): void {
      analyticsService.track('Sign In', { method });
    },

    signOut(): void {
      analyticsService.track('Sign Out');
      if (mixpanel) {
        mixpanel.reset();
      }
    },
  },

  /**
   * Track onboarding events
   */
  onboarding: {
    started(): void {
      analyticsService.track('Onboarding Started');
    },

    stepCompleted(step: number, totalSteps: number): void {
      analyticsService.track('Onboarding Step Completed', {
        step,
        total_steps: totalSteps,
        progress: (step / totalSteps) * 100,
      });
    },

    completed(): void {
      analyticsService.track('Onboarding Completed');
      analyticsService.setUserProperties({
        onboarded_at: new Date().toISOString(),
      });
    },

    skipped(step: number): void {
      analyticsService.track('Onboarding Skipped', { step });
    },
  },

  /**
   * Track medication events
   */
  medication: {
    added(params: {
      name: string;
      method: 'manual' | 'ocr';
      hasSchedule: boolean;
    }): void {
      analyticsService.track('Medication Added', params);
      analyticsService.incrementUserProperty('total_medications');
    },

    edited(medicationId: string): void {
      analyticsService.track('Medication Edited', { medication_id: medicationId });
    },

    deleted(medicationId: string): void {
      analyticsService.track('Medication Deleted', { medication_id: medicationId });
    },

    doseMarked(params: {
      medicationId: string;
      status: 'taken' | 'skipped' | 'delayed';
      withMood?: boolean;
      withNotes?: boolean;
    }): void {
      analyticsService.track('Dose Marked', params);
      analyticsService.incrementUserProperty('total_doses');

      if (params.status === 'taken') {
        analyticsService.incrementUserProperty('total_doses_taken');
      }
    },
  },

  /**
   * Track OCR events
   */
  ocr: {
    started(method: 'camera' | 'gallery'): void {
      analyticsService.track('OCR Started', { method });
    },

    completed(params: {
      processingTime: number;
      medicationCount: number;
      confidence: number;
    }): void {
      analyticsService.track('OCR Completed', params);
      analyticsService.incrementUserProperty('total_ocr_scans');
    },

    failed(error: string): void {
      analyticsService.track('OCR Failed', { error });
    },

    retry(): void {
      analyticsService.track('OCR Retried');
    },
  },

  /**
   * Track subscription events
   */
  subscription: {
    paywallViewed(source: string): void {
      analyticsService.track('Paywall Viewed', { source });
    },

    productViewed(params: {
      productId: string;
      price: string;
      period: 'monthly' | 'yearly';
    }): void {
      analyticsService.track('Product Viewed', params);
    },

    purchaseStarted(params: {
      productId: string;
      price: string;
      period: 'monthly' | 'yearly';
    }): void {
      analyticsService.track('Purchase Started', params);
    },

    purchaseCompleted(params: {
      productId: string;
      price: string;
      plan: 'premium' | 'family';
      revenue: number;
    }): void {
      analyticsService.track('Purchase Completed', params);
      analyticsService.setUserProperties({
        plan: params.plan,
        subscribed_at: new Date().toISOString(),
        lifetime_revenue: params.revenue,
      });
      mixpanel?.getPeople().trackCharge(params.revenue);
    },

    purchaseFailed(params: {
      productId: string;
      error: string;
    }): void {
      analyticsService.track('Purchase Failed', params);
    },

    cancelled(params: {
      plan: 'premium' | 'family';
      tenure_days: number;
    }): void {
      analyticsService.track('Subscription Cancelled', params);
      analyticsService.setUserProperties({
        cancelled_at: new Date().toISOString(),
      });
    },

    restored(): void {
      analyticsService.track('Purchases Restored');
    },
  },

  /**
   * Track feature usage
   */
  features: {
    aiAssistantOpened(): void {
      analyticsService.track('AI Assistant Opened');
      analyticsService.incrementUserProperty('ai_sessions');
    },

    aiMessageSent(messageLength: number): void {
      analyticsService.track('AI Message Sent', { message_length: messageLength });
      analyticsService.incrementUserProperty('ai_messages');
    },

    pdfReportGenerated(params: {
      type: 'adherence' | 'medications' | 'custom';
      pageCount: number;
    }): void {
      analyticsService.track('PDF Report Generated', params);
      analyticsService.incrementUserProperty('pdf_reports');
    },

    themeChanged(theme: string): void {
      analyticsService.track('Theme Changed', { theme });
      analyticsService.setUserProperties({ theme });
    },

    interfaceModeChanged(mode: 'default' | 'simple' | 'caregiver'): void {
      analyticsService.track('Interface Mode Changed', { mode });
      analyticsService.setUserProperties({ interface_mode: mode });
    },
  },

  /**
   * Track engagement
   */
  engagement: {
    sessionStarted(): void {
      analyticsService.track('Session Started');
      analyticsService.incrementUserProperty('total_sessions');
    },

    sessionEnded(duration: number): void {
      analyticsService.track('Session Ended', {
        duration_seconds: duration,
        duration_minutes: Math.round(duration / 60),
      });
    },

    pushNotificationOpened(type: string): void {
      analyticsService.track('Push Notification Opened', { type });
    },

    pushNotificationDismissed(type: string): void {
      analyticsService.track('Push Notification Dismissed', { type });
    },

    deepLinkOpened(url: string): void {
      analyticsService.track('Deep Link Opened', { url });
    },
  },

  /**
   * Track errors
   */
  error: {
    occurred(params: {
      error: string;
      screen?: string;
      action?: string;
      fatal?: boolean;
    }): void {
      analyticsService.track('Error Occurred', params);
    },
  },

  /**
   * Track performance metrics
   */
  performance: {
    appLaunch(duration: number): void {
      analyticsService.track('App Launch', {
        duration_ms: duration,
        duration_seconds: duration / 1000,
      });
    },

    screenLoad(params: {
      screen: string;
      duration: number;
    }): void {
      analyticsService.track('Screen Load', {
        screen: params.screen,
        duration_ms: params.duration,
      });
    },
  },
};

/**
 * Hook for tracking screen views automatically
 */
export function useScreenTracking(screenName: string) {
  React.useEffect(() => {
    analyticsService.trackScreen(screenName);
  }, [screenName]);
}

/**
 * Hook for tracking component mount/unmount
 */
export function useComponentTracking(componentName: string) {
  React.useEffect(() => {
    analyticsService.track(`${componentName} Mounted`);

    return () => {
      analyticsService.track(`${componentName} Unmounted`);
    };
  }, [componentName]);
}

import React from 'react';
