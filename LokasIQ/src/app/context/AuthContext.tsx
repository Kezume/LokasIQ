import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authService } from '../api/services';

export type SubscriptionTier = 'free' | 'basic' | 'pro' | 'enterprise';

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

const mapApiUserToUser = (data: any): User => ({
  id: data.id || '',
  name: data.full_name || '',
  email: data.email || '',
  avatarUrl: data.avatar_url || undefined,
  subscriptionTier: ((data.tier || 'basic') as string).toLowerCase() as SubscriptionTier,
  quotaUsed: 0,
  quotaLimit: (data.tier || '').toLowerCase() === 'pro' ? 9999 : 50,
});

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
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
