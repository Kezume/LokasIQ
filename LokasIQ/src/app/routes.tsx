import { createBrowserRouter } from 'react-router';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import NewAnalysis from './pages/NewAnalysis';
import AnalysisResult from './pages/AnalysisResult';
import CompareLocations from './pages/CompareLocations';
import Riwayat from './pages/Riwayat';
import Billing from './pages/Billing';
import Pengaturan from './pages/Pengaturan';
import DashboardLayout from './components/DashboardLayout';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import AuthCallback from './pages/auth/AuthCallback';
import ProtectedRoute from './components/ProtectedRoute';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: LandingPage,
  },
  {
    path: '/login',
    Component: LoginPage,
  },
  {
    path: '/register',
    Component: RegisterPage,
  },
  {
    path: '/auth/callback',
    Component: AuthCallback,
  },
  {
    path: '/app',
    element: (
      <ProtectedRoute>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        Component: Dashboard,
      },
      {
        path: 'analisis-baru',
        Component: NewAnalysis,
      },
      {
        path: 'hasil/:id',
        Component: AnalysisResult,
      },
      {
        path: 'riwayat',
        Component: Riwayat,
      },
      {
        path: 'perbandingan',
        Component: CompareLocations,
      },
      {
        path: 'billing',
        Component: Billing,
      },
      {
        path: 'pengaturan',
        Component: Pengaturan,
      },
    ],
  },
]);
