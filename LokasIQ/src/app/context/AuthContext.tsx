import React, { createContext, useContext, useState, ReactNode } from 'react';
import { authService } from '../api/services';export type SubscriptionTier = 'free' | 'basic' | 'pro' | 'enterprise';

interface User {
  id: string;
  name: string;
  email: string;
  subscriptionTier: SubscriptionTier;
  quotaUsed: number;
  quotaLimit: number;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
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

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  React.useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('lokasiq_token');
      if (token) {
        try {
          const res = await authService.getMe();
          if (res.data) {
            setUser({
              id: res.data.id || '1',
              name: res.data.full_name,
              email: res.data.email,
              subscriptionTier: (res.data.tier || 'free').toLowerCase() as SubscriptionTier,
              quotaUsed: 0,
              quotaLimit: res.data.tier === 'Pro' ? 9999 : 50,
            });
          }
        } catch (e) {
          localStorage.removeItem('lokasiq_token');
        }
      }
    };
    initAuth();
  }, []);

  const login = async (email: string, password: string) => {
    const { token, user: userData } = await authService.login({ email, password });
    localStorage.setItem('lokasiq_token', token);
    setUser({
      id: userData.id,
      name: userData.full_name,
      email: userData.email,
      subscriptionTier: (userData.tier || 'free').toLowerCase() as SubscriptionTier,
      quotaUsed: 0,
      quotaLimit: userData.tier === 'Pro' ? 9999 : 50,
    });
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
        login,
        logout,
        updateQuota,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
