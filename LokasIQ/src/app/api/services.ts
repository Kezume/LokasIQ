import { fetchClient } from './client';
import { AnalysisResult } from '../data/mockData';

export const authService = {
  login: (data: any) => fetchClient('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  register: (data: any) => fetchClient('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  getMe: () => fetchClient('/user/me', { method: 'GET' }),
  manualUpgrade: () => fetchClient('/user/manual-upgrade', { method: 'POST' }),
  updateProfile: (data: { full_name: string }) => fetchClient('/user/profile', { method: 'PUT', body: JSON.stringify(data) }),
  changePassword: (data: { current_password: string; new_password: string }) => fetchClient('/user/password', { method: 'PUT', body: JSON.stringify(data) }),
};

export const analysisService = {
  createAnalysis: (data: any) => fetchClient('/analysis/', { method: 'POST', body: JSON.stringify(data) }),
  getHistory: () => fetchClient('/analysis/history', { method: 'GET' }),
  getById: (id: string) => fetchClient(`/analysis/${id}`, { method: 'GET' }),
};

export const paymentService = {
  subscribe: (tier: string) => fetchClient('/subscribe', { method: 'POST', body: JSON.stringify({ tier }) }),
};
