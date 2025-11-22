import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { AppProviders } from './src/providers/AppProviders';
import { AuthProvider, useAuth } from './src/contexts/AuthContext';
import { GuestDataProvider } from './src/contexts/GuestDataContext';
import { OnboardingProvider, useOnboarding } from './src/contexts/OnboardingContext';
import { ViewModeProvider } from './src/contexts/ViewModeContext';
import { ThemeProvider } from './src/contexts/ThemeContext';
import { InterfaceModeProvider } from './src/contexts/InterfaceModeContext';
import { OnboardingManager } from './src/components/OnboardingManager';
import { AppErrorBoundary } from './src/components/ErrorBoundary';
import { OfflineIndicator } from './src/components/OfflineIndicator';
import { AppNavigator } from './src/navigation/AppNavigator';
import { View, ActivityIndicator, StyleSheet, Text } from 'react-native';
import { theme } from '@health-med/ui';
import { trpc } from './src/lib/trpc';

function AppContent() {
  const { session, loading } = useAuth();
  const { hasSeenMainOnboarding, showMainOnboarding } = useOnboarding();
  const [error, setError] = useState<string | null>(null);

  // Catch any errors
  React.useEffect(() => {
    const errorHandler = (error: Error) => {
      // Ignore Supabase connection errors in dev mode
      if (error?.message?.includes('Failed to fetch') ||
          error?.message?.includes('ERR_CONNECTION_REFUSED') ||
          error?.message?.includes('127.0.0.1:54321')) {
        return; // Silently ignore - dev mode expected
      }

      console.error('App error:', error);
      setError(error.message);
    };

    // Global error handler (only works on web)
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('error', (e) => {
        if (e.message?.includes('Failed to fetch') || e.message?.includes('ERR_CONNECTION_REFUSED')) {
          e.preventDefault(); // Suppress error
          return;
        }
        errorHandler(e.error);
      });
      window.addEventListener('unhandledrejection', (e) => {
        if (e.reason?.message?.includes('Failed to fetch') ||
            e.reason?.message?.includes('ERR_CONNECTION_REFUSED') ||
            e.reason?.message?.includes('127.0.0.1:54321')) {
          e.preventDefault(); // Suppress error
          return;
        }
        errorHandler(e.reason);
      });
    }
  }, []);

  // Show main onboarding tour on first login (must be before any returns)
  React.useEffect(() => {
    if (session && !hasSeenMainOnboarding) {
      // Small delay to let navigation settle
      setTimeout(() => {
        showMainOnboarding();
      }, 1000);
    }
  }, [session, hasSeenMainOnboarding, showMainOnboarding]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingTitle}>Health Medication</Text>
        <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: 20 }} />
        <Text style={styles.loadingText}>Carregando...</Text>
      </View>
    );
  }

  // Show error if any
  if (error) {
    return (
      <View style={styles.loadingContainer}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>Erro ao carregar app</Text>
          <Text style={styles.errorText}>{error}</Text>
          <Text style={styles.errorHint}>
            Verifique o console do navegador para mais detalhes.
          </Text>
        </View>
      </View>
    );
  }

  // User is not authenticated
  return (
    <>
      <AppNavigator />
      {session && <OnboardingManager />}
      <OfflineIndicator />
    </>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <ThemeProvider>
        <InterfaceModeProvider>
          <AuthProvider>
            <AppProviders>
              <OnboardingProvider>
                <ViewModeProvider>
                  <GuestDataProvider>
                    <AppContent />
                    <StatusBar style="auto" />
                  </GuestDataProvider>
                </ViewModeProvider>
              </OnboardingProvider>
            </AppProviders>
          </AuthProvider>
        </InterfaceModeProvider>
      </ThemeProvider>
    </AppErrorBoundary>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    padding: 20,
  },
  loadingTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  loadingText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginTop: 12,
  },
  errorContainer: {
    maxWidth: 400,
    alignItems: 'center',
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.error,
    marginBottom: 12,
  },
  errorText: {
    fontSize: 14,
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  errorHint: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginTop: 8,
  },
});
