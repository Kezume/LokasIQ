import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authService } from '../api/services';

export type SubscriptionTier = 'free trial' | 'basic' | 'pro' | 'enterprise';

interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  subscriptionTier: SubscriptionTier;
  quotaUsed: number;
  quotaLimit: number;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginWithToken: (token: string) => Promise<void>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  updateQuota: (used: number) => void;
  refreshAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

const mapApiUserToUser = (data: any): User => {
  console.log("Mapping API Data:", data);
  const tier = (data.tier || 'free trial').toLowerCase() as SubscriptionTier;
  console.log("Mapping API User, Tier:", tier);
  return {
    id: data.id || '',
    name: data.full_name || '',
    email: data.email || '',
    avatarUrl: data.avatar_url || undefined,
    subscriptionTier: tier,
    quotaUsed: (data.quota_used || 0),
    quotaLimit: tier === 'pro' ? 300 : (tier === 'enterprise' ? 999999 : (tier === 'basic' ? 50 : 3)),
  };
};

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize auth state from stored token on app load
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('lokasiq_token');
      if (token) {
        try {
          const res = await authService.getMe();
          if (res.data) {
            setUser(mapApiUserToUser(res.data));
          }
        } catch {
          localStorage.removeItem('lokasiq_token');
        }
      }
      setIsLoading(false);
    };
    initAuth();
  }, []);

  const login = async (email: string, password: string) => {
    const res = await authService.login({ email, password });
    localStorage.setItem('lokasiq_token', res.token);
    setUser(mapApiUserToUser(res.user));
  };

  const loginWithToken = async (token: string) => {
    localStorage.setItem('lokasiq_token', token);
    const res = await authService.getMe();
    if (!res.data) throw new Error('Failed to fetch user info');
    setUser(mapApiUserToUser(res.data));
  };

  const refreshAuth = async () => {
    setIsLoading(true);
    const token = localStorage.getItem('lokasiq_token');
    if (token) {
      try {
        const res = await authService.getMe();
        if (res.data) {
          // If the backend provided a fresh token (e.g. after a tier change), update it
          if (res.token) {
            console.log("Updating stale token with fresh one from GetMe");
            localStorage.setItem('lokasiq_token', res.token);
          }
          setUser(mapApiUserToUser(res.data));
        }
      } catch (err) {
        console.error("Failed to refresh auth:", err);
      }
    }
    setIsLoading(false);
  };

  const register = async (fullName: string, email: string, password: string) => {
    // Register first, then auto-login
    await authService.register({ full_name: fullName, email, password });
    const loginRes = await authService.login({ email, password });
    localStorage.setItem('lokasiq_token', loginRes.token);
    setUser(mapApiUserToUser(loginRes.user));
  };

  const logout = () => {
    localStorage.removeItem('lokasiq_token');
    setUser(null);
  };

  const updateQuota = (used: number) => {
    if (user) {
      setUser({ ...user, quotaUsed: used });
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        loginWithToken,
        register,
        logout,
        updateQuota,
        refreshAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
