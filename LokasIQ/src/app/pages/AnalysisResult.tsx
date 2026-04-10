import React, { useState } from 'react';
import { useParams, Link } from 'react-router';
import { motion } from 'motion/react';
import {
  MapPin,
  TrendingUp,
  Users,
  DollarSign,
  AlertTriangle,
  FileDown,
  Share2,
  Bookmark,
  GitCompare,
  ChevronLeft,
  Info,
  CheckCircle,
  XCircle,
  Lightbulb,
  Target,
} from 'lucide-react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../components/ui/tooltip';
import { analysisService } from '../api/services';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';

const AnalysisResult = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [saved, setSaved] = useState(false);
  const [analysis, setAnalysis] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    const fetchAnalysis = async () => {
      try {
        if (!id) return;
        const res = await analysisService.getById(id);
        if (res.data) {
          // Parse JSON strings to objects/arrays for frontend compatibility
          const parsedAnalysis = { ...res.data };
          try {
            if (typeof parsedAnalysis.key_insights === 'string') parsedAnalysis.key_insights = JSON.parse(parsedAnalysis.key_insights);
            if (typeof parsedAnalysis.alternative_businesses === 'string') parsedAnalysis.alternative_businesses = JSON.parse(parsedAnalysis.alternative_businesses);
          } catch(e) {}
          setAnalysis(parsedAnalysis);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalysis();
  }, [id]);

  if (loading) return <div className="p-8 text-center">Loading analysis...</div>;

  if (!analysis) {
    return (
      <div className="p-6 lg:p-8 max-w-7xl mx-auto">
        <Card className="p-12 text-center">
          <XCircle className="w-16 h-16 text-destructive mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Analisis Tidak Ditemukan</h2>
          <p className="text-muted-foreground mb-6">
            Analisis yang Anda cari tidak ditemukan atau sudah dihapus
          </p>
          <Button asChild>
            <Link to="/app">Kembali ke Dashboard</Link>
          </Button>
        </Card>
      </div>
    );
  }

  const getScoreColor = (score: number) => {
    if (score >= 75) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 75) return 'bg-green-100';
    if (score >= 60) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  const getRecommendationText = (recommendation: string) => {
    const texts = {
      sangat_rekomendasi:
        'Lokasi ini sangat layak untuk usaha yang Anda pilih. Potensi sukses tinggi dengan risiko minimal.',
      rekomendasi:
        'Lokasi ini cukup layak untuk usaha Anda. Pertimbangkan strategi yang tepat untuk memaksimalkan potensi.',
      tidak_rekomendasi:
        'Lokasi ini kurang layak untuk usaha Anda saat ini. Kami merekomendasikan untuk mencari lokasi alternatif atau mempertimbangkan jenis usaha lain.',
    };
    return (
      texts[recommendation as keyof typeof texts] || texts.tidak_rekomendasi
    );
  };

  const handleExportPDF = () => {
    toast.success('Laporan sedang diunduh...');
  };

  const handleSave = () => {
    setSaved(!saved);
    toast.success(saved ? 'Dihapus dari tersimpan' : 'Disimpan ke riwayat');
  };

  const handleShare = () => {
    toast.success('Link laporan disalin ke clipboard');
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <Button variant="ghost" size="sm" className="mb-4" asChild>
          <Link to="/app">
            <ChevronLeft className="w-4 h-4 mr-1" />
            Kembali
          </Link>
        </Button>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <MapPin className="w-6 h-6 text-primary" />
              <h1 className="text-3xl font-bold text-primary">{analysis.location}</h1>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="outline">{analysis.businessType}</Badge>
              <Badge variant="outline">Radius {analysis.radius}m</Badge>
            </div>
          </div>
          <div className="flex gap-2">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline" size="icon" onClick={handleSave}>
                    <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Simpan laporan</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline" size="icon" onClick={handleShare}>
                    <Share2 className="w-4 h-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Bagikan laporan</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            {user?.subscriptionTier === 'pro' && (
              <Button variant="outline" asChild>
                <Link to="/app/perbandingan">
                  <GitCompare className="w-4 h-4 mr-2" />
                  Bandingkan
                </Link>
              </Button>
            )}

            <Button onClick={handleExportPDF}>
              <FileDown className="w-4 h-4 mr-2" />
              Export PDF
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Score Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
        className="mb-8"
      >
        <Card className={`p-8 ${getScoreBgColor(analysis.score)} border-2`}>
          <div className="flex flex-col lg:flex-row items-center lg:items-start gap-6">
            <div className="flex-shrink-0">
              <div className="w-32 h-32 rounded-full bg-white flex items-center justify-center shadow-lg">
                <div className="text-center">
                  <p className={`text-5xl font-bold ${getScoreColor(analysis.score)}`}>
                    {analysis.score}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">Skor Kelayakan</p>
                </div>
              </div>
            </div>
            <div className="flex-1 text-center lg:text-left">
              <h2 className="text-2xl font-bold mb-3">
                {analysis.score >= 75
                  ? '✅ Lokasi Sangat Layak'
                  : analysis.score >= 60
                  ? '⚠️ Lokasi Cukup Layak'
                  : '❌ Lokasi Kurang Layak'}
              </h2>
              <p className="text-lg leading-relaxed">
                {getRecommendationText(analysis.recommendation)}
              </p>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Metrics Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className="w-4 h-4 text-muted-foreground cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs">
                    <p>Jumlah kompetitor sejenis dalam radius yang dipilih</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            <p className="text-sm text-muted-foreground mb-1">Jumlah Kompetitor</p>
            <p className="text-3xl font-bold text-blue-600">{analysis.competitors_count}</p>
            <p className="text-xs text-muted-foreground mt-2">
              dalam radius {analysis.radius}m
            </p>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-purple-600" />
              </div>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className="w-4 h-4 text-muted-foreground cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs">
                    <p>Indeks kepadatan lalu lintas pejalan kaki (skala 1-10)</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            <p className="text-sm text-muted-foreground mb-1">Foot Traffic Index</p>
            <p className="text-3xl font-bold text-purple-600">{analysis.foot_traffic_index}</p>
            <div className="mt-2">
              <Progress value={analysis.foot_traffic_index * 10} className="h-2" />
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-green-600" />
              </div>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className="w-4 h-4 text-muted-foreground cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs">
                    <p>Estimasi revenue bulanan berdasarkan data historis area serupa</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            <p className="text-sm text-muted-foreground mb-1">Estimasi Revenue</p>
            <p className="text-2xl font-bold text-green-600">
              {formatCurrency(analysis.estimated_revenue)}
            </p>
            <p className="text-xs text-muted-foreground mt-2">per bulan</p>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div
                className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                  analysis.risk_level === 'rendah'
                    ? 'bg-green-100'
                    : analysis.risk_level === 'sedang'
                    ? 'bg-yellow-100'
                    : 'bg-red-100'
                }`}
              >
                <AlertTriangle
                  className={`w-6 h-6 ${
                    analysis.risk_level === 'rendah'
                      ? 'text-green-600'
                      : analysis.risk_level === 'sedang'
                      ? 'text-yellow-600'
                      : 'text-red-600'
                  }`}
                />
              </div>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className="w-4 h-4 text-muted-foreground cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs">
                    <p>Level risiko bisnis berdasarkan analisis komprehensif</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            <p className="text-sm text-muted-foreground mb-1">Tingkat Risiko</p>
            <p
              className={`text-3xl font-bold capitalize ${
                analysis.risk_level === 'rendah'
                  ? 'text-green-600'
                  : analysis.risk_level === 'sedang'
                  ? 'text-yellow-600'
                  : 'text-red-600'
              }`}
            >
              {analysis.risk_level}
            </p>
          </Card>
        </motion.div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        {/* Key Insights */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.7 }}
        >
          <Card className="p-6 h-full">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                <Lightbulb className="w-5 h-5 text-primary" />
              </div>
              <h3 className="font-bold">Key Insights</h3>
            </div>
            <ul className="space-y-3">
              {analysis.key_insights.map((insight, index) => (
                <li key={index} className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-secondary flex-shrink-0 mt-0.5" />
                  <span className="text-sm">{insight}</span>
                </li>
              ))}
            </ul>
          </Card>
        </motion.div>

        {/* Alternative Businesses */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.8 }}
        >
          <Card className="p-6 h-full">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-secondary/10 rounded-lg flex items-center justify-center">
                <Target className="w-5 h-5 text-secondary" />
              </div>
              <h3 className="font-bold">Rekomendasi Jenis Usaha</h3>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              Berdasarkan analisis, lokasi ini juga cocok untuk:
            </p>
            <div className="space-y-2">
              {analysis.alternative_businesses.map((business, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2 p-3 bg-muted rounded-lg"
                >
                  <div className="w-8 h-8 bg-secondary text-white rounded-full flex items-center justify-center text-sm font-bold">
                    {index + 1}
                  </div>
                  <span className="font-medium">{business}</span>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Strategy Recommendations */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9 }}
      >
        <Card className="p-6 bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-primary text-white rounded-lg flex items-center justify-center flex-shrink-0">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold mb-3">Saran Strategi Bisnis</h3>
              <p className="leading-relaxed">{analysis.strategy}</p>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Watermark for Basic users */}
      {user?.subscriptionTier === 'basic' && (
        <div className="mt-8 text-center">
          <p className="text-sm text-muted-foreground">
            Laporan ini dibuat menggunakan{' '}
            <span className="font-bold text-primary">LokasIQ</span>
          </p>
        </div>
      )}
    </div>
  );
};

export default AnalysisResult;
