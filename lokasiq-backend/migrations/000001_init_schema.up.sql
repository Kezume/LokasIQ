-- Create extension for UUIDs and PostGIS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255),
    tier VARCHAR(50) DEFAULT 'Basic', -- Basic, Pro, Enterprise
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Analyses history table
CREATE TABLE analyses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    business_type VARCHAR(100) NOT NULL,
    location GEOMETRY(Point, 4326) NOT NULL,
    radius_meters INTEGER NOT NULL,
    score INTEGER NOT NULL, -- 0 to 100
    recommendation TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create index for geolocation query
CREATE INDEX analyze_location_gix ON analyses USING GIST (location);

-- Invoices / Payments table
CREATE TABLE invoices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    order_id VARCHAR(100) UNIQUE NOT NULL, -- To map to Midtrans
    amount NUMERIC(15, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'TUNDA', -- TUNDA, BERHASIL, GAGAL
    tier_upgrade VARCHAR(50) NOT NULL,
    snap_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Competitor cache to reduce Google Places API calls
CREATE TABLE competitors_cache (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    business_type VARCHAR(100) NOT NULL,
    location GEOMETRY(Point, 4326) NOT NULL,
    radius_meters INTEGER NOT NULL,
    results JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX competitor_location_gix ON competitors_cache USING GIST (location);
