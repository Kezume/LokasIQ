import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents, Circle } from 'react-leaflet';
import { LatLngExpression } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Search, MapPin, Loader2 } from 'lucide-react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { Slider } from '../components/ui/slider';
import { useAuth } from '../context/AuthContext';
import { analysisService } from '../api/services';
import { toast } from 'sonner';
import { useTranslation } from '../hooks/useTranslation';

// Fix Leaflet default marker icon issue
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

const MapCenterHandler: React.FC<{ center: [number, number] }> = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 15);
  }, [center, map]);
  return null;
};

interface MapClickHandlerProps {
  onMapClick: (lat: number, lng: number) => void;
}

const MapClickHandler: React.FC<MapClickHandlerProps> = ({ onMapClick }) => {
  useMapEvents({
    click: (e) => {
      onMapClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
};

const NewAnalysis = () => {
  const navigate = useNavigate();
  const { user, updateQuota } = useAuth();
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);

  // Default to Jakarta
  const [center, setCenter] = useState<LatLngExpression>([-6.2088, 106.8456]);
  const [selectedPosition, setSelectedPosition] = useState<[number, number] | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [businessType, setBusinessType] = useState('');
  const [radius, setRadius] = useState([1500]);

  const businessTypes = [
    'Kuliner',
    'Fashion',
    'Jasa',
    'Retail',
    'Kecantikan',
    'Kesehatan',
    'Pendidikan',
    'Teknologi',
    'Lainnya',
  ];

  const handleMapClick = (lat: number, lng: number) => {
    setSelectedPosition([lat, lng]);
    setCenter([lat, lng]);
  };

  const handleSearch = async () => {
    if (!searchQuery) return;
    
    setLoading(true);
    try {
      // Use Nominatim for free, real-time geocoding (no key required for MVP)
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1&countrycodes=id&addressdetails=1`);
      const data = await res.json();
      
      if (data && data.length > 0) {
        const { lat, lon, display_name } = data[0];
        const newLat = parseFloat(lat);
        const newLon = parseFloat(lon);
        
        setSelectedPosition([newLat, newLon]);
        setCenter([newLat, newLon]);
        setSearchQuery(display_name);
        toast.success(t('loading')); // Fallback common key
      } else {
        toast.error(t('notFound'));
      }
    } catch (err) {
      console.error(err);
      toast.error(t('loading'));
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedPosition) {
      toast.error(t('selectLocationFirst'));
      return;
    }

    if (!businessType) {
      toast.error(t('selectBusinessFirst'));
      return;
    }

    if (!user) {
      toast.error(t('loginFirst'));
      return;
    }

    if (user.quotaUsed >= user.quotaLimit) {
      toast.error(t('quotaEmpty'));
      return;
    }

    setLoading(true);

    try {
      const payload = {
        business_type: businessType,
        latitude: selectedPosition[0],
        longitude: selectedPosition[1],
        radius: radius[0]
      };

      const res = await analysisService.createAnalysis(payload);
      
      if (res && res.data && res.data.id) {
        updateQuota(user.quotaUsed + 1);
        toast.success(t('analysisSuccess'));
        navigate(`/app/hasil/${res.data.id}`);
      } else {
        throw new Error('Response data tidak lengkap dari server');
      }
    } catch (e: any) {
      console.error("Analysis Error:", e);
      toast.error(e.message || t('loading'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-primary mb-2">{t('newAnalysisTitle')}</h1>
        <p className="text-muted-foreground">
          {t('newAnalysisSubtitle')}
        </p>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Panel - Form */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-1"
        >
          <Card className="p-6 sticky top-6">
            <h3 className="font-bold mb-6">{t('analysisDetail')}</h3>

            {/* Search Input */}
            <div className="mb-6">
              <Label htmlFor="search">{t('searchAddress')}</Label>
              <div className="flex gap-2 mt-2">
                <Input
                  id="search"
                  placeholder={t('searchPlaceholder')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                />
                <Button onClick={handleSearch} size="icon">
                  <Search className="w-4 h-4" />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                {t('mapClickHint')}
              </p>
            </div>

            {/* Business Type */}
            <div className="mb-6">
              <Label htmlFor="business-type">{t('businessType')}</Label>
              <Select value={businessType} onValueChange={setBusinessType}>
                <SelectTrigger id="business-type" className="mt-2">
                  <SelectValue placeholder={t('chooseBusinessType')} />
                </SelectTrigger>
                <SelectContent>
                  {businessTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Radius Slider */}
            <div className="mb-6">
              <Label htmlFor="radius">{t('radiusAnalysis')}: {radius[0]}m</Label>
              <Slider
                id="radius"
                min={500}
                max={3000}
                step={100}
                value={radius}
                onValueChange={setRadius}
                className="mt-4"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-2">
                <span>500m</span>
                <span>3000m</span>
              </div>
            </div>

            {/* Selected Location Info */}
            {selectedPosition && (
              <div className="mb-6 p-4 bg-secondary/10 rounded-lg border border-secondary/20">
                <div className="flex items-start gap-2">
                  <MapPin className="w-5 h-5 text-secondary flex-shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{t('selectedLocation')}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {searchQuery || `${selectedPosition[0].toFixed(4)}, ${selectedPosition[1].toFixed(4)}`}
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
                <>
                  <Loader2 className="mr-2 w-5 h-5 animate-spin" />
                  {t('analyzing')}
                </>
              ) : (
                <>{t('startAnalysis')}</>
              )}
            </Button>

            {/* Info */}
            <div className="mt-6 p-4 bg-muted rounded-lg">
              <p className="text-xs text-muted-foreground">
                💡 <strong>{t('tipsTitle')}</strong> {t('tipsDesc')}
              </p>
            </div>
          </Card>
        </motion.div>

        {/* Right Panel - Map */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-2"
        >
          <Card className="p-0 overflow-hidden h-[600px]">
            <MapContainer
              center={center}
              zoom={13}
              style={{ height: '100%', width: '100%' }}
              className="rounded-lg"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <MapCenterHandler center={center} />
              <MapClickHandler onMapClick={handleMapClick} />
              {selectedPosition && (
                <>
                  <Marker position={selectedPosition} />
                  <Circle
                    center={selectedPosition}
                    radius={radius[0]}
                    pathOptions={{
                      color: '#2E8B57',
                      fillColor: '#2E8B57',
                      fillOpacity: 0.1,
                    }}
                  />
                </>
              )}
            </MapContainer>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};

export default NewAnalysis;
