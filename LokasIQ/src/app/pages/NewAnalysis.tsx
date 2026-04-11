import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { MapPin, Loader2 } from 'lucide-react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Label } from '../components/ui/label';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '../components/ui/select';
import { Slider } from '../components/ui/slider';
import { useAuth } from '../context/AuthContext';
import { analysisService } from '../api/services';
import { toast } from 'sonner';
import { useTranslation } from '../hooks/useTranslation';
import GoogleMapView from '../components/GoogleMapView';

const NewAnalysis = () => {
  const navigate = useNavigate();
  const { user, updateQuota } = useAuth();
  const { t, language } = useTranslation();
  const [loading, setLoading] = useState(false);

  // Default to Jakarta
  const [center, setCenter] = useState({ lat: -6.2088, lng: 106.8456 });
  const [selectedPosition, setSelectedPosition] = useState<{ lat: number; lng: number } | null>(null);
  const [locationName, setLocationName] = useState('');
  const [businessType, setBusinessType] = useState('');
  const [radius, setRadius] = useState([1500]);

  const businessTypes = [
    'Kuliner', 'Fashion', 'Jasa', 'Retail',
    'Kecantikan', 'Kesehatan', 'Pendidikan', 'Teknologi', 'Lainnya',
  ];

  const handleMapClick = (lat: number, lng: number) => {
    setSelectedPosition({ lat, lng });
    setCenter({ lat, lng });
    setLocationName(`${lat.toFixed(5)}, ${lng.toFixed(5)}`);
  };

  const handlePlaceSelect = (lat: number, lng: number, name: string) => {
    setSelectedPosition({ lat, lng });
    setCenter({ lat, lng });
    setLocationName(name);
  };

  const handleAnalyze = async () => {
    if (!selectedPosition) { toast.error(t('selectLocationFirst')); return; }
    if (!businessType)      { toast.error(t('selectBusinessFirst')); return; }
    if (!user)              { toast.error(t('loginFirst')); return; }
    if (user.quotaUsed >= user.quotaLimit) { toast.error(t('quotaEmpty')); return; }

    setLoading(true);
    try {
      const payload = {
        business_type: businessType,
        latitude: selectedPosition.lat,
        longitude: selectedPosition.lng,
        radius: radius[0],
      };
      const res = await analysisService.createAnalysis(payload);
      if (res?.data?.id) {
        updateQuota(user.quotaUsed + 1);
        toast.success(t('analysisSuccess'));
        navigate(`/app/hasil/${res.data.id}`);
      } else {
        throw new Error('Response data tidak lengkap dari server');
      }
    } catch (e: any) {
      console.error('Analysis Error:', e);
      toast.error(e.message || t('loading'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-bold text-primary mb-2">{t('newAnalysisTitle')}</h1>
        <p className="text-muted-foreground">{t('newAnalysisSubtitle')}</p>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Panel - Form */}
        <motion.div
          initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }} className="lg:col-span-1"
        >
          <Card className="p-6 sticky top-6">
            <h3 className="font-bold mb-6">{t('analysisDetail')}</h3>

            {/* Business Type */}
            <div className="mb-6">
              <Label htmlFor="business-type">{t('businessType')}</Label>
              <Select value={businessType} onValueChange={setBusinessType}>
                <SelectTrigger id="business-type" className="mt-2">
                  <SelectValue placeholder={t('chooseBusinessType')} />
                </SelectTrigger>
                <SelectContent>
                  {businessTypes.map((type) => (
                    <SelectItem key={type} value={type}>{type}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Radius Slider */}
            <div className="mb-6">
              <Label htmlFor="radius">{t('radiusAnalysis')}: {radius[0]}m</Label>
              <Slider
                id="radius" min={500} max={3000} step={100}
                value={radius} onValueChange={setRadius} className="mt-4"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-2">
                <span>500m</span><span>3000m</span>
              </div>
            </div>

            {/* Selected Location Info */}
            {selectedPosition && (
              <div className="mb-6 p-4 bg-secondary/10 rounded-lg border border-secondary/20">
                <div className="flex items-start gap-2">
                  <MapPin className="w-5 h-5 text-secondary flex-shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{t('selectedLocation')}</p>
                    <p className="text-xs text-muted-foreground mt-1 break-words">
                      {locationName || `${selectedPosition.lat.toFixed(4)}, ${selectedPosition.lng.toFixed(4)}`}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Analyze Button */}
            <Button
              className="w-full bg-secondary hover:bg-secondary/90"
              size="lg"
              onClick={handleAnalyze}
              disabled={!selectedPosition || !businessType || loading}
            >
              {loading ? (
                <><Loader2 className="mr-2 w-5 h-5 animate-spin" />{t('analyzing')}</>
              ) : (
                <>{t('startAnalysis')}</>
              )}
            </Button>

            {/* Tip */}
            <div className="mt-6 p-4 bg-muted rounded-lg">
              <p className="text-xs text-muted-foreground">
                💡 <strong>{t('tipsTitle')}</strong> {t('tipsDesc')}
              </p>
            </div>
          </Card>
        </motion.div>

        {/* Right Panel - Google Map */}
        <motion.div
          initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }} className="lg:col-span-2"
        >
          <Card className="p-0 overflow-hidden rounded-2xl">
            <GoogleMapView
              center={center}
              zoom={13}
              radiusMeters={selectedPosition ? radius[0] : undefined}
              height="600px"
              onMapClick={handleMapClick}
              showSearch
              onPlaceSelect={handlePlaceSelect}
              language={language}
            />
          </Card>
          <p className="text-xs text-muted-foreground mt-2 text-center">
            {language === 'id'
              ? '📌 Cari alamat di kotak pencarian atau klik peta untuk memilih lokasi'
              : '📌 Search in the box above or click the map to select a location'}
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default NewAnalysis;
