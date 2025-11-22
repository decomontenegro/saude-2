/**
 * Error Handling Utilities
 * Provides comprehensive error handling, retry logic, and user-friendly error messages
 */

import { Alert } from 'react-native';
import NetInfo from '@react-native-community/netinfo';

/**
 * Custom error types for better error handling
 */
export class NetworkError extends Error {
  constructor(message: string = 'Erro de conexão com a internet') {
    super(message);
    this.name = 'NetworkError';
  }
}

export class AuthenticationError extends Error {
  constructor(message: string = 'Erro de autenticação') {
    super(message);
    this.name = 'AuthenticationError';
  }
}

export class ValidationError extends Error {
  constructor(message: string = 'Erro de validação') {
    super(message);
    this.name = 'ValidationError';
  }
}

export class ServerError extends Error {
  constructor(message: string = 'Erro no servidor') {
    super(message);
    this.name = 'ServerError';
  }
}

/**
 * User-friendly error messages
 */
export const errorMessages = {
  network: {
    title: 'Sem conexão',
    message: 'Verifique sua conexão com a internet e tente novamente.',
  },
  authentication: {
    title: 'Erro de autenticação',
    message: 'Sua sessão expirou. Por favor, faça login novamente.',
  },
  validation: {
    title: 'Dados inválidos',
    message: 'Por favor, verifique os dados informados e tente novamente.',
  },
  server: {
    title: 'Erro no servidor',
    message: 'Ocorreu um erro em nossos servidores. Tente novamente em alguns instantes.',
  },
  unknown: {
    title: 'Erro inesperado',
    message: 'Ocorreu um erro inesperado. Por favor, tente novamente.',
  },
  timeout: {
    title: 'Tempo esgotado',
    message: 'A operação demorou muito tempo. Verifique sua conexão e tente novamente.',
  },
};

/**
 * Get user-friendly error message from error object
 */
export function getUserFriendlyError(error: any): { title: string; message: string } {
  if (error instanceof NetworkError) {
    return errorMessages.network;
  }
  if (error instanceof AuthenticationError) {
    return errorMessages.authentication;
  }
  if (error instanceof ValidationError) {
    return errorMessages.validation;
  }
  if (error instanceof ServerError) {
    return errorMessages.server;
  }

  // Check error message for common patterns
  const errorMessage = error?.message?.toLowerCase() || '';

  if (errorMessage.includes('network') || errorMessage.includes('fetch')) {
    return errorMessages.network;
  }
  if (errorMessage.includes('timeout')) {
    return errorMessages.timeout;
  }
  if (errorMessage.includes('unauthorized') || errorMessage.includes('auth')) {
    return errorMessages.authentication;
  }

  return errorMessages.unknown;
}

/**
 * Show error alert to user
 */
export function showErrorAlert(error: any, customMessage?: string): void {
  const { title, message } = getUserFriendlyError(error);

  Alert.alert(
    title,
    customMessage || message,
    [{ text: 'OK', style: 'default' }],
    { cancelable: true }
  );
}

/**
 * Retry configuration
 */
export interface RetryConfig {
  maxAttempts: number;
  delayMs: number;
  exponentialBackoff: boolean;
  onRetry?: (attempt: number, error: Error) => void;
}

/**
 * Retry function with exponential backoff
 */
export async function retryOperation<T>(
  operation: () => Promise<T>,
  config: Partial<RetryConfig> = {}
): Promise<T> {
  const {
    maxAttempts = 3,
    delayMs = 1000,
    exponentialBackoff = true,
    onRetry,
  } = config;

  let lastError: Error;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error as Error;

      // Don't retry on authentication or validation errors
      if (
        error instanceof AuthenticationError ||
        error instanceof ValidationError
      ) {
        throw error;
      }

      // If this was the last attempt, throw the error
      if (attempt === maxAttempts) {
        throw error;
      }

      // Calculate delay with optional exponential backoff
      const delay = exponentialBackoff
        ? delayMs * Math.pow(2, attempt - 1)
        : delayMs;

      // Call retry callback if provided
      if (onRetry) {
        onRetry(attempt, error as Error);
      }

      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }

  throw lastError!;
}

/**
 * Network connection checker
 */
export const networkStatus = {
  /**
   * Check if device is online
   */
  async isOnline(): Promise<boolean> {
    const state = await NetInfo.fetch();
    return state.isConnected === true && state.isInternetReachable === true;
  },

  /**
   * Wait for network connection
   */
  async waitForConnection(timeoutMs: number = 30000): Promise<boolean> {
    const startTime = Date.now();

    while (Date.now() - startTime < timeoutMs) {
      if (await this.isOnline()) {
        return true;
      }
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    return false;
  },

  /**
   * Listen for network status changes
   */
  subscribe(callback: (isConnected: boolean) => void): () => void {
    return NetInfo.addEventListener(state => {
      callback(state.isConnected === true && state.isInternetReachable === true);
    });
  },
};

/**
 * Safe async operation wrapper
 * Catches errors and prevents app crashes
 */
export async function safeAsync<T>(
  operation: () => Promise<T>,
  fallback: T,
  options: {
    showAlert?: boolean;
    logError?: boolean;
    customMessage?: string;
  } = {}
): Promise<T> {
  const { showAlert = false, logError = true, customMessage } = options;

  try {
    return await operation();
  } catch (error) {
    if (logError) {
      console.error('Safe async operation failed:', error);
    }

    if (showAlert) {
      showErrorAlert(error, customMessage);
    }

    return fallback;
  }
}

/**
 * Timeout wrapper for promises
 */
export function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  errorMessage: string = 'Operation timed out'
): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error(errorMessage)), timeoutMs)
    ),
  ]);
}

/**
 * Error logger for production
 * Integrates with error reporting services (Sentry, Bugsnag, etc.)
 */
export const errorLogger = {
  /**
   * Log error to reporting service
   */
  log(error: Error, context?: Record<string, any>): void {
    if (__DEV__) {
      console.error('Error logged:', error, context);
      return;
    }

    // In production, send to error reporting service
    // Example: Sentry.captureException(error, { extra: context });
  },

  /**
   * Log error with user context
   */
  logWithUser(error: Error, userId: string, context?: Record<string, any>): void {
    this.log(error, {
      ...context,
      userId,
    });
  },

  /**
   * Log breadcrumb (for debugging error context)
   */
  breadcrumb(message: string, data?: Record<string, any>): void {
    if (__DEV__) {
      console.log('Breadcrumb:', message, data);
      return;
    }

    // Example: Sentry.addBreadcrumb({ message, data });
  },
};

/**
 * Form validation error helper
 */
export class FormValidationError extends Error {
  public fields: Record<string, string>;

  constructor(fields: Record<string, string>) {
    super('Form validation failed');
    this.name = 'FormValidationError';
    this.fields = fields;
  }
}

/**
 * Validate and throw FormValidationError if invalid
 */
export function validateForm(
  values: Record<string, any>,
  rules: Record<string, (value: any) => string | null>
): void {
  const errors: Record<string, string> = {};

  for (const [field, rule] of Object.entries(rules)) {
    const error = rule(values[field]);
    if (error) {
      errors[field] = error;
    }
  }

  if (Object.keys(errors).length > 0) {
    throw new FormValidationError(errors);
  }
}

/**
 * Common validation rules
 */
export const validationRules = {
  required: (message: string = 'Este campo é obrigatório') => (value: any) => {
    if (!value || (typeof value === 'string' && !value.trim())) {
      return message;
    }
    return null;
  },

  email: (message: string = 'Email inválido') => (value: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (value && !emailRegex.test(value)) {
      return message;
    }
    return null;
  },

  minLength: (min: number, message?: string) => (value: string) => {
    if (value && value.length < min) {
      return message || `Mínimo de ${min} caracteres`;
    }
    return null;
  },

  maxLength: (max: number, message?: string) => (value: string) => {
    if (value && value.length > max) {
      return message || `Máximo de ${max} caracteres`;
    }
    return null;
  },

  pattern: (regex: RegExp, message: string) => (value: string) => {
    if (value && !regex.test(value)) {
      return message;
    }
    return null;
  },
};
