# LokasIQ Backend Service

This is the backend service for LokasIQ, built with Golang, Gin, and PostgreSQL + PostGIS.

## Prerequisites
- Docker & Docker Compose
- Go 1.21+

## Getting Started

1. Set up your environment variables by copying `.env.example`:
   ```sh
   cp .env.example .env
   ```

2. Start the database (PostgreSQL+PostGIS) and Redis services:
   ```sh
   docker-compose up -d
   ```

3. Setup your database. (Migrations can be run using golang-migrate CLI).
   ```sh
   # Install golang-migrate if you haven't
   go install -tags 'postgres' github.com/golang-migrate/migrate/v4/cmd/migrate@latest

   # Run migrations up
   migrate -path migrations -database "postgres://postgres:postgres@localhost:5432/lokasiq?sslmode=disable" up
   ```

4. Run the Go server:
   ```sh
   go run cmd/api/main.go
   ```

The server will start on port `8080`.
