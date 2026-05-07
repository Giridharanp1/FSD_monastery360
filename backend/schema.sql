-- ============================================================
-- Monastery360 — Supabase PostgreSQL Schema
-- Run this in Supabase SQL Editor (Dashboard → SQL Editor)
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- 1. USERS (mirrors Supabase Auth users)
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  email       TEXT NOT NULL UNIQUE,
  role        TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  avatar      TEXT DEFAULT '',
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 2. MONASTERIES
-- ============================================================
CREATE TABLE IF NOT EXISTS monasteries (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name                TEXT NOT NULL,
  description         TEXT NOT NULL,
  history             TEXT DEFAULT '',
  architecture        TEXT DEFAULT '',
  region              TEXT CHECK (region IN ('North', 'South', 'East', 'West', 'Gangtok')),
  address             TEXT DEFAULT '',
  latitude            FLOAT NOT NULL,
  longitude           FLOAT NOT NULL,
  tags                TEXT[] DEFAULT '{}',
  type                TEXT DEFAULT 'Buddhist' CHECK (type IN ('Buddhist', 'Tibetan', 'Sikkimese', 'Other')),
  popularity          INTEGER DEFAULT 0,
  established         TEXT DEFAULT '',
  entry_fee           TEXT DEFAULT 'Free',
  nearby_attractions  JSONB DEFAULT '[]',
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 3. MONASTERY MEDIA (images + audio guides)
-- ============================================================
CREATE TABLE IF NOT EXISTS monastery_media (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  monastery_id  UUID NOT NULL REFERENCES monasteries(id) ON DELETE CASCADE,
  type          TEXT NOT NULL CHECK (type IN ('image', 'audio')),
  url           TEXT NOT NULL,
  title         TEXT DEFAULT '',
  language      TEXT DEFAULT 'English',
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 4. ARCHIVES
-- ============================================================
CREATE TABLE IF NOT EXISTS archives (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title          TEXT NOT NULL,
  description    TEXT DEFAULT '',
  type           TEXT NOT NULL CHECK (type IN ('image', 'pdf', 'audio', 'manuscript', 'mural')),
  file_url       TEXT NOT NULL,
  thumbnail_url  TEXT DEFAULT '',
  monastery_id   UUID REFERENCES monasteries(id) ON DELETE SET NULL,
  tags           TEXT[] DEFAULT '{}',
  year           TEXT,
  uploaded_by    UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 5. EVENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS events (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title          TEXT NOT NULL,
  description    TEXT NOT NULL,
  date           TIMESTAMPTZ NOT NULL,
  end_date       TIMESTAMPTZ,
  monastery_id   UUID NOT NULL REFERENCES monasteries(id) ON DELETE CASCADE,
  booking_limit  INTEGER DEFAULT 100,
  booked_count   INTEGER DEFAULT 0,
  category       TEXT DEFAULT 'Festival' CHECK (category IN ('Festival', 'Ceremony', 'Tour', 'Workshop', 'Other')),
  is_free        BOOLEAN DEFAULT TRUE,
  price          NUMERIC(10,2) DEFAULT 0,
  image          TEXT DEFAULT '',
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 6. EVENT BOOKINGS
-- ============================================================
CREATE TABLE IF NOT EXISTS event_bookings (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id    UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id     UUID REFERENCES users(id) ON DELETE SET NULL,
  name        TEXT NOT NULL,
  email       TEXT NOT NULL,
  seats       INTEGER DEFAULT 1,
  booked_at   TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(event_id, email)
);

-- ============================================================
-- 7. REVIEWS
-- ============================================================
CREATE TABLE IF NOT EXISTS reviews (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  monastery_id   UUID NOT NULL REFERENCES monasteries(id) ON DELETE CASCADE,
  rating         INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment        TEXT NOT NULL,
  created_at     TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, monastery_id)
);

-- ============================================================
-- INDEXES for performance
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_monasteries_region   ON monasteries(region);
CREATE INDEX IF NOT EXISTS idx_monasteries_type     ON monasteries(type);
CREATE INDEX IF NOT EXISTS idx_monasteries_popularity ON monasteries(popularity DESC);
CREATE INDEX IF NOT EXISTS idx_monastery_media_mid  ON monastery_media(monastery_id);
CREATE INDEX IF NOT EXISTS idx_archives_type        ON archives(type);
CREATE INDEX IF NOT EXISTS idx_archives_monastery   ON archives(monastery_id);
CREATE INDEX IF NOT EXISTS idx_events_date          ON events(date);
CREATE INDEX IF NOT EXISTS idx_events_monastery     ON events(monastery_id);
CREATE INDEX IF NOT EXISTS idx_reviews_monastery    ON reviews(monastery_id);

-- ============================================================
-- FUNCTION: increment monastery popularity
-- ============================================================
CREATE OR REPLACE FUNCTION increment_popularity(monastery_id_input UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE monasteries SET popularity = popularity + 1 WHERE id = monastery_id_input;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- FUNCTION: auto-update updated_at
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER monasteries_updated_at
  BEFORE UPDATE ON monasteries
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

ALTER TABLE users             ENABLE ROW LEVEL SECURITY;
ALTER TABLE monasteries       ENABLE ROW LEVEL SECURITY;
ALTER TABLE monastery_media   ENABLE ROW LEVEL SECURITY;
ALTER TABLE archives          ENABLE ROW LEVEL SECURITY;
ALTER TABLE events            ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_bookings    ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews           ENABLE ROW LEVEL SECURITY;

-- Public read access
CREATE POLICY "public_read_monasteries"    ON monasteries       FOR SELECT USING (true);
CREATE POLICY "public_read_media"          ON monastery_media   FOR SELECT USING (true);
CREATE POLICY "public_read_archives"       ON archives          FOR SELECT USING (true);
CREATE POLICY "public_read_events"         ON events            FOR SELECT USING (true);
CREATE POLICY "public_read_reviews"        ON reviews           FOR SELECT USING (true);

-- Users can read their own profile
CREATE POLICY "users_read_own"   ON users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "users_update_own" ON users FOR UPDATE USING (auth.uid() = id);

-- Authenticated users can write reviews
CREATE POLICY "auth_insert_reviews" ON reviews FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "auth_delete_reviews" ON reviews FOR DELETE USING (auth.uid() = user_id);

-- Authenticated users can book events
CREATE POLICY "auth_insert_bookings" ON event_bookings FOR INSERT WITH CHECK (true);

-- Service role (backend) bypasses RLS — handled by service_role key
