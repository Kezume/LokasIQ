import React, { useState } from 'react';
import { motion } from 'motion/react';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import { LatLngExpression } from 'leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

// Fix Leaflet default marker icons broken by Vite bundler
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});
import {
  MapPin,
  TrendingUp,
  Users,
  DollarSign,
  Trophy,
  Plus,
  XCircle,
} from 'lucide-react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { useAuth } from '../context/AuthContext';
import { analysisService } from '../api/services';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { Link } from 'react-router';
import { toast } from 'sonner';
import { useTranslation } from '../hooks/useTranslation';

const CompareLocations = () => {
  const { user } = useAuth();
  const { t, language } = useTranslation();
  const [selectedIds, setSelectedIds] = useState<string[]>(['', '']);
  const [analyses, setAnalyses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Load actual history
  React.useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await analysisService.getHistory();
        if (res.data) {
          // Normalize field names (API returns snake_case, frontend expects camelCase in places)
          const parsed = res.data.map((a: any) => ({
            ...a,
            // Normalize location name
            location: a.location_name || a.location || a.business_type || a.businessType || 'Lokasi',
            // Normalize business type
            businessType: a.business_type || a.businessType || '-',
            // Normalize timestamps
            createdAt: a.created_at || a.createdAt,
            // Normalize numeric fields
            footTrafficIndex: a.foot_traffic_index ?? a.footTrafficIndex,
            competitorsCount: a.competitors_count ?? a.competitorsCount,
            estimatedRevenue: a.estimated_revenue ?? a.estimatedRevenue,
            riskLevel: a.risk_level || a.riskLevel,
            // Keep coordinates
            coordinates: [a.latitude ?? 0, a.longitude ?? 0],
          }));
          setAnalyses(parsed);
        }
      } catch (err) {
        console.error('Failed to fetch comparison data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const normalizedTier = user?.subscriptionTier?.toLowerCase() || 'free trial';
  const maxSlots = normalizedTier === 'enterprise' ? 10 : (normalizedTier === 'pro' ? 3 : 0);

  const selectedAnalyses = selectedIds
    .map(id => analyses.find(a => a.id === id))
    .filter(Boolean);

  const handleSelectSlot = (idx: number, id: string) => {
    const newIds = [...selectedIds];
    newIds[idx] = id;
    setSelectedIds(newIds);
  };

  const addSlot = () => {
    if (selectedIds.length < maxSlots) {
      setSelectedIds([...selectedIds, '']);
    } else {
      toast.error(t('quotaEmpty')); // Reusing quota empty as generic limit toast
    }
  };

  const removeSlot = (idx: number) => {
    if (selectedIds.length > 2) {
      const newIds = [...selectedIds];
      newIds.splice(idx, 1);
      setSelectedIds(newIds);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat(language === 'id' ? 'id-ID' : 'en-US', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getWinnerIdx = () => {
    if (selectedAnalyses.length < 2) return -1;
    let maxScore = -1;
    let winnerIdx = -1;
    selectedAnalyses.forEach((a, idx) => {
      if (a.score > maxScore) {
        maxScore = a.score;
        winnerIdx = idx;
      }
    });
    return winnerIdx;
  };

  const winnerIdx = getWinnerIdx();

  // Check if user has Pro subscription
  if (normalizedTier !== 'pro' && normalizedTier !== 'enterprise') {
    return (
      <div className="p-6 lg:p-8 max-w-7xl mx-auto">
        <Card className="p-12 text-center">
          <div className="w-20 h-20 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <Trophy className="w-10 h-10 text-secondary" />
          </div>
          <h2 className="text-3xl font-bold mb-4">{t('premiumFeature')}</h2>
          <p className="text-muted-foreground mb-8 max-w-md mx-auto">
            {t('premiumFeatureDesc')}
          </p>
          <div className="flex gap-4 justify-center">
            <Button asChild>
              <Link to="/app">{t('backToDashboard')}</Link>
            </Button>
            <Button className="bg-secondary hover:bg-secondary/90" asChild>
              <Link to="/app/billing">{t('seePricing')}</Link>
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  if (loading) return <div className="p-8 text-center text-primary">{t('loading')}</div>;

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-primary mb-2">{t('compareLocations')}</h1>
            <p className="text-muted-foreground">
              {t('compareSubtitle').replace('{max}', maxSlots.toString())}
            </p>
          </div>
          {selectedIds.length < maxSlots && (
            <Button onClick={addSlot} variant="outline" className="gap-2 rounded-xl">
              <Plus className="w-4 h-4" />
              {t('addSlot')}
            </Button>
          )}
        </div>
      </motion.div>

      {/* Location Selectors Grid */}
      <div className="flex gap-6 overflow-x-auto pb-4 custom-scrollbar lg:grid lg:overflow-visible mb-8" style={{ gridTemplateColumns: `repeat(${selectedIds.length}, 1fr)` }}>
        {selectedIds.map((id, idx) => {
          const analysis = analyses.find(a => a.id === id);
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * idx }}
              className="min-w-[300px]"
            >
              <Card className={`p-6 relative h-full flex flex-col ${winnerIdx === idx && selectedAnalyses.length > 1 ? 'border-secondary border-2 shadow-md' : ''}`}>
                {winnerIdx === idx && selectedAnalyses.length > 1 && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-secondary text-white text-[10px] font-bold uppercase py-1 px-3 rounded-full flex items-center gap-1">
                    <Trophy className="w-3 h-3" /> {t('mainRecommendation')}
                  </div>
                )}
                
                <div className="flex justify-between items-start mb-4">
                  <h3 className="font-bold">{t('location')} {idx + 1}</h3>
                  {selectedIds.length > 2 && (
                    <Button variant="ghost" size="icon" onClick={() => removeSlot(idx)} className="h-6 w-6 text-muted-foreground hover:text-destructive">
                      <XCircle className="w-4 h-4" />
                    </Button>
                  )}
                </div>

                <Select value={id} onValueChange={(val) => handleSelectSlot(idx, val)}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder={t('selectLocationPlaceholder')} />
                  </SelectTrigger>
                  <SelectContent>
                    {analyses.length === 0 ? (
                      <SelectItem value="__empty__" disabled>
                        {language === 'id' ? 'Belum ada analisis' : 'No analyses yet'}
                      </SelectItem>
                    ) : analyses.map((a) => (
                      <SelectItem key={a.id} value={a.id}>
                        {a.location} — Skor {a.score}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {analysis ? (
                  <div className="mt-4 flex-1 flex flex-col">
                    {/* Map — only render when valid coordinates exist */}
                    {analysis.latitude && analysis.longitude && !(analysis.latitude === 0 && analysis.longitude === 0) ? (
                      <div style={{ height: '180px' }} className="rounded-xl overflow-hidden mb-4 border border-slate-100 flex-shrink-0">
                        <MapContainer
                          key={`map-${analysis.id}`}
                          center={[analysis.latitude, analysis.longitude] as LatLngExpression}
                          zoom={14}
                          style={{ height: '100%', width: '100%' }}
                          scrollWheelZoom={false}
                          zoomControl={false}
                        >
                          <TileLayer
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                          />
                          <Marker position={[analysis.latitude, analysis.longitude] as LatLngExpression} />
                        </MapContainer>
                      </div>
                    ) : (
                      <div style={{ height: '180px' }} className="rounded-xl mb-4 border border-slate-100 bg-slate-50 flex flex-col items-center justify-center text-muted-foreground flex-shrink-0">
                        <MapPin className="w-8 h-8 text-slate-300 mb-2" />
                        <p className="text-xs">{language === 'id' ? 'Koordinat tidak tersedia' : 'No coordinates available'}</p>
                      </div>
                    )}
                    <div className="space-y-3 mt-auto">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">{t('score')}</span>
                        <span className={`font-bold text-lg ${analysis.score >= 75 ? 'text-green-600' : 'text-primary'}`}>{analysis.score}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">{t('businessType')}</span>
                        <Badge variant="outline" className="rounded-lg">{analysis.businessType}</Badge>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">{language === 'id' ? 'Risiko' : 'Risk'}</span>
                        <Badge className={`capitalize border-0 ${
                          analysis.riskLevel === 'rendah' ? 'bg-green-100 text-green-700' :
                          analysis.riskLevel === 'sedang' ? 'bg-amber-100 text-amber-700' :
                          'bg-red-100 text-red-700'
                        }`}>{analysis.riskLevel}</Badge>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 flex-1 flex flex-col items-center justify-center border-2 border-dashed rounded-xl py-12 text-muted-foreground">
                    <Plus className="w-8 h-8 opacity-20 mb-2" />
                    <p className="text-xs">{t('selectLocationPlaceholder')}</p>
                  </div>
                )}
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Comparison Metrics Table */}
      {selectedAnalyses.length >= 2 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="p-8 rounded-3xl overflow-x-auto shadow-sm">
            <h3 className="text-xl font-bold mb-8 text-center text-primary">{t('comparisonMatrix')}</h3>
            <table className="w-full text-center border-collapse">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="py-4 font-bold text-slate-400 text-left w-64 uppercase text-[10px] tracking-wider">{t('analysisMetric')}</th>
                  {selectedAnalyses.map((a, i) => (
                    <th key={i} className={`py-4 px-6 min-w-[150px] ${winnerIdx === i ? 'text-secondary font-black' : 'text-foreground'}`}>
                      {a.location}
                      {winnerIdx === i && <Trophy className="w-4 h-4 mx-auto mt-1" />}
                    </th>
                  ))}
                </tr>
              </thead>
                <tbody className="divide-y divide-slate-50">
                <tr>
                  <td className="py-6 text-left font-medium text-slate-600">{t('score')}</td>
                  {selectedAnalyses.map((a, i) => (
                    <td key={i} className={`py-6 px-6 text-2xl font-bold ${winnerIdx === i ? 'text-secondary' : 'text-slate-700'}`}>{a.score}</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-6 text-left font-medium text-slate-600">{t('footTraffic')}</td>
                  {selectedAnalyses.map((a, i) => (
                    <td key={i} className="py-6 px-6 font-bold text-slate-700">{a.footTrafficIndex}/10</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-6 text-left font-medium text-slate-600">{t('numCompetitors')}</td>
                  {selectedAnalyses.map((a, i) => (
                    <td key={i} className="py-6 px-6 font-bold text-slate-700">{a.competitorsCount}</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-6 text-left font-medium text-slate-600">{t('estRevenue')}</td>
                  {selectedAnalyses.map((a, i) => (
                    <td key={i} className="py-6 px-6 font-bold text-secondary">{formatCurrency(a.estimatedRevenue)}</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-6 text-left font-medium text-slate-600">{t('riskLevel')}</td>
                  {selectedAnalyses.map((a, i) => (
                    <td key={i} className="py-6 px-6">
                      <Badge className={`capitalize ${
                        a.riskLevel === 'rendah' ? 'bg-green-100 text-green-700' :
                        a.riskLevel === 'sedang' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      } border-0 shadow-none`}>
                        {a.riskLevel}
                      </Badge>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </Card>
        </motion.div>
      )}
    </div>
  );
};

export default CompareLocations;
