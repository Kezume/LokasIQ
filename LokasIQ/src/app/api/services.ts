import { fetchClient } from './client';
import { AnalysisResult } from '../data/mockData';

export const authService = {
  login: (data: any) => fetchClient('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  register: (data: any) => fetchClient('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  getMe: () => fetchClient('/user/me', { method: 'GET' }),
};

export const analysisService = {
  createAnalysis: (data: any) => fetchClient('/analysis/', { method: 'POST', body: JSON.stringify(data) }),
  getHistory: () => fetchClient('/analysis/history', { method: 'GET' }),
  getById: (id: string) => fetchClient(`/analysis/${id}`, { method: 'GET' }),
};

export const paymentService = {
  subscribe: (tier: string) => fetchClient('/subscribe', { method: 'POST', body: JSON.stringify({ tier }) }),
};
