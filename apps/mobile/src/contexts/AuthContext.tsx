import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Session, User as SupabaseUser } from '@supabase/supabase-js';

interface AuthContextType {
  session: Session | null;
  user: SupabaseUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, name: string) => Promise<void>;
  signOut: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInWithApple: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updatePassword: (newPassword: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: React.ReactNode;
}

// Check if we're in dev mode (no caching to allow hot reload)
function isDevMode() {
  // ONLY use explicit dev mode flag - ignore Supabase configuration
  return process.env.EXPO_PUBLIC_DEV_MODE === 'true';
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log('🔍 AuthProvider useEffect - Checking mode...');
    console.log('   EXPO_PUBLIC_DEV_MODE:', process.env.EXPO_PUBLIC_DEV_MODE);
    console.log('   isDevMode():', isDevMode());

    if (isDevMode()) {
      // Development mode: no authentication required
      console.log('🔧 Running in DEV MODE (mock authentication enabled)');
      setLoading(false);
      return;
    }

    console.log('🔗 Running in PRODUCTION MODE (using Supabase)');

    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    console.log('🔐 signIn called with:', { email, isDevMode: isDevMode() });

    if (isDevMode()) {
      // Development mode: simulate successful login
      console.log('✅ Creating mock session...');

      const mockUser = {
        id: 'dev-user-123',
        email,
        user_metadata: { name: 'Dev User' },
        app_metadata: {},
        aud: 'authenticated',
        created_at: new Date().toISOString(),
      } as SupabaseUser;

      const mockSession = {
        access_token: 'dev-token',
        refresh_token: 'dev-refresh',
        user: mockUser,
        expires_in: 3600,
        expires_at: Date.now() + 3600000,
        token_type: 'bearer',
      } as Session;

      setSession(mockSession);
      setUser(mockUser);

      // Salvar sessão mock no localStorage para o tRPC poder acessar
      if (typeof window !== 'undefined' && window.localStorage) {
        try {
          const sessionKey = `sb-${process.env.EXPO_PUBLIC_SUPABASE_URL?.split('//')[1]?.split('.')[0] || 'local'}-auth-token`;
          localStorage.setItem(sessionKey, JSON.stringify(mockSession));
          console.log('💾 Mock session saved to localStorage');
        } catch (error) {
          console.warn('Failed to save mock session to localStorage:', error);
        }
      }

      console.log('✅ Mock session created successfully!', { user: mockUser.email });
      return;
    }

    console.log('🔗 Using real Supabase authentication...');

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
  };

  const signUp = async (email: string, password: string, name: string) => {
    if (isDevMode()) {
      // Development mode: simulate successful signup
      const mockUser = {
        id: 'dev-user-' + Date.now(),
        email,
        user_metadata: { name },
        app_metadata: {},
        aud: 'authenticated',
        created_at: new Date().toISOString(),
      } as SupabaseUser;

      const mockSession = {
        access_token: 'dev-token',
        refresh_token: 'dev-refresh',
        user: mockUser,
        expires_in: 3600,
        expires_at: Date.now() + 3600000,
        token_type: 'bearer',
      } as Session;

      setSession(mockSession);
      setUser(mockUser);
      return;
    }

    const { error, data } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
        },
      },
    });
    if (error) throw error;

    // Create user profile in our database
    if (data.user) {
      // This will be handled by a database trigger or server-side function
      // For now, we'll just complete the signup
    }
  };

  const signOut = async () => {
    if (isDevMode()) {
      // Development mode: just clear session
      setSession(null);
      setUser(null);
      return;
    }

    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  const signInWithGoogle = async () => {
    if (isDevMode()) {
      throw new Error('Google Sign-In não disponível no modo de desenvolvimento');
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: 'com.healthmed.app://auth/callback',
      },
    });
    if (error) throw error;
  };

  const signInWithApple = async () => {
    if (isDevMode()) {
      throw new Error('Apple Sign-In não disponível no modo de desenvolvimento');
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'apple',
      options: {
        redirectTo: 'com.healthmed.app://auth/callback',
      },
    });
    if (error) throw error;
  };

  const resetPassword = async (email: string) => {
    if (isDevMode()) {
      // In dev mode, just show success
      console.log('🔧 Dev mode: Simulating password reset for', email);
      return;
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: 'com.healthmed.app://auth/reset-password',
    });
    if (error) throw error;
  };

  const updatePassword = async (newPassword: string) => {
    if (isDevMode()) {
      throw new Error('Password update não disponível no modo de desenvolvimento');
    }

    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });
    if (error) throw error;
  };

  const value = {
    session,
    user,
    loading,
    signIn,
    signUp,
    signOut,
    signInWithGoogle,
    signInWithApple,
    resetPassword,
    updatePassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

