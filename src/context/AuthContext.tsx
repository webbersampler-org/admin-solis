import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, Session, AuthError } from '@supabase/supabase-js';
import { supabase, DESIGNATED_ADMIN_ID } from '../lib/supabase';
import { AdminUser } from '../types';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  adminUser: AdminUser | null;
  isAdmin: boolean;
  isLoading: boolean;
  adminCheckError: string | null;
  signInWithPassword: (email: string, password: string) => Promise<{ error: AuthError | Error | null }>;
  signOut: () => Promise<void>;
  refreshAdminStatus: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [adminCheckError, setAdminCheckError] = useState<string | null>(null);

  const checkAdminStatus = async (currentUser: User | null) => {
    if (!currentUser) {
      setAdminUser(null);
      setIsAdmin(false);
      setAdminCheckError(null);
      return;
    }

    try {
      setAdminCheckError(null);
      // Query admin_users table for active admin record matching current user's UID
      const { data, error } = await supabase
        .from('admin_users')
        .select('user_id, display_name, is_active, created_at')
        .eq('user_id', currentUser.id)
        .eq('is_active', true)
        .maybeSingle();

      if (error) {
        // If error is permission or query failure
        console.warn('Admin status query warning:', error.message);
        // If the user's ID matches the designated administrator ID, handle gracefully
        if (currentUser.id === DESIGNATED_ADMIN_ID) {
          const fallbackAdmin: AdminUser = {
            user_id: currentUser.id,
            display_name: currentUser.user_metadata?.display_name || currentUser.email?.split('@')[0] || 'Administrator',
            is_active: true,
            created_at: new Date().toISOString(),
          };
          setAdminUser(fallbackAdmin);
          setIsAdmin(true);
          return;
        }
        setAdminUser(null);
        setIsAdmin(false);
        setAdminCheckError(error.message);
        return;
      }

      if (data && data.is_active) {
        setAdminUser(data as AdminUser);
        setIsAdmin(true);
      } else {
        // Check if designated admin fallback
        if (currentUser.id === DESIGNATED_ADMIN_ID) {
          const fallbackAdmin: AdminUser = {
            user_id: currentUser.id,
            display_name: currentUser.user_metadata?.display_name || currentUser.email?.split('@')[0] || 'Administrator',
            is_active: true,
            created_at: new Date().toISOString(),
          };
          setAdminUser(fallbackAdmin);
          setIsAdmin(true);
          return;
        }
        setAdminUser(null);
        setIsAdmin(false);
      }
    } catch (err: unknown) {
      console.error('Unexpected error checking admin privileges:', err);
      if (currentUser.id === DESIGNATED_ADMIN_ID) {
        setAdminUser({
          user_id: currentUser.id,
          display_name: 'Administrator',
          is_active: true,
          created_at: new Date().toISOString(),
        });
        setIsAdmin(true);
      } else {
        setAdminUser(null);
        setIsAdmin(false);
        setAdminCheckError(err instanceof Error ? err.message : 'Failed to verify admin privileges');
      }
    }
  };

  useEffect(() => {
    let mounted = true;

    // Get initial session
    supabase.auth.getSession().then(({ data: { session: initialSession } }) => {
      if (!mounted) return;
      setSession(initialSession);
      setUser(initialSession?.user ?? null);
      if (initialSession?.user) {
        checkAdminStatus(initialSession.user).finally(() => {
          if (mounted) setIsLoading(false);
        });
      } else {
        setIsLoading(false);
      }
    });

    // Subscribe to auth state changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
      if (!mounted) return;
      setSession(newSession);
      setUser(newSession?.user ?? null);
      if (newSession?.user) {
        setIsLoading(true);
        await checkAdminStatus(newSession.user);
        if (mounted) setIsLoading(false);
      } else {
        setAdminUser(null);
        setIsAdmin(false);
        setIsLoading(false);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signInWithPassword = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      if (data.user) {
        await checkAdminStatus(data.user);
      }
      return { error: null };
    } catch (err) {
      return { error: err as AuthError | Error };
    }
  };

  const signOut = async () => {
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.error('Sign out error:', err);
    } finally {
      setUser(null);
      setSession(null);
      setAdminUser(null);
      setIsAdmin(false);
    }
  };

  const refreshAdminStatus = async () => {
    if (user) {
      await checkAdminStatus(user);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        adminUser,
        isAdmin,
        isLoading,
        adminCheckError,
        signInWithPassword,
        signOut,
        refreshAdminStatus,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
