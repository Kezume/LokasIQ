# Stage 1: Build the Go binary
FROM golang:1.25-alpine AS builder

WORKDIR /app

# Copy module files and download dependencies
COPY go.mod go.sum ./
RUN go mod download

# Copy source code
COPY . .

# Build the application
RUN CGO_ENABLED=0 GOOS=linux go build -o /app/lokasiq-api ./cmd/api/main.go

# Stage 2: Create a minimal image for running
FROM alpine:latest

WORKDIR /app

# Copy the pre-built binary
COPY --from=builder /app/lokasiq-api .
COPY .env.example .env

EXPOSE 8080

CMD ["./lokasiq-api"]
