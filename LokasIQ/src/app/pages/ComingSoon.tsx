import React from 'react';
import { Card } from '../components/ui/card';
import { Settings, CreditCard } from 'lucide-react';

export const Pengaturan = () => {
  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto flex h-full items-center justify-center">
      <Card className="text-center p-12 max-w-sm rounded-3xl shadow-sm border-slate-200">
        <Settings className="w-16 h-16 mx-auto mb-4 text-primary opacity-50" />
        <h2 className="text-2xl font-bold mb-2">Segera Hadir</h2>
        <p className="text-muted-foreground">Halaman Pengaturan sedang dalam tahap pengembangan.</p>
      </Card>
    </div>
  );
};

export const Billing = () => {
  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto flex h-full items-center justify-center">
      <Card className="text-center p-12 max-w-sm rounded-3xl shadow-sm border-slate-200">
        <CreditCard className="w-16 h-16 mx-auto mb-4 text-primary opacity-50" />
        <h2 className="text-2xl font-bold mb-2">Segera Hadir</h2>
        <p className="text-muted-foreground">Halaman Billing dan Subscription sedang dalam tahap integrasi payment gateway.</p>
      </Card>
    </div>
  );
};
