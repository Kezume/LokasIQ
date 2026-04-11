export interface AnalysisResult {
  id: string;
  location: string;
  coordinates: [number, number];
  businessType: string;
  radius: number;
  score: number;
  recommendation: 'sangat_rekomendasi' | 'rekomendasi' | 'tidak_rekomendasi';
  competitors_count: number;
  foot_traffic_index: number;
  estimated_revenue: number;
  risk_level: 'rendah' | 'sedang' | 'tinggi';
  key_insights: string[];
  alternative_businesses: string[];
  strategy: string;
  createdAt: string;
}

export const mockAnalysisHistory: AnalysisResult[] = [
  {
    id: '1',
    location: 'Jl. Sudirman No. 45, Jakarta Pusat',
    coordinates: [-6.2088, 106.8456],
    businessType: 'Kuliner',
    radius: 1500,
    score: 87,
    recommendation: 'sangat_rekomendasi',
    competitors_count: 8,
    foot_traffic_index: 9.2,
    estimated_revenue: 75000000,
    risk_level: 'rendah',
    key_insights: [
      'Lokasi premium dengan traffic tinggi dari perkantoran',
      'Kompetitor terbatas dengan segmen berbeda',
      'Parkir memadai di basement gedung',
      'Akses transportasi publik sangat baik (MRT & TransJakarta)',
    ],
    alternative_businesses: ['Kafe premium', 'Fine dining', 'Co-working space cafe'],
    strategy: 'Targetkan pekerja kantoran dengan menu cepat saji premium, buka 07.00-20.00, fokus pada delivery untuk tenant gedung.',
    createdAt: '2026-04-08T10:30:00Z',
  },
  {
    id: '2',
    location: 'Jl. Raya Kopo No. 123, Bandung',
    coordinates: [-6.9666, 107.6333],
    businessType: 'Fashion',
    radius: 1000,
    score: 48,
    recommendation: 'tidak_rekomendasi',
    competitors_count: 19,
    foot_traffic_index: 6.5,
    estimated_revenue: 18500000,
    risk_level: 'tinggi',
    key_insights: [
      'Persaingan sangat ketat (19 kompetitor dalam 1 km)',
      'Parkir terbatas hanya di badan jalan',
      'Traffic tinggi sore hari namun konversi rendah',
      'Mayoritas kompetitor sudah established 5+ tahun',
    ],
    alternative_businesses: ['Bengkel sepatu', 'Coffee shop kreatif', 'Laundry premium'],
    strategy: 'Fokus ke jasa perbaikan & custom order, buka jam 13.00-21.00, manfaatkan media sosial untuk brand awareness.',
    createdAt: '2026-04-07T14:20:00Z',
  },
  {
    id: '3',
    location: 'Jl. Gatot Subroto, Denpasar',
    coordinates: [-8.6705, 115.2126],
    businessType: 'Kecantikan',
    radius: 2000,
    score: 72,
    recommendation: 'rekomendasi',
    competitors_count: 5,
    foot_traffic_index: 7.8,
    estimated_revenue: 45000000,
    risk_level: 'sedang',
    key_insights: [
      'Area residensial menengah atas dengan daya beli tinggi',
      'Kompetitor terbatas untuk segmen premium',
      'Potensi pelanggan repeat customer tinggi',
      'Akses cukup mudah dengan parkir luas',
    ],
    alternative_businesses: ['Spa & wellness', 'Nail art studio', 'Beauty clinic'],
    strategy: 'Posisikan sebagai salon premium dengan treatment eksklusif, buka 09.00-20.00, program membership untuk loyalitas.',
    createdAt: '2026-04-05T09:15:00Z',
  },
  {
    id: '4',
    location: 'Jl. Malioboro, Yogyakarta',
    coordinates: [-7.7926, 110.3656],
    businessType: 'Retail',
    radius: 500,
    score: 65,
    recommendation: 'rekomendasi',
    competitors_count: 12,
    foot_traffic_index: 9.5,
    estimated_revenue: 38000000,
    risk_level: 'sedang',
    key_insights: [
      'Lokasi wisata dengan traffic wisatawan sangat tinggi',
      'Kompetitor banyak namun demand juga tinggi',
      'Biaya sewa premium namun potensi revenue besar',
      'Peak season saat liburan & weekend',
    ],
    alternative_businesses: ['Souvenir khas', 'Oleh-oleh kuliner', 'Galeri seni'],
    strategy: 'Jual produk unik khas Jogja dengan harga kompetitif, buka 08.00-22.00, maksimalkan penjualan saat peak season.',
    createdAt: '2026-04-03T16:45:00Z',
  },
  {
    id: '5',
    location: 'BSD City, Tangerang Selatan',
    coordinates: [-6.3018, 106.6519],
    businessType: 'Jasa',
    radius: 2500,
    score: 81,
    recommendation: 'sangat_rekomendasi',
    competitors_count: 3,
    foot_traffic_index: 6.8,
    estimated_revenue: 52000000,
    risk_level: 'rendah',
    key_insights: [
      'Area berkembang dengan populasi muda profesional',
      'Kompetitor minimal untuk kategori jasa profesional',
      'Demand tinggi untuk layanan berkualitas',
      'Infrastruktur modern dengan akses mudah',
    ],
    alternative_businesses: ['Co-working space', 'Event space', 'Studio foto'],
    strategy: 'Tawarkan paket bundling jasa, pricing menengah-premium, maksimalkan digital marketing ke komunitas lokal.',
    createdAt: '2026-04-01T11:00:00Z',
  },
];

export const generateMockAnalysis = (
  location: string,
  businessType: string,
  radius: number,
  coordinates: [number, number]
): AnalysisResult => {
  // Generate random but realistic data
  const score = Math.floor(Math.random() * 40) + 40; // 40-80
  const competitors = Math.floor(Math.random() * 20) + 3; // 3-23
  const traffic = Math.random() * 5 + 4; // 4-9
  const revenue = Math.floor(Math.random() * 60000000) + 15000000; // 15jt-75jt

  let recommendation: 'sangat_rekomendasi' | 'rekomendasi' | 'tidak_rekomendasi';
  let riskLevel: 'rendah' | 'sedang' | 'tinggi';

  if (score >= 75) {
    recommendation = 'sangat_rekomendasi';
    riskLevel = 'rendah';
  } else if (score >= 60) {
    recommendation = 'rekomendasi';
    riskLevel = 'sedang';
  } else {
    recommendation = 'tidak_rekomendasi';
    riskLevel = 'tinggi';
  }

  return {
    id: Date.now().toString(),
    location,
    coordinates,
    businessType,
    radius,
    score,
    recommendation,
    competitors_count: competitors,
    foot_traffic_index: parseFloat(traffic.toFixed(1)),
    estimated_revenue: revenue,
    risk_level: riskLevel,
    key_insights: [
      'Analisis demografis menunjukkan potensi pasar yang menarik',
      `Terdapat ${competitors} kompetitor dalam radius ${radius}m`,
      'Aksesibilitas lokasi dinilai baik untuk target market',
      'Proyeksi pertumbuhan area positif 3 tahun ke depan',
    ],
    alternative_businesses: ['Alternatif bisnis 1', 'Alternatif bisnis 2', 'Alternatif bisnis 3'],
    strategy: 'Fokus pada diferensiasi produk dan pelayanan excellence, bangun brand awareness melalui digital marketing, optimalkan operasional dengan teknologi.',
    createdAt: new Date().toISOString(),
  };
};

export const testimonials = [
  {
    id: 1,
    name: 'Rina Wijaya',
    role: 'Pemilik Kafe Kopi Kenangan',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
    content: 'LokasIQ membantu saya menemukan lokasi perfect untuk kedai kopi kedua saya. Skor 85 dan terbukti revenue sesuai prediksi!',
    rating: 5,
  },
  {
    id: 2,
    name: 'Budi Hermawan',
    role: 'Investor Franchise',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop',
    content: 'Sudah invest di 3 lokasi hasil rekomendasi LokasIQ. Semua performa di atas ekspektasi. Worth every penny!',
    rating: 5,
  },
  {
    id: 3,
    name: 'Siti Nurhaliza',
    role: 'Owner Salon Cantika',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop',
    content: 'Fitur perbandingan lokasi sangat membantu. Bisa langsung lihat mana yang lebih potensial. Recommended!',
    rating: 5,
  },
  {
    id: 4,
    name: 'Ahmad Fadli',
    role: 'Konsultan Bisnis',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop',
    content: 'Saya pakai LokasIQ untuk advise klien. Laporan detail dan mudah dipahami. Client jadi lebih percaya dengan rekomendasi saya.',
    rating: 5,
  },
];

export const pricingPlans = [
  {
    name: 'Free Trial',
    price: 0,
    period: 'sekali pakai',
    description: 'Coba fitur dasar',
    features: [
      '3x analisis lokasi',
      'Laporan sederhana',
      'Skor kelayakan basic',
      'Valid 7 hari',
    ],
    limitations: [
      'Tidak ada perbandingan lokasi',
      'Tidak bisa export PDF',
      'Watermark pada laporan',
    ],
    cta: 'Coba Gratis',
    highlighted: false,
  },
  {
    name: 'Basic',
    price: 99000,
    period: 'per bulan',
    description: 'Untuk pemilik UMKM',
    features: [
      '50 analisis/bulan',
      'Laporan lengkap',
      'Export PDF',
      'Riwayat 6 bulan',
      'Email support',
    ],
    limitations: [
      'Tidak ada perbandingan lokasi',
      'Watermark kecil',
    ],
    cta: 'Pilih Basic',
    highlighted: false,
  },
  {
    name: 'Pro',
    price: 299000,
    period: 'per bulan',
    description: 'Untuk investor & konsultan',
    features: [
      'Unlimited analisis',
      'Perbandingan lokasi',
      'Export tanpa watermark',
      'Riwayat unlimited',
      'Priority support',
      'API access',
      'Custom branding',
    ],
    limitations: [],
    cta: 'Pilih Pro',
    highlighted: true,
    badge: 'Paling Populer',
  },
  {
    name: 'Enterprise',
    price: 1499000,
    period: 'per bulan',
    description: 'Untuk perusahaan & tim besar',
    features: [
      'Unlimited analisis',
      'Unlimited rekomendasi jenis usaha',
      'Export PDF tanpa watermark',
      'Riwayat analisis selamanya',
      'Bandingkan hingga 10 lokasi',
      'Alert kompetitor otomatis',
      'API Access & White-label',
      'Konsultasi 1 jam/bulan',
      'Dedicated support 24/7',
    ],
    limitations: [],
    cta: 'Kontak Sales',
    highlighted: false,
  },
];
