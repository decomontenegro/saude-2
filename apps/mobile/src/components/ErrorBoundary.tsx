/**
 * Error Boundary Component
 * Catches React errors and displays fallback UI
 */

import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import { Button } from '@health-med/ui';
import { theme } from '@health-med/ui';
import { errorTrackingService } from '../services/errorTrackingService';
import * as Updates from 'expo-updates';
import { ErrorBoundary as RNErrorBoundary } from 'react-native-error-boundary';

interface ErrorFallbackProps {
  error: Error;
  resetError: () => void;
}

/**
 * Error fallback UI
 */
const ErrorFallback: React.FC<ErrorFallbackProps> = ({ error, resetError }) => {
  const [showDetails, setShowDetails] = React.useState(false);

  const handleReload = async () => {
    try {
      await Updates.reloadAsync();
    } catch (e) {
      // If reload fails, just reset the error boundary
      resetError();
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          {/* Error icon */}
          <Text style={styles.emoji}>⚠️</Text>

          {/* Error message */}
          <Text style={styles.title}>Algo deu errado</Text>
          <Text style={styles.subtitle}>
            Desculpe, ocorreu um erro inesperado. Nossa equipe foi notificada e estamos trabalhando
            para resolver.
          </Text>

          {/* Actions */}
          <View style={styles.actions}>
            <Button onPress={handleReload} fullWidth size="large">
              Recarregar App
            </Button>

            <Button onPress={resetError} variant="outline" fullWidth size="large">
              Tentar Novamente
            </Button>

            <Button
              onPress={() => setShowDetails(!showDetails)}
              variant="ghost"
              size="small"
              fullWidth
            >
              {showDetails ? 'Ocultar' : 'Ver'} Detalhes Técnicos
            </Button>
          </View>

          {/* Error details (for debugging) */}
          {showDetails && (
            <View style={styles.detailsContainer}>
              <Text style={styles.detailsTitle}>Detalhes do Erro:</Text>
              <View style={styles.detailsBox}>
                <Text style={styles.detailsText}>{error.name}</Text>
                <Text style={styles.detailsText}>{error.message}</Text>
                {error.stack && (
                  <Text style={styles.detailsStack}>{error.stack.substring(0, 500)}...</Text>
                )}
              </View>
            </View>
          )}

          {/* Support info */}
          <View style={styles.supportInfo}>
            <Text style={styles.supportText}>
              Precisa de ajuda? Entre em contato:{'\n'}
              <Text style={styles.supportEmail}>support@healthmedmanager.com</Text>
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

/**
 * Error boundary wrapper component (Class-based)
 */
interface AppErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class AppErrorBoundary extends React.Component<AppErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: AppErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Log to error tracking service
    errorTrackingService.captureException(error, {
      stackTrace: errorInfo.componentStack || '',
      errorBoundary: true,
    });

    // Log to console in development
    if (__DEV__) {
      console.error('Error Boundary caught error:', error);
      console.error('Error info:', errorInfo);
    }
  }

  resetError = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError && this.state.error) {
      return <ErrorFallback error={this.state.error} resetError={this.resetError} />;
    }

    return this.props.children;
  }
}

/**
 * Screen-level error boundary
 * Use this for individual screens to prevent whole app crash
 */
interface ScreenErrorBoundaryProps {
  children: React.ReactNode;
  screenName: string;
  fallback?: React.ReactNode;
}

export const ScreenErrorBoundary: React.FC<ScreenErrorBoundaryProps> = ({
  children,
  screenName,
  fallback,
}) => {
  const handleError = (error: Error, stackTrace: string) => {
    errorTrackingService.captureException(error, {
      screen: screenName,
      stackTrace,
      errorBoundary: 'screen',
    });

    console.error(`Error in ${screenName}:`, error);
  };

  const customFallback = fallback || (
    <View style={styles.screenErrorContainer}>
      <Text style={styles.screenErrorEmoji}>😕</Text>
      <Text style={styles.screenErrorTitle}>Erro ao carregar tela</Text>
      <Text style={styles.screenErrorText}>
        Não foi possível carregar esta tela. Tente voltar e acessar novamente.
      </Text>
    </View>
  );

  return (
    <RNErrorBoundary
      FallbackComponent={({ resetError }) => (
        <SafeAreaView style={styles.container}>
          <View style={styles.content}>
            {customFallback}
            <Button onPress={resetError} variant="outline" style={styles.retryButton}>
              Tentar Novamente
            </Button>
          </View>
        </SafeAreaView>
      )}
      onError={handleError}
    >
      {children}
    </RNErrorBoundary>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    padding: theme.spacing.xl,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emoji: {
    fontSize: 80,
    marginBottom: theme.spacing.lg,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: theme.spacing.sm,
  },
  subtitle: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: theme.spacing.xxl,
    paddingHorizontal: theme.spacing.md,
  },
  actions: {
    width: '100%',
    gap: theme.spacing.md,
    marginBottom: theme.spacing.xl,
  },
  detailsContainer: {
    width: '100%',
    marginTop: theme.spacing.lg,
  },
  detailsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  detailsBox: {
    backgroundColor: theme.colors.backgroundLight,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  detailsText: {
    fontSize: 12,
    color: theme.colors.error,
    fontFamily: 'Courier',
    marginBottom: theme.spacing.xs,
  },
  detailsStack: {
    fontSize: 10,
    color: theme.colors.textSecondary,
    fontFamily: 'Courier',
    marginTop: theme.spacing.sm,
  },
  supportInfo: {
    marginTop: theme.spacing.xl,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.secondaryLight,
    borderRadius: theme.borderRadius.md,
  },
  supportText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  supportEmail: {
    color: theme.colors.accent,
    fontWeight: '600',
  },
  screenErrorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xl,
  },
  screenErrorEmoji: {
    fontSize: 64,
    marginBottom: theme.spacing.lg,
  },
  screenErrorTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
    textAlign: 'center',
  },
  screenErrorText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  retryButton: {
    marginTop: theme.spacing.xl,
  },
});
