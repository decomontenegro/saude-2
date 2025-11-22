import React, { useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { trpc, trpcClient } from '../lib/trpc';
import { subscriptionService } from '../services/subscriptionService';
import { notificationService } from '../services/notificationService';
import { analyticsService } from '../services/analyticsService';
import { errorTrackingService } from '../services/errorTrackingService';
import { offlineService } from '../services/offlineService';
import { useAuth } from '../contexts/AuthContext';

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000, // 1 minute
      retry: 1,
    },
  },
});

interface AppProvidersProps {
  children: React.ReactNode;
}

/**
 * Inner provider that has access to auth context
 */
const ServicesInitializer: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();

  useEffect(() => {
    // Initialize error tracking first
    errorTrackingService.initialize();

    // Initialize other services
    Promise.all([
      notificationService.initialize(),
      subscriptionService.initialize(user?.id),
      analyticsService.initialize(),
    ]).catch((error) => {
      console.error('Failed to initialize services:', error);
      errorTrackingService.captureException(error as Error, {
        context: 'service_initialization',
      });
    });

    // Track app launch
    analyticsService.engagement.sessionStarted();

    // Set up offline queue processing
    const unsubscribe = offlineService.onNetworkStatusChange(async (isOnline) => {
      if (isOnline) {
        console.log('📡 Back online - processing offline queue...');
        const result = await offlineService.processOfflineQueue(async (action) => {
          // Handle different action types
          switch (action.type) {
            case 'medication_log':
              // Process queued medication logs
              console.log('Processing queued medication log:', action.payload);
              // This will be handled by specific screens/services
              break;
            case 'daily_note':
              console.log('Processing queued daily note:', action.payload);
              break;
            default:
              console.log('Processing queued action:', action.type);
          }
        });

        if (result.successful > 0 || result.failed > 0) {
          analyticsService.track('Offline Queue Processed', {
            successful: result.successful,
            failed: result.failed,
          });
        }
      }
    });

    // Track session end on unmount
    const startTime = Date.now();
    return () => {
      const duration = Math.floor((Date.now() - startTime) / 1000);
      analyticsService.engagement.sessionEnded(duration);
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    // Login to services when user changes
    if (user?.id) {
      subscriptionService.login(user.id).catch((error) => {
        console.error('Failed to login to RevenueCat:', error);
      });

      analyticsService.identify(user.id, {
        email: user.email,
        name: user.user_metadata?.name,
      });

      errorTrackingService.setUser(
        user.id,
        user.email,
        user.user_metadata?.name
      );
    } else {
      // Logout from services
      subscriptionService.logout().catch((error) => {
        console.error('Failed to logout from RevenueCat:', error);
      });
      analyticsService.auth.signOut();
      errorTrackingService.clearUser();
    }
  }, [user?.id]);

  return <>{children}</>;
};

export const AppProviders: React.FC<AppProvidersProps> = ({ children }) => {
  return (
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>
        <ServicesInitializer>{children}</ServicesInitializer>
      </QueryClientProvider>
    </trpc.Provider>
  );
};

