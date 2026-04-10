import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { MapContainer, TileLayer, Marker, Circle, useMapEvents } from 'react-leaflet';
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

  const handleSearch = () => {
    // Mock geocoding - in real app, use Google Places API
    if (searchQuery) {
      toast.success('Lokasi ditemukan!');
      // For demo, just use Jakarta with slight variation
      const randomLat = -6.2088 + (Math.random() - 0.5) * 0.1;
      const randomLng = 106.8456 + (Math.random() - 0.5) * 0.1;
      setSelectedPosition([randomLat, randomLng]);
      setCenter([randomLat, randomLng]);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedPosition) {
      toast.error('Pilih lokasi terlebih dahulu');
      return;
    }

    if (!businessType) {
      toast.error('Pilih jenis usaha terlebih dahulu');
      return;
    }

    if (!user) {
      toast.error('Silakan login terlebih dahulu');
      return;
    }

    if (user.quotaUsed >= user.quotaLimit) {
      toast.error('Kuota analisis Anda sudah habis. Upgrade paket Anda.');
      return;
    }

    setLoading(true);

    setLoading(true);

    try {
      const payload = {
        business_type: businessType,
        latitude: selectedPosition[0],
        longitude: selectedPosition[1],
        radius: radius[0]
      };

      const res = await analysisService.createAnalysis(payload);
      updateQuota(user.quotaUsed + 1);
      toast.success('Analisis berhasil!');
      navigate(`/app/hasil/${res.id}`);
    } catch (e: any) {
      toast.error(e.message || 'Gagal melakukan analisis');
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
        <h1 className="text-3xl font-bold text-primary mb-2">Analisis Lokasi Baru</h1>
        <p className="text-muted-foreground">
          Masukkan alamat atau pilih titik di peta untuk memulai analisis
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
            <h3 className="font-bold mb-6">Detail Analisis</h3>

            {/* Search Input */}
            <div className="mb-6">
              <Label htmlFor="search">Cari Alamat</Label>
              <div className="flex gap-2 mt-2">
                <Input
                  id="search"
                  placeholder="Contoh: Jl. Sudirman, Jakarta"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                />
                <Button onClick={handleSearch} size="icon">
                  <Search className="w-4 h-4" />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Atau klik langsung pada peta di sebelah kanan
              </p>
            </div>

            {/* Business Type */}
            <div className="mb-6">
              <Label htmlFor="business-type">Jenis Usaha</Label>
              <Select value={businessType} onValueChange={setBusinessType}>
                <SelectTrigger id="business-type" className="mt-2">
                  <SelectValue placeholder="Pilih jenis usaha" />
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
              <Label htmlFor="radius">Radius Analisis: {radius[0]}m</Label>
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
                    <p className="text-sm font-medium">Lokasi Terpilih</p>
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
                  Menganalisis...
                </>
              ) : (
                <>Mulai Analisis</>
              )}
            </Button>

            {/* Info */}
            <div className="mt-6 p-4 bg-muted rounded-lg">
              <p className="text-xs text-muted-foreground">
                💡 <strong>Tips:</strong> Pilih lokasi yang spesifik untuk hasil analisis yang lebih
                akurat. Sistem kami akan menganalisis 50+ faktor termasuk kompetitor, demografi,
                traffic, dan proyeksi revenue.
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
