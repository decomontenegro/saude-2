import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

// Safe import of SecureStore (only on native) - lazy load
function getSecureStore() {
  if (Platform.OS === 'web') {
    return null;
  }
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('expo-secure-store');
  } catch (error) {
    return null;
  }
}

// Lazy load Supabase configuration (avoid accessing process.env at import time)
function getSupabaseConfig() {
  const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
  const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';

  // Silently handle unconfigured Supabase - dev mode fallback is available
  // No need to spam console with warnings

  return {
    url: supabaseUrl || 'https://placeholder.supabase.co',
    key: supabaseAnonKey || 'placeholder-key'
  };
}

// Custom storage implementation for React Native using SecureStore
const ExpoSecureStoreAdapter = {
  getItem: (key: string) => {
    if (Platform.OS === 'web') {
      try {
        return localStorage.getItem(key);
      } catch (error) {
        // Silently fail - dev mode is expected
        return null;
      }
    }
    const SecureStore = getSecureStore();
    if (SecureStore) {
      return SecureStore.getItemAsync(key).catch(() => null);
    }
    return Promise.resolve(null);
  },
  setItem: (key: string, value: string) => {
    if (Platform.OS === 'web') {
      try {
        localStorage.setItem(key, value);
        return Promise.resolve();
      } catch (error) {
        // Silently fail - dev mode is expected
        return Promise.resolve();
      }
    }
    const SecureStore = getSecureStore();
    if (SecureStore) {
      return SecureStore.setItemAsync(key, value).catch(() => Promise.resolve());
    }
    return Promise.resolve();
  },
  removeItem: (key: string) => {
    if (Platform.OS === 'web') {
      try {
        localStorage.removeItem(key);
        return Promise.resolve();
      } catch (error) {
        // Silently fail - dev mode is expected
        return Promise.resolve();
      }
    }
    const SecureStore = getSecureStore();
    if (SecureStore) {
      return SecureStore.deleteItemAsync(key).catch(() => Promise.resolve());
    }
    return Promise.resolve();
  },
};

// Create Supabase client with fallback for unconfigured environments
// Use lazy initialization to avoid accessing process.env at import time
let _supabaseClient: ReturnType<typeof createClient> | null = null;

function getSupabaseClient() {
  if (!_supabaseClient) {
    const config = getSupabaseConfig();
    const isPlaceholder = config.url.includes('placeholder') || config.key.includes('placeholder');
    // Check for explicit dev mode flag
    const isDevMode = process.env.EXPO_PUBLIC_DEV_MODE === 'true';
    // Disable Supabase features in dev mode OR when using placeholder values
    const shouldDisable = isDevMode || isPlaceholder;

    _supabaseClient = createClient(config.url, config.key, {
      auth: {
        storage: ExpoSecureStoreAdapter as any,
        autoRefreshToken: !shouldDisable, // Disable auto-refresh in dev mode
        persistSession: !shouldDisable,   // Disable session persistence in dev mode
        detectSessionInUrl: Platform.OS === 'web' && !shouldDisable,
      },
    });
  }
  return _supabaseClient;
}

export const supabase = new Proxy({} as ReturnType<typeof createClient>, {
  get(target, prop) {
    return getSupabaseClient()[prop as keyof ReturnType<typeof createClient>];
  },
});
