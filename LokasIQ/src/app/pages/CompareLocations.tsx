import React, { useState } from 'react';
import { motion } from 'motion/react';
import { MapContainer, TileLayer, Marker, Circle } from 'react-leaflet';
import { LatLngExpression } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  MapPin,
  TrendingUp,
  Users,
  DollarSign,
  AlertTriangle,
  Trophy,
  ArrowRight,
  Plus,
} from 'lucide-react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { useAuth } from '../context/AuthContext';
import { mockAnalysisHistory } from '../data/mockData';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { Link } from 'react-router';

const CompareLocations = () => {
  const { user } = useAuth();
  const [location1Id, setLocation1Id] = useState('');
  const [location2Id, setLocation2Id] = useState('');

  // Check if user has Pro subscription
  if (user?.subscriptionTier !== 'pro' && user?.subscriptionTier !== 'enterprise') {
    return (
      <div className="p-6 lg:p-8 max-w-7xl mx-auto">
        <Card className="p-12 text-center">
          <div className="w-20 h-20 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <Trophy className="w-10 h-10 text-secondary" />
          </div>
          <h2 className="text-3xl font-bold mb-4">Fitur Premium</h2>
          <p className="text-muted-foreground mb-8 max-w-md mx-auto">
            Perbandingan lokasi adalah fitur eksklusif untuk pengguna Pro dan Enterprise.
            Upgrade paket Anda untuk mengakses fitur ini.
          </p>
          <div className="flex gap-4 justify-center">
            <Button asChild>
              <Link to="/app">Kembali ke Dashboard</Link>
            </Button>
            <Button className="bg-secondary hover:bg-secondary/90" asChild>
              <a href="/#harga">Lihat Paket Pro</a>
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const location1 = mockAnalysisHistory.find((a) => a.id === location1Id);
  const location2 = mockAnalysisHistory.find((a) => a.id === location2Id);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getWinner = () => {
    if (!location1 || !location2) return null;

    const score1 = location1.score;
    const score2 = location2.score;

    if (score1 > score2) return 1;
    if (score2 > score1) return 2;
    return 0; // Draw
  };

  const winner = getWinner();

  const ComparisonMetric = ({
    label,
    value1,
    value2,
    icon: Icon,
    format,
  }: {
    label: string;
    value1: any;
    value2: any;
    icon: any;
    format?: 'currency' | 'number' | 'text';
  }) => {
    const formatValue = (value: any) => {
      if (format === 'currency') return formatCurrency(value);
      if (format === 'number') return value.toLocaleString('id-ID');
      return value;
    };

    const isValue1Better = () => {
      if (label === 'Jumlah Kompetitor' || label === 'Tingkat Risiko') {
        return value1 < value2;
      }
      return value1 > value2;
    };

    const better1 = isValue1Better();
    const better2 = !better1;

    return (
      <div className="grid grid-cols-3 gap-4 py-4 border-b border-border last:border-0">
        <div
          className={`text-center p-3 rounded-lg ${
            better1 ? 'bg-green-50 border-2 border-green-200' : 'bg-muted'
          }`}
        >
          <p className="text-2xl font-bold">{formatValue(value1)}</p>
        </div>
        <div className="flex items-center justify-center">
          <div className="text-center">
            <Icon className="w-5 h-5 text-muted-foreground mx-auto mb-1" />
            <p className="text-sm font-medium text-muted-foreground">{label}</p>
          </div>
        </div>
        <div
          className={`text-center p-3 rounded-lg ${
            better2 ? 'bg-green-50 border-2 border-green-200' : 'bg-muted'
          }`}
        >
          <p className="text-2xl font-bold">{formatValue(value2)}</p>
        </div>
      </div>
    );
  };

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-primary mb-2">Perbandingan Lokasi</h1>
        <p className="text-muted-foreground">
          Bandingkan dua lokasi untuk menentukan pilihan terbaik untuk usaha Anda
        </p>
      </motion.div>

      {/* Location Selectors */}
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="p-6">
            <h3 className="font-bold mb-4">Lokasi 1</h3>
            <Select value={location1Id} onValueChange={setLocation1Id}>
              <SelectTrigger>
                <SelectValue placeholder="Pilih lokasi dari riwayat" />
              </SelectTrigger>
              <SelectContent>
                {mockAnalysisHistory.map((analysis) => (
                  <SelectItem key={analysis.id} value={analysis.id}>
                    {analysis.location} - Skor {analysis.score}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {location1 && (
              <div className="mt-4">
                <div className="aspect-video rounded-lg overflow-hidden mb-3">
                  <MapContainer
                    center={location1.coordinates as LatLngExpression}
                    zoom={14}
                    style={{ height: '100%', width: '100%' }}
                    scrollWheelZoom={false}
                  >
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    <Marker position={location1.coordinates as LatLngExpression} />
                    <Circle
                      center={location1.coordinates as LatLngExpression}
                      radius={location1.radius}
                      pathOptions={{
                        color: '#2E8B57',
                        fillColor: '#2E8B57',
                        fillOpacity: 0.1,
                      }}
                    />
                  </MapContainer>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Jenis Usaha:</span>
                    <Badge variant="outline">{location1.businessType}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Radius:</span>
                    <Badge variant="outline">{location1.radius}m</Badge>
                  </div>
                </div>
              </div>
            )}
            {!location1 && (
              <div className="mt-4 text-center py-12 border-2 border-dashed rounded-lg">
                <Plus className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Pilih lokasi untuk dibandingkan</p>
              </div>
            )}
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="p-6">
            <h3 className="font-bold mb-4">Lokasi 2</h3>
            <Select value={location2Id} onValueChange={setLocation2Id}>
              <SelectTrigger>
                <SelectValue placeholder="Pilih lokasi dari riwayat" />
              </SelectTrigger>
              <SelectContent>
                {mockAnalysisHistory.map((analysis) => (
                  <SelectItem key={analysis.id} value={analysis.id}>
                    {analysis.location} - Skor {analysis.score}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {location2 && (
              <div className="mt-4">
                <div className="aspect-video rounded-lg overflow-hidden mb-3">
                  <MapContainer
                    center={location2.coordinates as LatLngExpression}
                    zoom={14}
                    style={{ height: '100%', width: '100%' }}
                    scrollWheelZoom={false}
                  >
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    <Marker position={location2.coordinates as LatLngExpression} />
                    <Circle
                      center={location2.coordinates as LatLngExpression}
                      radius={location2.radius}
                      pathOptions={{
                        color: '#2E8B57',
                        fillColor: '#2E8B57',
                        fillOpacity: 0.1,
                      }}
                    />
                  </MapContainer>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Jenis Usaha:</span>
                    <Badge variant="outline">{location2.businessType}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Radius:</span>
                    <Badge variant="outline">{location2.radius}m</Badge>
                  </div>
                </div>
              </div>
            )}
            {!location2 && (
              <div className="mt-4 text-center py-12 border-2 border-dashed rounded-lg">
                <Plus className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Pilih lokasi untuk dibandingkan</p>
              </div>
            )}
          </Card>
        </motion.div>
      </div>

      {/* Comparison Results */}
      {location1 && location2 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          {/* Winner Announcement */}
          {winner !== null && winner !== 0 && (
            <Card className="p-6 mb-6 bg-gradient-to-r from-secondary/10 to-primary/10 border-2 border-secondary">
              <div className="flex items-center justify-center gap-4">
                <Trophy className="w-12 h-12 text-secondary" />
                <div className="text-center">
                  <p className="text-sm text-muted-foreground mb-1">Pemenang:</p>
                  <h3 className="text-2xl font-bold">
                    {winner === 1 ? location1.location : location2.location}
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Dengan skor kelayakan{' '}
                    <span className="font-bold text-secondary">
                      {winner === 1 ? location1.score : location2.score}
                    </span>
                  </p>
                </div>
              </div>
            </Card>
          )}

          {/* Metrics Comparison Table */}
          <Card className="p-6">
            <h3 className="font-bold mb-6 text-center">Perbandingan Detail</h3>

            <div className="space-y-2">
              <ComparisonMetric
                label="Skor Kelayakan"
                value1={location1.score}
                value2={location2.score}
                icon={TrendingUp}
                format="number"
              />
              <ComparisonMetric
                label="Jumlah Kompetitor"
                value1={location1.competitors_count}
                value2={location2.competitors_count}
                icon={Users}
                format="number"
              />
              <ComparisonMetric
                label="Foot Traffic Index"
                value1={location1.foot_traffic_index}
                value2={location2.foot_traffic_index}
                icon={MapPin}
                format="number"
              />
              <ComparisonMetric
                label="Estimasi Revenue"
                value1={location1.estimated_revenue}
                value2={location2.estimated_revenue}
                icon={DollarSign}
                format="currency"
              />
            </div>
          </Card>

          {/* Pros & Cons */}
          <div className="grid md:grid-cols-2 gap-6 mt-6">
            <Card className="p-6">
              <h4 className="font-bold mb-4 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary" />
                {location1.location}
              </h4>
              <div className="mb-4">
                <p className="text-sm font-medium text-green-600 mb-2">✓ Kelebihan:</p>
                <ul className="space-y-1 text-sm">
                  {location1.score >= 75 && <li>• Skor kelayakan sangat tinggi</li>}
                  {location1.competitors_count < 10 && <li>• Kompetitor minimal</li>}
                  {location1.foot_traffic_index >= 7 && <li>• Traffic tinggi</li>}
                  {location1.risk_level === 'rendah' && <li>• Risiko rendah</li>}
                </ul>
              </div>
              <div>
                <p className="text-sm font-medium text-red-600 mb-2">✗ Kekurangan:</p>
                <ul className="space-y-1 text-sm">
                  {location1.score < 60 && <li>• Skor kelayakan rendah</li>}
                  {location1.competitors_count >= 15 && <li>• Kompetitor sangat banyak</li>}
                  {location1.foot_traffic_index < 6 && <li>• Traffic rendah</li>}
                  {location1.risk_level === 'tinggi' && <li>• Risiko tinggi</li>}
                </ul>
              </div>
            </Card>

            <Card className="p-6">
              <h4 className="font-bold mb-4 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary" />
                {location2.location}
              </h4>
              <div className="mb-4">
                <p className="text-sm font-medium text-green-600 mb-2">✓ Kelebihan:</p>
                <ul className="space-y-1 text-sm">
                  {location2.score >= 75 && <li>• Skor kelayakan sangat tinggi</li>}
                  {location2.competitors_count < 10 && <li>• Kompetitor minimal</li>}
                  {location2.foot_traffic_index >= 7 && <li>• Traffic tinggi</li>}
                  {location2.risk_level === 'rendah' && <li>• Risiko rendah</li>}
                </ul>
              </div>
              <div>
                <p className="text-sm font-medium text-red-600 mb-2">✗ Kekurangan:</p>
                <ul className="space-y-1 text-sm">
                  {location2.score < 60 && <li>• Skor kelayakan rendah</li>}
                  {location2.competitors_count >= 15 && <li>• Kompetitor sangat banyak</li>}
                  {location2.foot_traffic_index < 6 && <li>• Traffic rendah</li>}
                  {location2.risk_level === 'tinggi' && <li>• Risiko tinggi</li>}
                </ul>
              </div>
            </Card>
          </div>

          {/* CTA */}
          <div className="mt-6 text-center">
            <Button size="lg" className="bg-secondary hover:bg-secondary/90" asChild>
              <Link to="/app/analisis-baru">
                Coba Lokasi Lain
                <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
            </Button>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default CompareLocations;
