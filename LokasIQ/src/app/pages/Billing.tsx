import React from 'react';
import { motion } from 'motion/react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { useAuth } from '../context/AuthContext';
import { paymentService, authService } from '../api/services';

import { CreditCard, Download, CheckCircle, XCircle, Zap, Loader2, RefreshCw, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';
import { useSearchParams, useLocation } from 'react-router';
import { useTranslation } from '../hooks/useTranslation';

const Billing = () => {
  const { user, refreshAuth } = useAuth();
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const [loadingRefresh, setLoadingRefresh] = React.useState(false);

  // Show toast when redirected from a locked route
  React.useEffect(() => {
    const state = location.state as { locked?: boolean; requiredTier?: string } | null;
    if (state?.locked && state?.requiredTier) {
      const tierLabel = state.requiredTier === 'basic' ? 'Basic' : state.requiredTier === 'pro' ? 'Pro' : 'Enterprise';
      toast.error(`Fitur ini membutuhkan paket ${tierLabel}`, {
        description: `Upgrade ke paket ${tierLabel} untuk mengakses fitur ini.`,
        icon: <Lock className="w-4 h-4" />,
        duration: 5000,
      });
      // Clean up state so it doesn't re-trigger on re-render
      window.history.replaceState({}, '', location.pathname + location.search);
    }
  }, []);

  // Check for status=success in URL (Midtrans Return)
  React.useEffect(() => {
    const status = searchParams.get('status');
    if (status === 'success') {
      toast.success(t('paymentSuccess'));
      refreshAuth();
      // Remove the param to avoid re-triggering
      setSearchParams({});
    }
  }, [searchParams, refreshAuth, setSearchParams, t]);

  const invoices = [
    { id: 'INV-2026-001', date: '01 Mar 2026', amount: 'Rp 499.000', status: 'Lunas' },
    { id: 'INV-2026-002', date: '01 Feb 2026', amount: 'Rp 499.000', status: 'Lunas' },
    { id: 'INV-2026-003', date: '01 Jan 2026', amount: 'Rp 499.000', status: 'Lunas' },
  ];

  const [loadingUpgrade, setLoadingUpgrade] = React.useState(false);

  const pricingPlans = [
    {
      name: 'Free Trial',
      price: 'Rp 0',
      period: t('monthly'),
      quota: '3 ' + t('history'),
      features: ['Skor kelayakan', '1 rekomendasi jenis usaha', 'Support via Email'],
      unavailable: ['Export PDF', 'Riwayat analisis', 'Perbandingan lokasi', 'Alert kompetitor'],
      buttonText: t('activePlan'),
      variant: 'outline'
    },
    {
      name: 'Basic',
      price: 'Rp 99.000',
      period: t('monthly'),
      quota: '50 ' + t('history'),
      features: ['Skor kelayakan', '3 rekomendasi jenis usaha', 'Export PDF', 'Riwayat 3 bulan', 'Support Email 2x24h'],
      unavailable: ['Perbandingan lokasi', 'Alert kompetitor', 'API Access'],
      buttonText: t('choosePlan'),
      variant: 'default'
    },
    {
      name: 'Pro',
      price: 'Rp 299.000',
      period: t('monthly'),
      quota: '300 ' + t('history'),
      features: ['Skor kelayakan', '5 rekomendasi jenis usaha', 'Export PDF', 'Riwayat 1 tahun', 'Bandingkan 3 Lokasi', 'Alert kompetitor', 'WhatsApp Support 6 Jam'],
      unavailable: ['API Access', 'White-label'],
      buttonText: t('choosePlan'),
      variant: 'primary',
      popular: true
    },
    {
      name: 'Enterprise',
      price: 'Rp 1.499.000',
      period: t('monthly'),
      quota: t('unlimited'),
      features: ['Unlimited analisis', 'Unlimited rekomendasi', 'Export PDF', 'Riwayat Selamanya', 'Bandingkan 10 Lokasi', 'Alert kompetitor', 'API Access & White-label', 'Konsultasi 1 jam/bln', 'Dedicated Support 24/7'],
      unavailable: [],
      buttonText: t('contactSales'),
      variant: 'secondary'
    }
  ];

  const handleUpgradeTier = async (tier: string) => {
    if (tier === 'Free Trial') return;
    if (tier === 'Enterprise') {
      window.location.href = 'mailto:sales@lokasiq.id?subject=Pertanyaan%20Paket%20Enterprise&body=Halo%2C%20saya%20tertarik%20dengan%20paket%20Enterprise%20LokasIQ.';
      return;
    }
    try {
      setLoadingUpgrade(true);
      const res = await paymentService.subscribe(tier);
      if (res.snap_url) {
        window.location.href = res.snap_url;
      }
    } catch (e: any) {
      toast.error(e.message || t('paymentFailed'));
    } finally {
      setLoadingUpgrade(false);
    }
  };

  const handleRefresh = async () => {
    setLoadingRefresh(true);
    try {
      // Try to activate latest pending invoice (for dev: Midtrans can't POST to localhost)
      // This is safe: if no invoice exists, it just does nothing and refreshes
      try {
        await authService.manualUpgrade();
      } catch {
        // No pending invoice = normal for users who haven't just paid. Silently ignore.
      }
      await refreshAuth();
      toast.success('Data berhasil diperbarui!');
    } catch (e) {
      console.error(e);
      toast.error(t('paymentFailed'));
    } finally {
      setLoadingRefresh(false);
    }
  };

  return (
    <div className="p-6 lg:p-8 max-w-[1400px] mx-auto">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-foreground mb-2">{t('billingTitle')}</h1>
        <p className="text-muted-foreground">{t('billingSubtitle')}</p>
      </motion.div>

      <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-6 mb-12">
        {pricingPlans.map((plan, idx) => {
          const isCurrent = (user?.subscriptionTier || '').toLowerCase() === plan.name.toLowerCase();

          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * idx }}
            >
              <Card className={`p-6 rounded-3xl shadow-sm h-full flex flex-col border-2 ${plan.popular ? 'border-primary shadow-lg relative' : 'border-slate-100'}`}>
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-white text-[10px] font-bold uppercase py-1 px-3 rounded-full">
                    Paling Populer
                  </div>
                )}
                <div className="mb-6">
                  <h3 className="text-lg font-bold mb-1">{plan.name}</h3>
                  <div className="flex items-baseline gap-1 mb-2">
                    <span className="text-2xl font-bold text-foreground">{plan.price}</span>
                    <span className="text-sm text-muted-foreground">/{plan.period}</span>
                  </div>
                  <Badge variant="secondary" className="bg-slate-100 text-slate-700 hover:bg-slate-100">{plan.quota}</Badge>
                </div>

                <div className="flex-1 space-y-3 mb-8">
                  {plan.features.map((feature, fIdx) => (
                    <div key={fIdx} className="flex items-start gap-2 text-sm">
                      <CheckCircle className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <span>{feature}</span>
                    </div>
                  ))}
                  {plan.unavailable.map((feature, fIdx) => (
                    <div key={fIdx} className="flex items-start gap-2 text-sm text-muted-foreground/60">
                      <XCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                      <span className="line-through">{feature}</span>
                    </div>
                  ))}
                </div>

                <Button
                  onClick={() => handleUpgradeTier(plan.name)}
                  disabled={loadingUpgrade || isCurrent}
                  variant={plan.variant as any}
                  className={`w-full rounded-xl h-11 ${plan.popular ? 'bg-primary' : ''}`}
                >
                  {isCurrent ? t('activePlan') : plan.buttonText}
                </Button>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <Card className="p-8 rounded-3xl shadow-sm border-slate-200 bg-slate-50 h-full flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <p className="text-muted-foreground font-medium">{t('remainingQuota')}</p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleRefresh}
                  disabled={loadingRefresh}
                  className="text-xs gap-2 ml-auto"
                >
                  <RefreshCw className={`w-3 h-3 ${loadingRefresh ? 'animate-spin' : ''}`} />
                  Refresh Limit
                </Button>
              </div>
              <h2 className="text-3xl font-bold text-foreground mb-6">
                {user?.quotaUsed} <span className="text-lg text-muted-foreground font-normal">/ {user?.quotaLimit > 1000 ? t('unlimited') : user?.quotaLimit} {t('history')}</span>
              </h2>

              <Progress value={user ? (user.quotaUsed / (user.quotaLimit > 1000 ? user.quotaUsed + 10 : user.quotaLimit)) * 100 : 0} className="h-3 mb-4" />
              <p className="text-sm text-slate-500">
                Siklus tagihan Anda akan direset pada <strong>01 Mei 2026</strong>.
              </p>
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
          <Card className="p-8 rounded-3xl shadow-sm border-slate-200 h-full flex flex-col justify-between">
            <div>
              <p className="text-muted-foreground font-medium mb-1">Metode Pembayaran</p>
              <div className="mt-6 p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                  <CreditCard className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-foreground">Mastercard **** 4242</p>
                  <p className="text-sm text-muted-foreground">Exp 12/28</p>
                </div>
                <Button variant="outline" size="sm" className="rounded-lg">
                  {t('edit')}
                </Button>
              </div>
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
