# LokasIQ Backend Implementation Tasks

## Fase 1: Inisialisasi Proyek & Struktur Dasar
- [x] Membuat direktori `lokasiq-backend` dan inisialisasi `go mod`
- [x] Menyiapkan `docker-compose.yml` (PostgreSQL + PostGIS & Redis)
- [x] Membuat file `migrations/000001_init_schema.up.sql` dan `000001_init_schema.down.sql`
- [x] Membuat `.env.example` dan `README.md`
- [x] Setup struktur direktori standar Go (`cmd`, `internal`, `pkg`)

## Fase 2: Core Server & Database
- [x] Konfigurasi Loader (menangani `.env` ke structs)
- [x] Setup Datastore (PostgreSQL via ORM/Query Builder & Redis)
- [x] Implementasi Web Server via Gin dengan *Graceful Shutdown* di `cmd/api/main.go`
- [x] Memasang Middlewares: CORS, Logger, Error Recovery

## Fase 3: Modul Autentikasi (JWT)
- [x] Domain Models: User
- [x] Repository: Operasi Insert/Get user dari DB
- [x] Service: Registrasi, Login, Hashing Password, JWT Token Generator
- [x] Handlers & Routing: Endpoint `/api/v1/auth/register`, `/api/v1/auth/login`, `/api/v1/user/me`
- [x] Middleware Auth: Validasi JWT pada endpoint yang terlindungi

## Fase 4: Langganan & Limitasi & Pembayaran
- [x] Rate Limiter Middleware memakai Redis berdasarkan *tier* akun
- [x] Konfigurasi Midtrans Snap untuk Top up/Upgrade Tier (Service Pembayaran)

## Fase 5: Analisis Lokasi & Peta Kompetitor
- [x] Eksternal Integration: Google Places API Wrapper
- [x] Algoritma Sederhana Analisis (skor lokasi dan rekomendasi berdasar API competitor/rules statis)
- [x] Menyimpan Histori Analisis & PostGIS queries (opsional/dasar)
- [x] Handlers: Endpoint `/api/v1/analysis`
