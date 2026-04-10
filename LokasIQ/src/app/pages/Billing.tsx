import React from 'react';
import { motion } from 'motion/react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { useAuth } from '../context/AuthContext';
import { paymentService } from '../api/services';
import { CreditCard, Download, CheckCircle, Zap, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';

const Billing = () => {
  const { user } = useAuth();

  const invoices = [
    { id: 'INV-2026-001', date: '01 Mar 2026', amount: 'Rp 499.000', status: 'Lunas' },
    { id: 'INV-2026-002', date: '01 Feb 2026', amount: 'Rp 499.000', status: 'Lunas' },
    { id: 'INV-2026-003', date: '01 Jan 2026', amount: 'Rp 499.000', status: 'Lunas' },
  ];

  const [loadingUpgrade, setLoadingUpgrade] = React.useState(false);

  const handleUpgrade = async () => {
    try {
      setLoadingUpgrade(true);
      const res = await paymentService.subscribe('Pro');
      if (res.snap_url) {
        window.location.href = res.snap_url;
      }
    } catch (e: any) {
      toast.error(e.message || 'Gagal membuat tagihan. Silakan periksa kembali.');
    } finally {
      setLoadingUpgrade(false);
    }
  };

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-foreground mb-2">Billing & Kuota</h1>
        <p className="text-muted-foreground">Kelola langganan, kuota analisis, dan riwayat penagihan Anda.</p>
      </motion.div>

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="p-8 rounded-3xl shadow-sm border-slate-200 h-full bg-gradient-to-br from-primary via-primary to-green-600 text-white border-0">
            <div className="flex justify-between items-start mb-6">
              <div>
                <p className="text-white/80 font-medium mb-1">Paket Aktif</p>
                <h2 className="text-3xl font-bold uppercase">{user?.subscriptionTier}</h2>
              </div>
              <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                <Zap className="w-6 h-6 text-white" />
              </div>
            </div>
            
            <div className="space-y-4 mb-8">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-white" />
                <span>Analisis AI Tanpa Batas Waktu</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-white" />
                <span>Ekspor Laporan PDF Lengkap</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-white" />
                <span>Prioritas Dukungan Teknis</span>
              </div>
            </div>

            <Button onClick={handleUpgrade} disabled={loadingUpgrade || user?.subscriptionTier === 'pro' || user?.subscriptionTier === 'enterprise'} className="w-full bg-white text-primary hover:bg-slate-50 font-medium rounded-xl h-12">
              {loadingUpgrade ? <Loader2 className="w-5 h-5 animate-spin mx-auto text-primary" /> : (user?.subscriptionTier === 'pro' ? 'Paket Aktif' : 'Tingkatkan Paket')}
            </Button>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="p-8 rounded-3xl shadow-sm border-slate-200 h-full flex flex-col justify-between">
            <div>
              <p className="text-muted-foreground font-medium mb-1">Penggunaan Kuota</p>
              <h2 className="text-3xl font-bold text-foreground mb-6">
                {user?.quotaUsed} <span className="text-lg text-muted-foreground font-normal">/ {user?.quotaLimit} Analisis</span>
              </h2>

              <Progress value={user ? (user.quotaUsed / user.quotaLimit) * 100 : 0} className="h-3 mb-4" />
              <p className="text-sm text-slate-500">
                Siklus tagihan Anda akan direset pada <strong>01 Mei 2026</strong>.
              </p>
            </div>

            <div className="mt-8 p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-4">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                <CreditCard className="w-6 h-6 text-primary" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-foreground">Mastercard berakhiran 4242</p>
                <p className="text-sm text-muted-foreground">Kadaluarsa 12/28</p>
              </div>
              <Button variant="outline" size="sm" className="rounded-lg">
                Ubah
              </Button>
            </div>
          </Card>
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <Card className="p-8 rounded-3xl shadow-sm border-slate-200">
          <h3 className="text-lg font-bold mb-6">Riwayat Penagihan</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-sm text-muted-foreground">
                  <th className="pb-4 font-medium">Nomor Tagihan</th>
                  <th className="pb-4 font-medium">Tanggal</th>
                  <th className="pb-4 font-medium">Jumlah</th>
                  <th className="pb-4 font-medium">Status</th>
                  <th className="pb-4 font-medium text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv, idx) => (
                  <tr key={idx} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                    <td className="py-4 font-medium text-foreground">{inv.id}</td>
                    <td className="py-4 text-slate-600">{inv.date}</td>
                    <td className="py-4 font-medium text-foreground">{inv.amount}</td>
                    <td className="py-4">
                      <Badge className="bg-green-100 text-green-800 border-0">{inv.status}</Badge>
                    </td>
                    <td className="py-4 text-right">
                      <Button variant="ghost" size="icon" className="rounded-lg hover:text-primary">
                        <Download className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </motion.div>
    </div>
  );
};

export default Billing;
