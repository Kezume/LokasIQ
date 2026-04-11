import React from 'react';
import { Link } from 'react-router';
import { motion } from 'motion/react';
import {
  MapPin,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Plus,
  ChevronRight,
  Clock,
  Target,
  Zap,
  Award,
  AlertCircle,
  ArrowUpRight,
  Activity,
} from 'lucide-react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Progress } from '../components/ui/progress';
import { Badge } from '../components/ui/badge';
import { useAuth } from '../context/AuthContext';
import { analysisService } from '../api/services';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { format, startOfMonth, eachDayOfInterval, endOfMonth, isSameDay } from 'date-fns';
import { id, enUS } from 'date-fns/locale';
import { useTranslation } from '../hooks/useTranslation';

const Dashboard = () => {
  const { user } = useAuth();
  const { t, language } = useTranslation();
  const [analysisHistory, setAnalysisHistory] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  const dateLocale = language === 'id' ? id : enUS;

  React.useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await analysisService.getHistory();
        if (res.data) setAnalysisHistory(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  // --- Derived & Real Data ---
  const now = new Date();
  const startMonth = startOfMonth(now);

  // Build daily activity from real data (current month)
  const daysInMonth = eachDayOfInterval({ start: startMonth, end: now });
  const dailyData = daysInMonth.map((day) => {
    const count = analysisHistory.filter((a) =>
      isSameDay(new Date(a.created_at || a.createdAt), day)
    ).length;
    return {
      day: format(day, 'd', { locale: dateLocale }),
      count,
    };
  });
  // Show last 14 days for readability
  const chartData = dailyData.slice(-14);

  const thisMonthCount = analysisHistory.filter((a) => {
    const d = new Date(a.created_at || a.createdAt);
    return d >= startMonth;
  }).length;

  const suitableCount = analysisHistory.filter((a) => a.score >= 75).length;
  const warningCount = analysisHistory.filter((a) => a.score < 60).length;

  const avgScore =
    analysisHistory.length > 0
      ? Math.round(
          analysisHistory.reduce((sum, a) => sum + (a.score || 0), 0) /
            analysisHistory.length
        )
      : 0;

  const quotaUsed = user?.quotaUsed ?? 0;
  const quotaLimit = user?.quotaLimit ?? 3;
  const quotaRemaining = Math.max(quotaLimit - quotaUsed, 0);
  const quotaPercent = quotaLimit > 1000 ? 5 : Math.round((quotaUsed / quotaLimit) * 100);

  const recentAnalyses = analysisHistory.slice(0, 5);
  const isUnlimited = quotaLimit > 1000;

  const getScoreColor = (score: number) => {
    if (score >= 75) return 'text-green-600';
    if (score >= 60) return 'text-amber-600';
    return 'text-red-500';
  };

  const getScoreBg = (score: number) => {
    if (score >= 75) return 'bg-green-50 border-green-100';
    if (score >= 60) return 'bg-amber-50 border-amber-100';
    return 'bg-red-50 border-red-100';
  };

  const getScoreBadge = (recommendation: string) => {
    const badges = {
      sangat_rekomendasi: { label: t('veryRecommended'), className: 'bg-green-100 text-green-800 border-green-200' },
      rekomendasi: { label: t('recommended'), className: 'bg-amber-100 text-amber-800 border-amber-200' },
      tidak_rekomendasi: { label: t('notRecommended'), className: 'bg-red-100 text-red-800 border-red-200' },
    };
    return badges[recommendation as keyof typeof badges] || badges.tidak_rekomendasi;
  };

  const tierColor = () => {
    const tier = user?.subscriptionTier?.toLowerCase() || '';
    if (tier === 'enterprise') return 'from-purple-600 to-indigo-600';
    if (tier === 'pro') return 'from-primary to-green-600';
    if (tier === 'basic') return 'from-blue-500 to-cyan-500';
    return 'from-slate-500 to-slate-600';
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-3">
          <Activity className="w-8 h-8 text-primary animate-pulse" />
          <p className="text-muted-foreground text-sm">{t('loadingDashboard')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-[1400px] mx-auto space-y-8">

      {/* ── Header ── */}
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground">
              {t('welcome')}, {user?.name?.split(' ')[0]}! 👋
            </h1>
            <p className="text-muted-foreground mt-1 text-sm">
              {format(now, 'EEEE, d MMMM yyyy', { locale: dateLocale })}
            </p>
          </div>
          <Button asChild className="rounded-xl h-11 px-6 shadow-sm shrink-0">
            <Link to="/app/analisis-baru">
              <Plus className="w-4 h-4 mr-2" />
              {t('startAnalysis')}
            </Link>
          </Button>
        </div>
      </motion.div>

      {/* ── KPI Cards Row ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Analysis */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="p-5 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-primary" />
              </div>
              <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-0.5 rounded-full flex items-center gap-1">
                <ArrowUpRight className="w-3 h-3" />
                {thisMonthCount}
              </span>
            </div>
            <p className="text-2xl font-bold text-foreground mt-3">{quotaUsed}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{t('totalAnalysis')}</p>
          </Card>
        </motion.div>

        {/* Remaining Quota */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <Card className="p-5 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
                <Zap className="w-5 h-5 text-blue-500" />
              </div>
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                quotaPercent >= 90 ? 'text-red-600 bg-red-50' : quotaPercent >= 70 ? 'text-amber-600 bg-amber-50' : 'text-blue-600 bg-blue-50'
              }`}>
                {quotaPercent}%
              </span>
            </div>
            <p className="text-2xl font-bold text-foreground mt-3">
              {isUnlimited ? '∞' : quotaRemaining}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">{t('remainingQuota')}</p>
            <Progress value={quotaPercent} className="h-1.5 mt-2" />
          </Card>
        </motion.div>

        {/* Suitable Locations */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="p-5 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center">
                <Target className="w-5 h-5 text-green-600" />
              </div>
              {analysisHistory.length > 0 && (
                <span className="text-xs font-medium text-slate-500 bg-slate-50 px-2 py-0.5 rounded-full">
                  {analysisHistory.length > 0 ? Math.round((suitableCount / analysisHistory.length) * 100) : 0}%
                </span>
              )}
            </div>
            <p className="text-2xl font-bold text-green-600 mt-3">{suitableCount}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{t('suitableLocations')}</p>
          </Card>
        </motion.div>

        {/* Avg Score */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
          <Card className="p-5 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center">
                <Award className="w-5 h-5 text-amber-500" />
              </div>
              {warningCount > 0 && (
                <span className="text-xs font-medium text-red-600 bg-red-50 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {warningCount}
                </span>
              )}
            </div>
            <p className={`text-2xl font-bold mt-3 ${avgScore >= 75 ? 'text-green-600' : avgScore >= 60 ? 'text-amber-600' : avgScore > 0 ? 'text-red-500' : 'text-foreground'}`}>
              {avgScore > 0 ? avgScore : '—'}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {language === 'id' ? 'Skor Rata-rata' : 'Avg. Score'}
            </p>
          </Card>
        </motion.div>
      </div>

      {/* ── Middle Row: Chart + Tier card ── */}
      <div className="grid lg:grid-cols-3 gap-6">

        {/* Activity Chart (2/3 width) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="lg:col-span-2"
        >
          <Card className="p-6 rounded-2xl border border-slate-100 shadow-sm h-full">
            <div className="flex items-center justify-between mb-1">
              <h3 className="font-semibold text-foreground">
                {language === 'id' ? 'Aktivitas Analisis Bulan Ini' : 'Analysis Activity This Month'}
              </h3>
              <span className="text-xs text-muted-foreground bg-slate-50 px-3 py-1 rounded-full">
                {format(startMonth, 'MMMM yyyy', { locale: dateLocale })}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mb-6">
              {thisMonthCount} {language === 'id' ? 'analisis dilakukan bulan ini' : 'analyses performed this month'}
            </p>
            {chartData.length === 0 || chartData.every(d => d.count === 0) ? (
              <div className="h-48 flex flex-col items-center justify-center gap-3 text-muted-foreground">
                <BarChart3 className="w-10 h-10 text-slate-200" />
                <p className="text-sm">{language === 'id' ? 'Belum ada analisis bulan ini' : 'No analyses this month yet'}</p>
                <Button variant="outline" size="sm" asChild className="rounded-lg">
                  <Link to="/app/analisis-baru">{t('startAnalysis')}</Link>
                </Button>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
                  <defs>
                    <linearGradient id="colorAnalysis" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: 12, boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    formatter={(v: any) => [v, language === 'id' ? 'Analisis' : 'Analyses']}
                  />
                  <Area
                    type="monotone"
                    dataKey="count"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2.5}
                    fill="url(#colorAnalysis)"
                    dot={{ r: 3, fill: 'hsl(var(--primary))', strokeWidth: 0 }}
                    activeDot={{ r: 5, fill: 'hsl(var(--primary))', strokeWidth: 0 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </Card>
        </motion.div>

        {/* Tier / Quota card (1/3 width) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="lg:col-span-1"
        >
          <Card className={`p-6 rounded-2xl bg-gradient-to-br ${tierColor()} text-white border-0 shadow-lg h-full flex flex-col justify-between`}>
            <div>
              <div className="flex items-center justify-between mb-6">
                <span className="text-xs font-semibold bg-white/20 px-3 py-1 rounded-full uppercase tracking-wider">
                  {user?.subscriptionTier || 'Free Trial'}
                </span>
                <MapPin className="w-5 h-5 text-white/60" />
              </div>
              <p className="text-white/80 text-sm mb-2">
                {language === 'id' ? 'Kuota Digunakan' : 'Quota Used'}
              </p>
              <div className="flex items-baseline gap-2 mb-3">
                <span className="text-4xl font-bold">{quotaUsed}</span>
                <span className="text-white/70 text-lg font-medium">
                  / {isUnlimited ? '∞' : quotaLimit}
                </span>
              </div>
              <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden mb-1">
                <div
                  className="h-full bg-white rounded-full transition-all duration-500"
                  style={{ width: `${isUnlimited ? 5 : Math.min(quotaPercent, 100)}%` }}
                />
              </div>
              <p className="text-white/60 text-xs mt-2">
                {isUnlimited
                  ? (language === 'id' ? 'Analisis tak terbatas' : 'Unlimited analyses')
                  : `${quotaRemaining} ${language === 'id' ? 'tersisa bulan ini' : 'remaining this month'}`}
              </p>
            </div>
            <div className="mt-6 space-y-2">
              <Button
                variant="ghost"
                className="w-full bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-xl h-10 text-sm"
                asChild
              >
                <Link to="/app/analisis-baru">
                  <Plus className="w-4 h-4 mr-2" />
                  {t('startAnalysis')}
                </Link>
              </Button>
              {!isUnlimited && (
                <Button
                  variant="ghost"
                  className="w-full bg-white text-slate-800 hover:bg-white/90 rounded-xl h-10 text-sm font-semibold"
                  asChild
                >
                  <Link to="/app/billing">
                    <TrendingUp className="w-4 h-4 mr-2" />
                    {t('upgrade')}
                  </Link>
                </Button>
              )}
            </div>
          </Card>
        </motion.div>
      </div>

      {/* ── Score Distribution Bar + Recent Analyses ── */}
      <div className="grid lg:grid-cols-3 gap-6">

        {/* Score Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="lg:col-span-1"
        >
          <Card className="p-6 rounded-2xl border border-slate-100 shadow-sm h-full">
            <h3 className="font-semibold text-foreground mb-1">
              {language === 'id' ? 'Distribusi Skor' : 'Score Distribution'}
            </h3>
            <p className="text-xs text-muted-foreground mb-5">
              {language === 'id' ? 'Berdasarkan semua analisis' : 'Based on all analyses'}
            </p>
            {analysisHistory.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-32 text-muted-foreground gap-2">
                <Target className="w-8 h-8 text-slate-200" />
                <p className="text-xs">{language === 'id' ? 'Belum ada data' : 'No data yet'}</p>
              </div>
            ) : (
              <div className="space-y-4">
                {[
                  { label: language === 'id' ? 'Sangat Layak' : 'Highly Viable', count: suitableCount, color: 'bg-green-500', textColor: 'text-green-700', bgLight: 'bg-green-50' },
                  { label: language === 'id' ? 'Cukup Layak' : 'Viable', count: analysisHistory.filter(a => a.score >= 60 && a.score < 75).length, color: 'bg-amber-400', textColor: 'text-amber-700', bgLight: 'bg-amber-50' },
                  { label: language === 'id' ? 'Kurang Layak' : 'Not Viable', count: warningCount, color: 'bg-red-400', textColor: 'text-red-700', bgLight: 'bg-red-50' },
                ].map((item) => (
                  <div key={item.label}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-medium text-muted-foreground">{item.label}</span>
                      <span className={`text-xs font-bold ${item.textColor} ${item.bgLight} px-2 py-0.5 rounded-full`}>
                        {item.count}
                      </span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${item.color} rounded-full transition-all duration-700`}
                        style={{ width: `${analysisHistory.length > 0 ? Math.round((item.count / analysisHistory.length) * 100) : 0}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* New Analysis Quick Link */}
            <div className="mt-6 pt-5 border-t border-slate-100">
              <Button className="w-full rounded-xl h-10 text-sm" asChild>
                <Link to="/app/analisis-baru">
                  <Plus className="w-4 h-4 mr-2" />
                  {t('newAnalysisCta')}
                </Link>
              </Button>
            </div>
          </Card>
        </motion.div>

        {/* Recent Analyses */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
          className="lg:col-span-2"
        >
          <Card className="p-6 rounded-2xl border border-slate-100 shadow-sm h-full">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="font-semibold text-foreground">{t('recentHistory')}</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {analysisHistory.length} {language === 'id' ? 'total analisis' : 'total analyses'}
                </p>
              </div>
              <Button variant="ghost" size="sm" asChild className="text-xs rounded-lg">
                <Link to="/app/riwayat">
                  {t('viewAll')}
                  <ChevronRight className="ml-1 w-3.5 h-3.5" />
                </Link>
              </Button>
            </div>

            {recentAnalyses.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-4 py-10 text-center">
                <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center">
                  <MapPin className="w-8 h-8 text-slate-300" />
                </div>
                <div>
                  <p className="font-medium text-foreground text-sm">
                    {language === 'id' ? 'Belum ada analisis' : 'No analyses yet'}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {language === 'id' ? 'Mulai analisis lokasi pertama Anda' : 'Start your first location analysis'}
                  </p>
                </div>
                <Button size="sm" asChild className="rounded-xl">
                  <Link to="/app/analisis-baru">
                    <Plus className="w-4 h-4 mr-1.5" />
                    {t('startAnalysis')}
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {recentAnalyses.map((analysis, index) => (
                  <motion.div
                    key={analysis.id}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + index * 0.07 }}
                  >
                    <Link
                      to={`/app/hasil/${analysis.id}`}
                      className={`flex items-center gap-4 p-4 rounded-xl border hover:shadow-sm transition-all group ${getScoreBg(analysis.score)}`}
                    >
                      {/* Score Circle */}
                      <div className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center flex-shrink-0 border-2 ${
                        analysis.score >= 75 ? 'border-green-200 bg-green-50' : analysis.score >= 60 ? 'border-amber-200 bg-amber-50' : 'border-red-200 bg-red-50'
                      }`}>
                        <span className={`text-lg font-bold leading-none ${getScoreColor(analysis.score)}`}>
                          {analysis.score}
                        </span>
                        <span className="text-[9px] text-muted-foreground uppercase tracking-wide">skor</span>
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm text-foreground truncate group-hover:text-primary transition-colors">
                          {analysis.location_name || analysis.business_type || analysis.businessType}
                        </p>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          <Badge className={`text-[10px] px-2 py-0 h-5 border ${getScoreBadge(analysis.recommendation).className}`}>
                            {getScoreBadge(analysis.recommendation).label}
                          </Badge>
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {format(new Date(analysis.created_at || analysis.createdAt), 'dd MMM yyyy', { locale: dateLocale })}
                          </span>
                        </div>
                      </div>

                      {/* Arrow */}
                      <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all flex-shrink-0" />
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}
          </Card>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
