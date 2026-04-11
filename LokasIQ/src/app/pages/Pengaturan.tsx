import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { Switch } from '../components/ui/switch';
import {
  User,
  Mail,
  Bell,
  Shield,
  Globe,
  Camera,
  Building,
  Loader2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useTranslation } from '../hooks/useTranslation';
import { authService } from '../api/services';
import { toast } from 'sonner';

const Pengaturan = () => {
  const { user, refreshAuth } = useAuth();
  const { language, setLanguage } = useLanguage();
  const { t } = useTranslation();

  const [activeTab, setActiveTab] = useState('profil');

  // Profile state
  const [fullName, setFullName] = useState(user?.name || '');
  const [job, setJob] = useState(t('jobOwner'));
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  // Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  useEffect(() => {
    if (user) {
      setFullName(user.name);
    }
  }, [user]);

  const handleUpdateProfile = async () => {
    if (!fullName) {
      toast.error(t('errorEmptyName'));
      return;
    }

    try {
      setIsUpdatingProfile(true);
      await authService.updateProfile({ full_name: fullName });
      await refreshAuth();
      toast.success(t('successProfile'));
    } catch (err: any) {
      toast.error(err.message || (language === 'id' ? 'Gagal memperbarui profil' : 'Failed to update profile'));
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handleUpdatePassword = async () => {
    if (user?.is_google_user) {
      toast.error(t('googlePassError'));
      return;
    }

    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error(t('errorEmptyPass'));
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error(t('errorMismatchPass'));
      return;
    }

    if (newPassword.length < 6) {
      toast.error(t('errorMinPass'));
      return;
    }

    try {
      setIsUpdatingPassword(true);
      await authService.changePassword({
        current_password: currentPassword,
        new_password: newPassword
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast.success(t('successPass'));
    } catch (err: any) {
      toast.error(err.message || (language === 'id' ? 'Gagal mengubah kata sandi' : 'Failed to change password'));
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const tabs = [
    { id: 'profil', label: t('profileTab'), icon: User },
    { id: 'preferensi', label: t('preferencesTab'), icon: Globe },
    { id: 'notifikasi', label: t('notificationsTab'), icon: Bell },
    { id: 'keamanan', label: t('securityTab'), icon: Shield },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-foreground mb-2">{t('settingsTitle')}</h1>
        <p className="text-muted-foreground">{t('settingsSubtitle')}</p>
      </motion.div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar Tabs */}
        <aside className="w-full md:w-64 space-y-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${activeTab === tab.id
                    ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20'
                    : 'text-muted-foreground hover:bg-muted dark:hover:bg-slate-800'
                  }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </aside>

        {/* Content Area */}
        <main className="flex-1">
          <AnimatePresence mode="wait">
            {activeTab === 'profil' && (
              <motion.div
                key="profil"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <Card className="p-8 rounded-3xl shadow-sm border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                  <div className="flex flex-col sm:flex-row items-center gap-6 mb-8">
                    <div className="relative group">
                      <div className="w-24 h-24 bg-primary text-white text-3xl font-bold rounded-2xl flex items-center justify-center shadow-inner font-heading">
                        {(fullName || user?.name || '?').charAt(0).toUpperCase()}
                      </div>
                      <button className="absolute -bottom-2 -right-2 w-8 h-8 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-full shadow-lg flex items-center justify-center border border-slate-100 dark:border-slate-800 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Camera className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="text-center sm:text-left">
                      <h3 className="text-xl font-bold text-foreground">{fullName}</h3>
                      <p className="text-sm text-muted-foreground capitalize">{user?.subscriptionTier} Plan</p>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="name">{t('fullName')}</Label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="name"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="pl-10 h-12 rounded-xl"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="job">{t('jobTitle')}</Label>
                      <div className="relative">
                        <Building className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="job"
                          value={job}
                          onChange={(e) => setJob(e.target.value)}
                          className="pl-10 h-12 rounded-xl"
                        />
                      </div>
                    </div>
                    <div className="space-y-2 sm:col-span-2">
                      <Label htmlFor="email">{t('emailAddress')}</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="email"
                          type="email"
                          value={user?.email}
                          className="pl-10 h-12 rounded-xl bg-muted"
                          disabled
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
                    <Button variant="outline" className="rounded-xl h-12 px-6" onClick={() => setFullName(user?.name || '')}>{t('cancel')}</Button>
                    <Button
                      onClick={handleUpdateProfile}
                      disabled={isUpdatingProfile}
                      className="rounded-xl h-12 px-8 shadow-lg shadow-primary/20 bg-primary text-white"
                    >
                      {isUpdatingProfile ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                      {t('saveChanges')}
                    </Button>
                  </div>
                </Card>
              </motion.div>
            )}

            {activeTab === 'preferensi' && (
              <motion.div
                key="preferensi"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <Card className="p-8 rounded-3xl shadow-sm border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                  <div className="space-y-8">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <h4 className="font-bold mb-1 text-foreground">{t('language')}</h4>
                        <p className="text-sm text-muted-foreground">{t('languageSubtitle')}</p>
                      </div>
                      <div className="w-full sm:w-48">
                        <Select
                          value={language}
                          onValueChange={(val) => setLanguage(val as 'id' | 'en')}
                        >
                          <SelectTrigger className="rounded-xl h-11">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="id">🇮🇩 Indonesia</SelectItem>
                            <SelectItem value="en">🇺🇸 English</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-bold mb-1 text-foreground">{t('theme')}</h4>
                        <p className="text-sm text-muted-foreground">{t('darkModeSubtitle')}</p>
                      </div>
                      <div className="flex gap-4">
                        <button
                          onClick={() => {
                            document.documentElement.classList.remove('dark');
                            localStorage.setItem('theme', 'light');
                          }}
                          className={`px-4 py-2 rounded-xl text-xs font-medium border transition-all ${!document.documentElement.classList.contains('dark')
                              ? 'bg-primary text-white border-primary shadow-md shadow-primary/20'
                              : 'bg-transparent text-muted-foreground border-slate-200 dark:border-slate-800'
                            }`}
                        >
                          {t('lightMode')}
                        </button>
                        <button
                          onClick={() => {
                            document.documentElement.classList.add('dark');
                            localStorage.setItem('theme', 'dark');
                          }}
                          className={`px-4 py-2 rounded-xl text-xs font-medium border transition-all ${document.documentElement.classList.contains('dark')
                              ? 'bg-primary text-white border-primary shadow-md shadow-primary/20'
                              : 'bg-transparent text-muted-foreground border-slate-200 dark:border-slate-800'
                            }`}
                        >
                          {t('darkMode')}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-bold mb-1 text-foreground">{t('defaultRadius')}</h4>
                        <p className="text-sm text-muted-foreground">{t('radiusSubtitle')}</p>
                      </div>
                      <div className="w-32">
                        <Input defaultValue="1500" className="rounded-xl text-center" />
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                    <Button
                      onClick={() => toast.success(t('successProfile'))}
                      className="rounded-xl h-12 px-6 shadow-lg shadow-primary/20 bg-primary text-white"
                    >
                      {t('applyChanges')}
                    </Button>
                  </div>
                </Card>
              </motion.div>
            )}

            {activeTab === 'notifikasi' && (
              <motion.div
                key="notifikasi"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <Card className="p-8 rounded-3xl shadow-sm border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                  <h3 className="text-xl font-bold mb-6 border-b border-slate-100 dark:border-slate-800 pb-4 text-slate-900 dark:text-white">{t('notificationPrefs')}</h3>
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div className="flex gap-4">
                        <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Mail className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <h4 className="font-bold text-foreground">{t('emailUpdates')}</h4>
                          <p className="text-xs text-muted-foreground">{t('emailUpdatesDesc')}</p>
                        </div>
                      </div>
                      <Switch defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex gap-4">
                        <div className="w-10 h-10 bg-secondary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Bell className="w-5 h-5 text-secondary" />
                        </div>
                        <div>
                          <h4 className="font-bold text-foreground">{t('analysisDone')}</h4>
                          <p className="text-xs text-muted-foreground">{t('analysisDoneDesc')}</p>
                        </div>
                      </div>
                      <Switch defaultChecked />
                    </div>
                  </div>
                  <div className="flex justify-end mt-8 pt-6 border-t border-slate-100 dark:border-slate-800">
                    <Button onClick={() => toast.success(t('successProfile'))} className="rounded-xl h-12 px-6 shadow-lg shadow-primary/20 bg-primary text-white">
                      {t('savePrefs')}
                    </Button>
                  </div>
                </Card>
              </motion.div>
            )}

            {activeTab === 'keamanan' && (
              <motion.div
                key="keamanan"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <Card className="p-8 rounded-3xl shadow-sm border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                  <h3 className="text-xl font-bold mb-6 border-b border-slate-100 dark:border-slate-800 pb-4 text-slate-900 dark:text-white">{t('changePass')}</h3>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="current">{t('currPass')}</Label>
                      <Input
                        id="current"
                        type="password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="••••••••"
                        className="rounded-xl h-12"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="new">{t('newPass')}</Label>
                      <Input
                        id="new"
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="••••••••"
                        className="rounded-xl h-12"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="confirm">{t('confirmPass')}</Label>
                      <Input
                        id="confirm"
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="rounded-xl h-12"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end mt-8 pt-6 border-t border-slate-100 dark:border-slate-800">
                    <Button
                      className="rounded-xl h-12 px-6 shadow-lg shadow-primary/20 bg-primary text-white"
                      onClick={handleUpdatePassword}
                      disabled={isUpdatingPassword}
                    >
                      {isUpdatingPassword ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                      {t('updatePass')}
                    </Button>
                  </div>

                  <div className="pt-8 border-t border-slate-100 dark:border-slate-800 mt-8">
                    <h4 className="font-bold text-destructive mb-2">{t('delete')} Akun</h4>
                    <p className="text-sm text-muted-foreground mb-4">
                      Tindakan ini tidak dapat dibatalkan. Seluruh data analisis Anda akan dihapus secara permanen.
                    </p>
                    <Button variant="destructive" className="rounded-xl">{t('delete')} Akun Selamanya</Button>
                  </div>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

export default Pengaturan;
