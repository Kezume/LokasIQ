import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router';
import {
  LayoutDashboard,
  MapPin,
  History,
  GitCompare,
  CreditCard,
  Settings,
  Menu,
  X,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Lock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from './ui/button';
import { toast } from 'sonner';
import { useTranslation } from '../hooks/useTranslation';

const DashboardLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const tier = user?.subscriptionTier?.toLowerCase() || 'free trial';
  const isPro = tier === 'pro' || tier === 'enterprise';
  const isBasicOrAbove = tier === 'basic' || isPro;

  const menuItems = [
    { path: '/app', label: t('dashboard'), icon: LayoutDashboard },
    { path: '/app/analisis-baru', label: t('newAnalysis'), icon: MapPin },
    {
      path: '/app/riwayat',
      label: t('history'),
      icon: History,
      locked: !isBasicOrAbove,
      requiredTier: 'Basic',
      toastTitle: 'Fitur Basic',
      toastDesc: 'Riwayat analisis tersedia mulai paket Basic.',
    },
    {
      path: '/app/perbandingan',
      label: t('comparison'),
      icon: GitCompare,
      locked: !isPro,
      requiredTier: 'Pro',
      toastTitle: t('proFeatureTitle'),
      toastDesc: t('proFeatureDesc'),
    },
    { path: '/app/billing', label: t('billing'), icon: CreditCard },
    { path: '/app/pengaturan', label: t('preferences'), icon: Settings },
  ];

  const isActive = (path: string) => {
    if (path === '/app') {
      return location.pathname === '/app';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className="flex h-screen bg-muted">
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 h-screen bg-sidebar text-sidebar-foreground z-50 transition-all duration-300 ${
          collapsed ? 'w-20' : 'w-64'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 flex items-center justify-between border-b border-sidebar-border">
            {!collapsed && (
              <Link to="/" className="flex items-center gap-2">
                <MapPin className="w-8 h-8 text-primary" />
                <span className="text-xl font-bold">LokasIQ</span>
              </Link>
            )}
            {collapsed && (
              <Link to="/" className="mx-auto">
                <MapPin className="w-8 h-8 text-primary" />
              </Link>
            )}
            {/* Mobile Close */}
            <button
              onClick={() => setMobileOpen(false)}
              className="lg:hidden text-sidebar-foreground"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* User Info */}
          {!collapsed && user && (
            <div className="p-4 border-b border-sidebar-border">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-bold font-heading shadow-sm">
                  {user.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate text-sidebar-foreground">{user.name}</p>
                  <p className="text-sm text-sidebar-foreground/70 truncate">{user.email}</p>
                </div>
              </div>
              <div className="mt-3 px-3 py-2 bg-white/10 rounded-xl border border-white/5">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs text-sidebar-foreground/70">{user.subscriptionTier.toUpperCase()} Plan</p>
                  <span className={`w-2 h-2 rounded-full ${(user.subscriptionTier === 'pro' || user.subscriptionTier === 'enterprise') ? 'bg-primary animate-pulse' : 'bg-slate-400'}`}></span>
                </div>
                <p className="text-sm font-medium text-sidebar-foreground">
                  {user.quotaUsed} / {user.quotaLimit > 1000 ? t('unlimited') : user.quotaLimit} {t('analysisCount')}
                </p>
              </div>
            </div>
          )}

          {/* Navigation */}
          <nav className="flex-1 p-4 overflow-y-auto">
            <ul className="space-y-2">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);
                const isLocked = item.locked ?? false;

                return (
                  <li key={item.path}>
                    <Link
                      to={isLocked ? '#' : item.path}
                      onClick={(e) => {
                        if (isLocked) {
                          e.preventDefault();
                          toast.error(item.toastTitle || t('proFeatureTitle'), {
                            description: item.toastDesc || t('proFeatureDesc'),
                            action: {
                              label: t('upgrade'),
                              onClick: () => navigate('/app/billing')
                            }
                          });
                        } else {
                          setMobileOpen(false);
                        }
                      }}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                        active
                          ? 'bg-sidebar-primary text-sidebar-primary-foreground shadow-sm font-medium'
                          : isLocked
                            ? 'opacity-50 cursor-not-allowed text-sidebar-foreground/50'
                            : 'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground text-sidebar-foreground/80'
                      }`}
                    >
                      <Icon className="w-5 h-5 flex-shrink-0" />
                      {!collapsed && <span className="flex-1">{item.label}</span>}
                      {!collapsed && isLocked && (
                        <span className="flex items-center gap-1">
                          <Lock className="w-3.5 h-3.5 text-sidebar-foreground/40" />
                          <span className="text-[10px] font-semibold text-sidebar-foreground/40 uppercase tracking-wide">
                            {item.requiredTier}
                          </span>
                        </span>
                      )}
                      {collapsed && isLocked && <Lock className="w-3 h-3 text-sidebar-foreground/40" />}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Logout */}
          <div className="p-4 border-t border-sidebar-border">
            <button
              onClick={logout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-sidebar-accent hover:text-sidebar-accent-foreground text-sidebar-foreground/80 transition-colors"
            >
              <LogOut className="w-5 h-5 flex-shrink-0" />
              {!collapsed && <span>{t('logout')}</span>}
            </button>
          </div>

          {/* Collapse Toggle - Desktop Only */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex absolute -right-3 top-20 w-6 h-6 bg-sidebar-primary text-sidebar-primary-foreground rounded-full items-center justify-center shadow-lg"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar - Mobile */}
        <header className="lg:hidden bg-white border-b border-border p-4 flex items-center justify-between">
          <button onClick={() => setMobileOpen(true)}>
            <Menu className="w-6 h-6" />
          </button>
          <Link to="/" className="flex items-center gap-2">
            <MapPin className="w-6 h-6 text-secondary" />
            <span className="font-bold">LokasIQ</span>
          </Link>
          <div className="w-6" />
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
