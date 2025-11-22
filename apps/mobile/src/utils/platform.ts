/**
 * Platform-specific utilities
 * Helps handle differences between web and native
 */

import { Platform } from 'react-native';

export const isWeb = Platform.OS === 'web';
export const isIOS = Platform.OS === 'ios';
export const isAndroid = Platform.OS === 'android';

/**
 * Safe import for platform-specific modules
 */
export function safeRequire<T>(moduleName: string, fallback?: T): T | undefined {
  if (isWeb) {
    return fallback;
  }
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require(moduleName);
  } catch {
    return fallback;
  }
}











