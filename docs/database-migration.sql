-- Commercial Kitchens Store — Optional PostgreSQL Schema
-- Use when migrating managed overrides, authorized pricing, used equipment,
-- and API audit logs from JSON/Upstash Redis to PostgreSQL (e.g. Neon / Supabase).
-- Note: Base 5,877-item catalog remains in src/data/catalog.json (read-only).

CREATE TABLE IF NOT EXISTS managed_products (
  id VARCHAR(120) PRIMARY KEY,
  action VARCHAR(16) NOT NULL CHECK (action IN ('upsert', 'delete')),
  title VARCHAR(240),
  manufacturer VARCHAR(120),
  model VARCHAR(120),
  category VARCHAR(120),
  subcategory VARCHAR(120),
  description TEXT,
  size VARCHAR(200),
  weight VARCHAR(120),
  power_requirements VARCHAR(240),
  btu VARCHAR(120),
  image_url VARCHAR(500),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS managed_product_pricing (
  product_id VARCHAR(120) PRIMARY KEY,
  price_cad NUMERIC(12, 2) NOT NULL CHECK (price_cad >= 0),
  currency CHAR(3) NOT NULL DEFAULT 'CAD',
  notes VARCHAR(500),
  updated_by_key_id VARCHAR(80),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS used_equipment (
  id VARCHAR(80) PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  manufacturer VARCHAR(120) NOT NULL,
  model VARCHAR(120) NOT NULL,
  category VARCHAR(120) NOT NULL,
  condition VARCHAR(32) NOT NULL CHECK (condition IN ('Used - Good', 'Used - Fair', 'Refurbished', 'Open-Box')),
  price_cad NUMERIC(12, 2) CHECK (price_cad IS NULL OR price_cad >= 0),
  description TEXT NOT NULL,
  size VARCHAR(120),
  power_requirements VARCHAR(120),
  image_url VARCHAR(500),
  location VARCHAR(200) NOT NULL DEFAULT 'Regina, Saskatchewan',
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_used_equipment_active ON used_equipment (active);

CREATE TABLE IF NOT EXISTS api_audit_logs (
  id BIGSERIAL PRIMARY KEY,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  action VARCHAR(64) NOT NULL,
  resource VARCHAR(64) NOT NULL,
  resource_id VARCHAR(120) NOT NULL,
  key_id VARCHAR(80) NOT NULL,
  ip VARCHAR(64) NOT NULL,
  status INTEGER NOT NULL,
  details JSONB
);

CREATE INDEX IF NOT EXISTS idx_api_audit_logs_timestamp ON api_audit_logs (timestamp DESC);
