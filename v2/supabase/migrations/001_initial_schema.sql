-- ============================================================================
-- 001_initial_schema.sql
-- Initial database schema for Anirudh Kurgund Portfolio V2
-- Run against your Supabase project via the Supabase CLI:
--   supabase db push
-- or paste into the Supabase SQL editor.
-- ============================================================================

-- ---- Admin users -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS admin_users (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email         text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  created_at    timestamptz DEFAULT now()
);

-- ---- Projects --------------------------------------------------------------
CREATE TABLE IF NOT EXISTS projects (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug             text UNIQUE NOT NULL,
  title            text NOT NULL,
  description      text NOT NULL,
  long_description text,
  status           text NOT NULL DEFAULT 'in-development',
  featured         bool NOT NULL DEFAULT false,
  cover_image      text,
  tech_stack       text[],
  links            jsonb,
  created_at       timestamptz DEFAULT now(),
  published_at     timestamptz,
  is_draft         bool NOT NULL DEFAULT true
);

-- ---- Project images --------------------------------------------------------
CREATE TABLE IF NOT EXISTS project_images (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  url        text NOT NULL,
  alt        text,
  "order"    int NOT NULL DEFAULT 0
);

-- ---- Skills ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS skills (
  id       uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name     text NOT NULL,
  category text NOT NULL,
  level    text NOT NULL CHECK (level IN ('experienced', 'familiar', 'learning')),
  "order"  int NOT NULL DEFAULT 0
);

-- ---- Timeline items --------------------------------------------------------
CREATE TABLE IF NOT EXISTS timeline_items (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  year        int NOT NULL,
  title       text NOT NULL,
  description text,
  type        text,
  "order"     int NOT NULL DEFAULT 0
);

-- ---- Currently building ----------------------------------------------------
CREATE TABLE IF NOT EXISTS currently_building (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title       text NOT NULL,
  description text,
  status      text,
  "order"     int NOT NULL DEFAULT 0
);

-- ---- Explorer locations ----------------------------------------------------
CREATE TABLE IF NOT EXISTS explorer_locations (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text NOT NULL,
  lat         float NOT NULL,
  lng         float NOT NULL,
  type        text NOT NULL CHECK (type IN ('visited', 'future')),
  description text
);

-- ---- Contact messages -------------------------------------------------------
CREATE TABLE IF NOT EXISTS contact_messages (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name       text NOT NULL,
  email      text NOT NULL,
  message    text NOT NULL,
  created_at timestamptz DEFAULT now(),
  read       bool NOT NULL DEFAULT false
);

-- ---- Site content (key-value store) ----------------------------------------
CREATE TABLE IF NOT EXISTS site_content (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key        text UNIQUE NOT NULL,
  value      text NOT NULL DEFAULT '',
  updated_at timestamptz DEFAULT now()
);

-- ---- Analytics events ------------------------------------------------------
CREATE TABLE IF NOT EXISTS analytics_events (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  page       text NOT NULL,
  event      text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- ---- Media assets ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS media_assets (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  filename   text NOT NULL,
  url        text NOT NULL,
  alt        text,
  size       bigint,
  created_at timestamptz DEFAULT now()
);

-- ============================================================================
-- Row Level Security
-- ============================================================================

ALTER TABLE admin_users         ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects            ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_images      ENABLE ROW LEVEL SECURITY;
ALTER TABLE skills              ENABLE ROW LEVEL SECURITY;
ALTER TABLE timeline_items      ENABLE ROW LEVEL SECURITY;
ALTER TABLE currently_building  ENABLE ROW LEVEL SECURITY;
ALTER TABLE explorer_locations  ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages    ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_content        ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_events    ENABLE ROW LEVEL SECURITY;
ALTER TABLE media_assets        ENABLE ROW LEVEL SECURITY;

-- contact_messages: anyone can insert; only service role can select/update
CREATE POLICY "contact_messages_insert_open"
  ON contact_messages FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "contact_messages_service_select"
  ON contact_messages FOR SELECT
  USING (auth.role() = 'service_role');

CREATE POLICY "contact_messages_service_update"
  ON contact_messages FOR UPDATE
  USING (auth.role() = 'service_role');

-- analytics_events: anyone can insert
CREATE POLICY "analytics_events_insert_open"
  ON analytics_events FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "analytics_events_service_select"
  ON analytics_events FOR SELECT
  USING (auth.role() = 'service_role');

-- All other tables: service role only
CREATE POLICY "admin_users_service_only"
  ON admin_users FOR ALL
  USING (auth.role() = 'service_role');

CREATE POLICY "projects_service_only"
  ON projects FOR ALL
  USING (auth.role() = 'service_role');

CREATE POLICY "project_images_service_only"
  ON project_images FOR ALL
  USING (auth.role() = 'service_role');

CREATE POLICY "skills_service_only"
  ON skills FOR ALL
  USING (auth.role() = 'service_role');

CREATE POLICY "timeline_items_service_only"
  ON timeline_items FOR ALL
  USING (auth.role() = 'service_role');

CREATE POLICY "currently_building_service_only"
  ON currently_building FOR ALL
  USING (auth.role() = 'service_role');

CREATE POLICY "explorer_locations_service_only"
  ON explorer_locations FOR ALL
  USING (auth.role() = 'service_role');

CREATE POLICY "site_content_service_only"
  ON site_content FOR ALL
  USING (auth.role() = 'service_role');

CREATE POLICY "media_assets_service_only"
  ON media_assets FOR ALL
  USING (auth.role() = 'service_role');
