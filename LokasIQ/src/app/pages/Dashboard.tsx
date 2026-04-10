import React from 'react';
import { Link } from 'react-router';
import { motion } from 'motion/react';
import {
  MapPin,
  TrendingUp,
  Calendar,
  BarChart3,
  Plus,
  ChevronRight,
  Clock,
} from 'lucide-react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Progress } from '../components/ui/progress';
import { Badge } from '../components/ui/badge';
import { useAuth } from '../context/AuthContext';
import { analysisService } from '../api/services';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

const Dashboard = () => {
  const { user } = useAuth();
  const [analysisHistory, setAnalysisHistory] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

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

  // Mock data for weekly activity chart
  const weeklyActivity = [
    { day: 'Sen', count: 5 },
    { day: 'Sel', count: 8 },
    { day: 'Rab', count: 3 },
    { day: 'Kam', count: 12 },
    { day: 'Jum', count: 7 },
    { day: 'Sab', count: 2 },
    { day: 'Min', count: 0 },
  ];

  const getScoreColor = (score: number) => {
    if (score >= 75) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBadge = (recommendation: string) => {
    const badges = {
      sangat_rekomendasi: { label: 'Sangat Layak', className: 'bg-green-100 text-green-800' },
      rekomendasi: { label: 'Layak', className: 'bg-yellow-100 text-yellow-800' },
      tidak_rekomendasi: { label: 'Tidak Layak', className: 'bg-red-100 text-red-800' },
    };
    return badges[recommendation as keyof typeof badges] || badges.tidak_rekomendasi;
  };

  const recentAnalyses = analysisHistory.slice(0, 5);
  
  if (loading) return <div className="p-8 text-center">Loading dashboard...</div>;

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-primary mb-2">
          Selamat Datang, {user?.name}! 👋
        </h1>
        <p className="text-muted-foreground">
          Kelola analisis lokasi usaha Anda dengan mudah
        </p>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="p-6 bg-secondary text-secondary-foreground border-0 rounded-3xl shadow-lg shadow-secondary/10">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">
                <MapPin className="w-6 h-6 text-white" />
              </div>
              <TrendingUp className="w-5 h-5 text-white/50" />
            </div>
            <p className="text-white/70 text-sm mb-1 font-medium">Total Analisis</p>
            <p className="text-3xl font-bold">{user?.quotaUsed || 0}</p>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="p-6 rounded-3xl shadow-sm border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-primary" />
              </div>
            </div>
            <p className="text-muted-foreground text-sm mb-1">Sisa Kuota</p>
            <p className="text-3xl font-bold text-primary">
              {user ? user.quotaLimit - user.quotaUsed : 0}
            </p>
            <div className="mt-3">
              <Progress
                value={user ? (user.quotaUsed / user.quotaLimit) * 100 : 0}
                className="h-2"
              />
              <p className="text-xs text-muted-foreground mt-2">
                {user?.quotaUsed} dari {user?.quotaLimit} analisis bulan ini
              </p>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="p-6 rounded-3xl shadow-sm border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-green-100 rounded-2xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
            </div>
            <p className="text-muted-foreground text-sm mb-1">Lokasi Layak</p>
            <p className="text-3xl font-bold text-green-600">
              {analysisHistory.filter((a) => a.score >= 75).length}
            </p>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="p-6 rounded-3xl shadow-sm border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center">
                <Calendar className="w-6 h-6 text-blue-600" />
              </div>
            </div>
            <p className="text-muted-foreground text-sm mb-1">Bulan Ini</p>
            <p className="text-3xl font-bold text-blue-600">
              {weeklyActivity.reduce((sum, day) => sum + day.count, 0)}
            </p>
          </Card>
        </motion.div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        {/* New Analysis CTA */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="lg:col-span-1"
        >
            <Card className="p-8 bg-gradient-to-br from-primary via-primary to-green-600 text-white border-0 h-full flex flex-col justify-between rounded-3xl shadow-lg shadow-primary/20">
            <div>
              <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center mb-6">
                <Plus className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-3">Analisis Lokasi Baru</h3>
              <p className="text-white/90 text-sm mb-6 leading-relaxed">
                Temukan lokasi usaha terbaik dengan analisis AI yang komprehensif
              </p>
            </div>
            <Button
              className="bg-white text-primary hover:bg-slate-50 w-full rounded-xl h-12 font-medium"
              size="lg"
              asChild
            >
              <Link to="/app/analisis-baru">
                Mulai Analisis
                <ChevronRight className="ml-2 w-5 h-5" />
              </Link>
            </Button>
          </Card>
        </motion.div>

        {/* Weekly Activity Chart */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
          className="lg:col-span-2"
        >
          <Card className="p-8 h-full rounded-3xl shadow-sm border-slate-200">
            <h3 className="font-bold mb-6 text-lg">Aktivitas Minggu Ini</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={weeklyActivity}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #e0e0e0',
                  }}
                />
                <Bar dataKey="count" fill="#22c55e" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </motion.div>
      </div>

      {/* Recent Analyses */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
      >
        <Card className="p-8 rounded-3xl shadow-sm border-slate-200">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-bold text-lg">Riwayat Analisis Terbaru</h3>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/app/riwayat">
                Lihat Semua
                <ChevronRight className="ml-1 w-4 h-4" />
              </Link>
            </Button>
          </div>

          <div className="space-y-4">
            {recentAnalyses.map((analysis, index) => (
              <motion.div
                key={analysis.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.8 + index * 0.1 }}
                className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl hover:bg-slate-100 transition-colors border border-slate-100"
              >
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm border border-slate-100">
                    <MapPin className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{analysis.location}</p>
                    <div className="flex items-center gap-3 mt-1">
                      <Badge variant="outline" className="text-xs">
                        {analysis.businessType}
                      </Badge>
                      <Badge
                        className={`text-xs ${
                          getScoreBadge(analysis.recommendation).className
                        }`}
                      >
                        {getScoreBadge(analysis.recommendation).label}
                      </Badge>
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {format(new Date(analysis.createdAt), 'dd MMM yyyy', {
                          locale: id,
                        })}
                      </span>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className={`text-2xl font-bold ${getScoreColor(analysis.score)}`}>
                      {analysis.score}
                    </p>
                    <p className="text-xs text-muted-foreground">Skor</p>
                  </div>
                </div>
                <Button variant="ghost" size="sm" asChild className="ml-4">
                  <Link to={`/app/hasil/${analysis.id}`}>
                    Lihat
                    <ChevronRight className="ml-1 w-4 h-4" />
                  </Link>
                </Button>
              </motion.div>
            ))}
          </div>
        </Card>
      </motion.div>
    </div>
  );
};

export default Dashboard;
