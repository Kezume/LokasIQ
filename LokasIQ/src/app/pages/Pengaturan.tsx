import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { useAuth } from '../context/AuthContext';
import { User, Bell, Shield, Globe } from 'lucide-react';

const Pengaturan = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('profil');

  const tabs = [
    { id: 'profil', label: 'Profil Pengguna', icon: User },
    { id: 'notifikasi', label: 'Notifikasi', icon: Bell },
    { id: 'keamanan', label: 'Keamanan', icon: Shield },
    { id: 'preferensi', label: 'Preferensi', icon: Globe },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto mb-12">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-foreground mb-2">Pengaturan Akun</h1>
        <p className="text-muted-foreground">Kustomisasi profil, keamanan, dan preferensi aplikasi Anda.</p>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-2">
          {tabs.map((tab) => (
            <Button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              variant="ghost"
              className={`w-full justify-start rounded-xl h-12 transition-all ${
                activeTab === tab.id
                  ? 'text-primary bg-primary/10 hover:bg-primary/15 hover:text-primary font-medium'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-foreground'
              }`}
            >
              <tab.icon className="w-5 h-5 mr-3" />
              {tab.label}
            </Button>
          ))}
        </div>

        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            {activeTab === 'profil' && (
              <motion.div
                key="profil"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <Card className="p-8 rounded-3xl shadow-sm border-slate-200">
                  <h3 className="text-xl font-bold mb-6 border-b border-slate-100 pb-4">Informasi Personal</h3>
                  
                  <div className="flex items-center gap-6 mb-8">
                    <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center text-primary text-3xl font-bold">
                      {user?.name.charAt(0)}
                    </div>
                    <div>
                      <Button variant="outline" className="rounded-xl h-10 mb-2">Ubah Foto Profil</Button>
                      <p className="text-sm text-slate-500">Maks. ukuran 2MB. Format JPG, PNG.</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700">Nama Lengkap</label>
                        <input 
                          type="text" 
                          defaultValue={user?.name}
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700">Email Utama</label>
                        <input 
                          type="email" 
                          defaultValue={user?.email}
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors bg-slate-50 text-slate-500"
                          readOnly
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Pekerjaan / Jabatan</label>
                      <input 
                        type="text" 
                        defaultValue="Business Owner"
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-slate-100">
                    <Button variant="outline" className="rounded-xl h-12 px-6">Batal</Button>
                    <Button className="rounded-xl h-12 px-6 shadow-lg shadow-primary/20">Simpan Perubahan</Button>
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
                <Card className="p-8 rounded-3xl shadow-sm border-slate-200">
                  <h3 className="text-xl font-bold mb-6 border-b border-slate-100 pb-4">Preferensi Notifikasi</h3>
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-slate-800">Email Updates</p>
                        <p className="text-sm text-slate-500">Terima pembaruan terkait fitur terbaru LokasIQ.</p>
                      </div>
                      <input type="checkbox" className="w-5 h-5 accent-primary rounded cursor-pointer" defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-slate-800">Laporan Analisis Selesai</p>
                        <p className="text-sm text-slate-500">Pemberitahuan bila AI selesai menganalisis lokasi.</p>
                      </div>
                      <input type="checkbox" className="w-5 h-5 accent-primary rounded cursor-pointer" defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-slate-800">Tips & Rekomendasi Lokasi</p>
                        <p className="text-sm text-slate-500">Promosi dan insight eksklusif untuk perkembangan bisnis.</p>
                      </div>
                      <input type="checkbox" className="w-5 h-5 accent-primary rounded cursor-pointer" />
                    </div>
                  </div>
                  <div className="flex justify-end mt-8 pt-6 border-t border-slate-100">
                    <Button className="rounded-xl h-12 px-6 shadow-lg shadow-primary/20">Simpan Preferensi</Button>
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
                <Card className="p-8 rounded-3xl shadow-sm border-slate-200">
                  <h3 className="text-xl font-bold mb-6 border-b border-slate-100 pb-4">Ganti Kata Sandi</h3>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Kata Sandi Saat Ini</label>
                      <input 
                        type="password" 
                        placeholder="••••••••"
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Kata Sandi Baru</label>
                      <input 
                        type="password" 
                        placeholder="••••••••"
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Konfirmasi Kata Sandi Baru</label>
                      <input 
                        type="password" 
                        placeholder="••••••••"
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end mt-8 pt-6 border-t border-slate-100">
                    <Button className="rounded-xl h-12 px-6 shadow-lg shadow-primary/20">Update Kata Sandi</Button>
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
                <Card className="p-8 rounded-3xl shadow-sm border-slate-200 dark:border-slate-800">
                  <h3 className="text-xl font-bold mb-6 border-b border-slate-100 dark:border-slate-800 pb-4">Preferensi Tampilan</h3>
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">Bahasa Antarmuka</label>
                      <select className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary">
                        <option>Bahasa Indonesia</option>
                        <option>English</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">Tema Tampilan</label>
                      <div className="flex gap-4">
                        <label 
                          className={`flex items-center gap-2 cursor-pointer border px-4 py-3 rounded-xl transition-colors ${
                            !document.documentElement.classList.contains('dark') 
                              ? 'border-primary bg-primary/5 text-primary font-medium' 
                              : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          <input 
                            type="radio" 
                            name="theme" 
                            className="accent-primary" 
                            checked={!document.documentElement.classList.contains('dark')}
                            onChange={() => {
                              document.documentElement.classList.remove('dark');
                              localStorage.setItem('theme', 'light');
                              // Force re-render just to update the UI button states
                              setActiveTab('preferensi');
                            }} 
                          />
                          <span>Mode Terang (Light)</span>
                        </label>
                        <label 
                          className={`flex items-center gap-2 cursor-pointer border px-4 py-3 rounded-xl transition-colors ${
                            document.documentElement.classList.contains('dark') 
                              ? 'border-primary bg-primary/5 text-primary font-medium' 
                              : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500'
                          }`}
                        >
                          <input 
                            type="radio" 
                            name="theme" 
                            className="accent-primary" 
                            checked={document.documentElement.classList.contains('dark')}
                            onChange={() => {
                              document.documentElement.classList.add('dark');
                              localStorage.setItem('theme', 'dark');
                              // Force re-render just to update the UI button states
                              setActiveTab('preferensi');
                            }} 
                          />
                          <span>Mode Gelap (Dark)</span>
                        </label>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end mt-8 pt-6 border-t border-slate-100 dark:border-slate-800">
                    <Button className="rounded-xl h-12 px-6 shadow-lg shadow-primary/20">Terapkan Perubahan</Button>
                  </div>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default Pengaturan;
