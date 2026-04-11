import React from 'react';
import { Card } from '../components/ui/card';
import { useAuth } from '../context/AuthContext';
import { analysisService } from '../api/services';
import { MapPin, Clock, ChevronRight } from 'lucide-react';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { format } from 'date-fns';
import { id, enUS } from 'date-fns/locale';
import { Link } from 'react-router';
import { motion } from 'motion/react';
import { useTranslation } from '../hooks/useTranslation';

const Riwayat = () => {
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

  const getScoreColor = (score: number) => {
    if (score >= 75) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBadge = (recommendation: string) => {
    const badges = {
      sangat_rekomendasi: { label: t('veryRecommended'), className: 'bg-green-100 text-green-800' },
      rekomendasi: { label: t('recommended'), className: 'bg-yellow-100 text-yellow-800' },
      tidak_rekomendasi: { label: t('notRecommended'), className: 'bg-red-100 text-red-800' },
    };
    return badges[recommendation as keyof typeof badges] || badges.tidak_rekomendasi;
  };

  // Normalize field names from API (supports both old camelCase and new snake_case)
  const normalizeAnalysis = (a: any) => ({
    ...a,
    location: a.location_name || a.location || a.business_type || a.businessType || 'Lokasi',
    businessType: a.business_type || a.businessType || '-',
    createdAt: a.created_at || a.createdAt,
  });

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-foreground mb-2">
          {t('historyTitle')}
        </h1>
        <p className="text-muted-foreground">
          {t('historySubtitle')}
        </p>
      </motion.div>

      {user?.subscriptionTier === 'free trial' ? (
        <Card className="p-12 text-center rounded-3xl shadow-sm border-slate-200">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <Clock className="w-10 h-10 text-primary" />
          </div>
          <h2 className="text-2xl font-bold mb-4">{t('featureLocked')}</h2>
          <p className="text-muted-foreground mb-8 max-w-md mx-auto">
            {t('lockedDesc')}
          </p>
          <Button asChild className="rounded-xl h-12 px-8">
            <Link to="/app/billing">{t('upgradeNow')}</Link>
          </Button>
        </Card>
      ) : (
        <Card className="p-8 rounded-3xl shadow-sm border-slate-200">
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">{t('loading')}</div>
          ) : analysisHistory.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">{t('emptyHistory')}</div>
          ) : (
            <div className="space-y-4">
              {analysisHistory.map((rawAnalysis, index) => {
              const analysis = normalizeAnalysis(rawAnalysis);
              return (
              <motion.div
                key={analysis.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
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
                          locale: dateLocale,
                        })}
                      </span>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className={`text-2xl font-bold ${getScoreColor(analysis.score)}`}>
                      {analysis.score}
                    </p>
                    <p className="text-xs text-muted-foreground">{t('score')}</p>
                  </div>
                </div>
                <Button variant="ghost" size="sm" asChild className="ml-4">
                  <Link to={`/app/hasil/${analysis.id}`}>
                    {t('view')}
                    <ChevronRight className="ml-1 w-4 h-4" />
                  </Link>
                </Button>
              </motion.div>
              );
            })}
            </div>
          )}
        </Card>
      )}
    </div>
  );
};

export default Riwayat;
