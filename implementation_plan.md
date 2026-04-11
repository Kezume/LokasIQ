# Backend Initialization & Implementation Plan for LokasIQ

Sesuai permintaan Anda, kita akan membuat sebuah service backend baru dengan bahasa Golang khusus untuk aplikasi LokasIQ di folder `d:\Programming\projects\GAJAH\lokasiq-backend`. Service ini nantinya akan direlasikan dengan web frontend yang telah ada.

## Rencana Struktur Proyek (Standard Go Layout)
Kita akan menerapkan Standard Go Project Layout yang mendukung clean architecture dan maintainability tinggi.

```
d:\Programming\projects\GAJAH\lokasiq-backend\
├── cmd/
│   └── api/
│       └── main.go                  # Entry point (Context setup, Graceful Shutdown, Server init)
├── internal/
│   ├── api/
│   │   ├── handlers/                # HTTP handlers (Auth, Analysis, Subscription, etc.)
│   │   ├── middlewares/             # CORS, JWT verification, Rate Limiter, Logger, Recovery
│   │   └── router/                  # Gin router setup
│   ├── config/                      # Environment variables & Configuration loading
│   ├── core/
│   │   ├── domain/                  # Struct models (Users, Analyses, Invoices, dsb)
│   │   ├── ports/                   # Interfaces (Repositories, Services)
│   │   └── services/                # Business logic (AuthService, AnalysisService, PaymentService)
│   ├── pkg/
│   │   ├── database/                # PostgreSQL (GORM/sqlx) & Redis connection setup
│   │   ├── midtrans/                # Midtrans Snap API integration wrapper
│   │   ├── gmaps/                   # Google Places API integration wrapper
│   │   └── util/                    # Helper (Password hashing, JWT generation, dll)
│   └── repository/                  # Database queries (UsersRepo, AnalysesRepo, dll)
├── migrations/                      # File SQL untuk skema database (Users, PostGIS, dll)
├── .env.example                     # Sample Environment Variables
├── docker-compose.yml               # PostgreSQL + PostGIS & Redis container configurations
├── go.mod                           # Go Modules definitions
└── README.md                        # Instruksi untuk menjalankan backend
```

## Komponen Utama
1. **Basis Data & In-Memory Store**: 
   - PostgreSQL dengan ekstensi **PostGIS** untuk keperluan query geospasial (radius analisis lokasi).
   - Redis untuk rate limiting berdasarkan *subscription tier* (Basic, Pro, Enterprise).
2. **Web Framework**: Gin Gonic untuk routing yang cepat dan HTTP middleware yang solid.
3. **Database Driver/ORM**: `gorm` (untuk kemudahan manage relational tables) atau `sqlx` (lebih performant jika query PostGIS rumit). Untuk project ini, `gorm` akan cukup baik dengan custom postgis dialect jika diperlukan, atau `sqlx` + pure SQL.
4. **Pembayaran**: Midtrans Snap API untuk generate link/token pembayaran.
5. **Eksternal API**: Google Places API (`google.golang.org/api/...` atau direct HTTP client) untuk data kompetitor/POI di sekitar.

## Tahapan Implementasi (Execution Plan)

### Fase 1: Inisialisasi Proyek & Infrastruktur (Fokus Saat Ini)
- [ ] Membuat direktori `lokasiq-backend`.
- [ ] Inisialisasi `go mod init`.
- [ ] Membuat `docker-compose.yml` untuk PostgreSQL+PostGIS dan Redis.
- [ ] Menulis file `migrations.sql` untuk skema tabel awal (`users`, `analyses`, `competitors_cache`, `invoices`).
- [ ] Setup `README.md` dengan instruksi menjalankan docker compose.

### Fase 2: Konfigurasi Core, Logger, dan Database
- [ ] Implementasi manajemen konfigurasi via file `.env` (contoh: port, DB URL, Redis URL, JWT Secret, Midtrans Key, Google API Key).
- [ ] Setup koneksi ke PostgreSQL dan Redis.
- [ ] Setup structured logging (misal menggunakan `slog` atau `zap`).

### Fase 3: Pembuatan Struktur API Dasar & Auth
- [ ] Membuat entry `main.go` dengan support *graceful shutdown*.
- [ ] Implementasi Middleware: Logger, CORS, Recovery.
- [ ] Implementasi module User & Auth: Register, Login (JWT), Me, Logout.

### Fase 4: Module Subscription, Rate Limiter, & Payment
- [ ] Implementasi Rate Limiter middleware menggunakan Redis berdasarkan tier akun.
- [ ] Implementasi integrasi *sandbox* Midtrans untuk create invoice pembayaran/tier upgrade.

### Fase 5: Module Analisis Lokasi & Eksternal API
- [ ] Integrasi dengan Google Places API/Competitor.
- [ ] Logika menghitung bobot/skor lokasi usaha.
- [ ] Menyimpan riwayat analisis ke database.

> [!IMPORTANT]
> **Keputusan Desain (Mohon Konfirmasi)**
> 1. **Framework Database:** Apakah Anda lebih menyukai menggunakan ORM seperti **GORM** atau menggunakan murni SQL generator / raw query seperti **sqlx / pgx**? (PENGGUNAAN postgis terkadang lebih mudah dikelola via raw SQL untuk query radius).
> 2. **Library Migrasi:** Apakah kita akan menggunakan tool seperti `golang-migrate/migrate` untuk menjalankan file `migrations.sql`?

Silakan berikan review pada rencana di atas. Apabila Anda setuju untuk memulai dengan inisialisasi folder, docker-compose, go mod, dan penyiapan file migration, saya akan langsung mengeksekusinya!
