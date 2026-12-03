-- ============================================================================
-- 002_asset_slots.sql
-- Additive migration — asset slot system for the V2 redesign.
--
-- SAFE TO RUN MULTIPLE TIMES (all statements use IF NOT EXISTS / DO blocks).
-- Does NOT modify or delete any existing rows, columns, tables or policies.
--
-- What this adds:
--   1. section_key + slot_key columns on media_assets
--   2. image_url column on timeline_items
--   3. image_url column on explorer_locations
--   4. beyond_tech table (CMS-editable interests)
--   5. Predefined asset slot seed rows in media_assets
--   6. contact_availability key in site_content
--
-- ROLLBACK PLAN (paste into SQL editor to undo):
--   ALTER TABLE media_assets DROP COLUMN IF EXISTS section_key;
--   ALTER TABLE media_assets DROP COLUMN IF EXISTS slot_key;
--   ALTER TABLE media_assets DROP COLUMN IF EXISTS is_active;
--   ALTER TABLE timeline_items DROP COLUMN IF EXISTS image_url;
--   ALTER TABLE explorer_locations DROP COLUMN IF EXISTS image_url;
--   DROP TABLE IF EXISTS beyond_tech;
--   DELETE FROM site_content WHERE key = 'contact_availability';
--   DELETE FROM media_assets WHERE url = '__pending__';
-- ============================================================================

-- ── 1. media_assets — add slot tracking columns ───────────────────────────

ALTER TABLE media_assets
  ADD COLUMN IF NOT EXISTS section_key text,
  ADD COLUMN IF NOT EXISTS slot_key    text,
  ADD COLUMN IF NOT EXISTS is_active   boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS caption     text;

-- Unique constraint: only one active asset per slot at a time.
-- Uses a partial index so non-slot uploads (section_key IS NULL) are unaffected.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes
    WHERE indexname = 'media_assets_active_slot_unique'
  ) THEN
    CREATE UNIQUE INDEX media_assets_active_slot_unique
      ON media_assets (slot_key)
      WHERE is_active = true AND slot_key IS NOT NULL;
  END IF;
END $$;

-- ── 2. timeline_items — optional milestone photograph ────────────────────

ALTER TABLE timeline_items
  ADD COLUMN IF NOT EXISTS image_url text;

-- ── 3. explorer_locations — optional location photograph ─────────────────

ALTER TABLE explorer_locations
  ADD COLUMN IF NOT EXISTS image_url text;

-- ── 4. beyond_tech — CMS-editable interests ──────────────────────────────

CREATE TABLE IF NOT EXISTS beyond_tech (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title       text NOT NULL,
  description text,
  icon        text,          -- lucide icon name string
  image_url   text,
  "order"     int NOT NULL DEFAULT 0
);

ALTER TABLE beyond_tech ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'beyond_tech' AND policyname = 'beyond_tech_service_only'
  ) THEN
    CREATE POLICY "beyond_tech_service_only"
      ON beyond_tech FOR ALL
      USING (auth.role() = 'service_role');
  END IF;
END $$;

-- Seed default interests if table is empty
INSERT INTO beyond_tech (title, description, icon, "order")
SELECT * FROM (VALUES
  ('Travel',           'Exploring new cities and cultures keeps me curious and grounded — every place has a different way of solving the same human problems.',          'MapPin',    1),
  ('Nature',           'Time outdoors resets perspective. Mountains, trails, and open skies are where I do some of my best thinking.',                                  'TreePine',  2),
  ('Gym',              'Consistency in physical training mirrors the discipline required in long product cycles — small efforts compound over time.',                   'Dumbbell',  3),
  ('Exploration',      'Whether it is a new framework, a niche book, or an unfamiliar neighbourhood — I am drawn to discovering things just outside my current map.',  'Compass',   4),
  ('Personal Finance', 'Understanding money systems and investing has shaped how I think about products, sustainability, and long-term value.',                         'TrendingUp',5)
) AS v(title, description, icon, "order")
WHERE NOT EXISTS (SELECT 1 FROM beyond_tech LIMIT 1);

-- ── 5. Predefined asset slot registry ────────────────────────────────────
-- Each slot_key maps exactly to one placeholder / real asset.
-- url = '__pending__' marks a slot that has no real asset yet.
-- The website reads: SELECT * FROM media_assets WHERE slot_key = $1 AND is_active = true
-- Uploading a real asset sets is_active=true on the new row and false on the old one
-- (handled server-side in the safe replacement workflow).

INSERT INTO media_assets (slot_key, section_key, url, alt, is_active, filename)
SELECT slot_key, section_key, '__pending__', alt, true, '__pending__'
FROM (VALUES
  -- About
  ('about.portrait',         'about',       'Anirudh Kurgund — portrait photograph'),
  -- Journey milestones
  ('journey.2019',           'journey',     'Journey 2019 — Started CS Fundamentals'),
  ('journey.2021',           'journey',     'Journey 2021 — Built First Android App'),
  ('journey.2022',           'journey',     'Journey 2022 — First Freelance Projects'),
  ('journey.2023',           'journey',     'Journey 2023 — Launched NexLedger'),
  ('journey.2024',           'journey',     'Journey 2024 — Started Sutra'),
  ('journey.2025',           'journey',     'Journey 2025 — Building V2 and AI Products'),
  -- Projects
  ('projects.nexledger.cover',  'projects', 'NexLedger — cover image'),
  ('projects.nexledger.screen1','projects', 'NexLedger — dashboard screenshot'),
  ('projects.nexledger.screen2','projects', 'NexLedger — transactions screenshot'),
  ('projects.sutra.cover',      'projects', 'Sutra — cover image'),
  ('projects.sutra.screen1',    'projects', 'Sutra — dashboard screenshot'),
  ('projects.sutra.screen2',    'projects', 'Sutra — maintenance requests screenshot'),
  -- Beyond Tech
  ('beyond.travel',          'beyond-tech', 'Beyond Tech — Travel'),
  ('beyond.nature',          'beyond-tech', 'Beyond Tech — Nature'),
  ('beyond.gym',             'beyond-tech', 'Beyond Tech — Gym'),
  ('beyond.exploration',     'beyond-tech', 'Beyond Tech — Exploration'),
  ('beyond.finance',         'beyond-tech', 'Beyond Tech — Personal Finance')
) AS v(slot_key, section_key, alt)
WHERE NOT EXISTS (
  SELECT 1 FROM media_assets WHERE slot_key = v.slot_key AND is_active = true
);

-- ── 6. contact_availability in site_content ──────────────────────────────

INSERT INTO site_content (key, value)
VALUES ('contact_availability', 'Open to opportunities')
ON CONFLICT (key) DO NOTHING;

-- ── Verification query (run after migration to confirm) ───────────────────
-- SELECT slot_key, section_key, is_active, url FROM media_assets
--   WHERE slot_key IS NOT NULL ORDER BY section_key, slot_key;
-- Expected: 17 rows, all url = '__pending__', all is_active = true.
