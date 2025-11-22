import { createTRPCReact } from '@trpc/react-query';
import { httpBatchLink } from '@trpc/client';
import type { AppRouter } from '@health-med/api';
import { supabase } from './supabase';
// @ts-expect-error - superjson types issue
import superjson from 'superjson';

// Create typed hooks
export const trpc = createTRPCReact<AppRouter>();

// Get auth token for authenticated requests
async function getAuthToken() {
  try {
    // Check dev mode first
    if (process.env.EXPO_PUBLIC_DEV_MODE === 'true' && typeof window !== 'undefined') {
      // Try to get mock session from localStorage
      const sessionKey = `sb-${process.env.EXPO_PUBLIC_SUPABASE_URL?.split('//')[1]?.split('.')[0] || 'local'}-auth-token`;
      const storedSession = localStorage.getItem(sessionKey);
      if (storedSession) {
        const session = JSON.parse(storedSession);
        console.log('🔧 Using dev mode token from localStorage');
        return session.access_token;
      }
    }

    // Try to get session from Supabase
    const {
      data: { session },
    } = await supabase.auth.getSession();
    return session?.access_token;
  } catch (error) {
    console.warn('Error getting auth token:', error);
    return null;
  }
}

// Get API URL - use localhost for web, or env variable
function getApiUrl() {
  if (typeof window !== 'undefined') {
    // Web environment
    return process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api/trpc';
  }
  // Mobile environment
  return process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api/trpc';
}

// Create tRPC client with error handling
// Use lazy initialization to avoid accessing process.env at import time
let _trpcClient: ReturnType<typeof trpc.createClient> | null = null;

function getTRPCClient() {
  if (!_trpcClient) {
    _trpcClient = trpc.createClient({
      transformer: superjson,
      links: [
        httpBatchLink({
          url: getApiUrl(),
          async headers() {
            try {
              const token = await getAuthToken();
              return {
                authorization: token ? `Bearer ${token}` : '',
              };
            } catch (error) {
              console.warn('Error setting headers:', error);
              return {};
            }
          },
          // Add error handling
          fetch: async (url, options) => {
            try {
              const response = await fetch(url, options);
              return response;
            } catch (error) {
              console.error('tRPC fetch error:', error);
              // Return a mock response to prevent app crash
              return new Response(
                JSON.stringify({
                  error: {
                    message: 'Backend não disponível. Verifique se o servidor está rodando.',
                  },
                }),
                {
                  status: 503,
                  headers: { 'Content-Type': 'application/json' },
                }
              );
            }
          },
        }),
      ],
    });
  }
  return _trpcClient;
}

export const trpcClient = new Proxy({} as ReturnType<typeof trpc.createClient>, {
  get(target, prop) {
    return getTRPCClient()[prop as keyof ReturnType<typeof trpc.createClient>];
  },
});
