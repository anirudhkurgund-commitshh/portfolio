-- ============================================================================
-- 003_behind_the_screen.sql
-- Additive migration — "Behind the Screen" personal status board.
--
-- SAFE TO RUN MULTIPLE TIMES (all statements use IF NOT EXISTS / DO blocks).
-- Does NOT touch any existing tables, rows or policies.
--
-- ROLLBACK:
--   DROP TABLE IF EXISTS behind_the_screen;
-- ============================================================================

CREATE TABLE IF NOT EXISTS behind_the_screen (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  category     text        NOT NULL,          -- 'building' | 'learning' | 'exploring' | 'thinking'
  title        text        NOT NULL,
  detail       text,                          -- optional expanded description
  link_url     text,                          -- optional URL
  link_label   text,                          -- optional link label
  image_url    text,                          -- optional image
  is_published bool        NOT NULL DEFAULT true,
  "order"      int         NOT NULL DEFAULT 0,
  updated_at   timestamptz NOT NULL DEFAULT now(),
  created_at   timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE behind_the_screen ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'behind_the_screen'
      AND policyname = 'behind_the_screen_service_only'
  ) THEN
    CREATE POLICY "behind_the_screen_service_only"
      ON behind_the_screen FOR ALL
      USING (auth.role() = 'service_role');
  END IF;
END $$;

-- Public read policy (so the frontend can fetch without service role)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'behind_the_screen'
      AND policyname = 'behind_the_screen_public_read'
  ) THEN
    CREATE POLICY "behind_the_screen_public_read"
      ON behind_the_screen FOR SELECT
      TO anon
      USING (is_published = true);
  END IF;
END $$;

-- Seed placeholder rows so the section renders immediately
-- (admin can replace these through the dashboard)
INSERT INTO behind_the_screen (category, title, detail, "order")
SELECT category, title, detail, ord
FROM (VALUES
  ('building',   'Portfolio V2',                      'Rebuilding my personal website with a cinematic editorial design system, GSAP animations and a full CMS.',    1),
  ('building',   'Sutra',                             'A society management platform replacing WhatsApp groups and paper registers in residential communities.',       2),
  ('learning',   'System Design',                     'Studying distributed systems, database internals and large-scale architecture patterns.',                       3),
  ('learning',   'AI/ML Fundamentals',                'Exploring how machine learning models work and where they genuinely fit into product development.',             4),
  ('exploring',  'AI-Assisted Product Workflows',     'Investigating how AI tools can accelerate the cycle from idea to shipped product without losing intent.',       5),
  ('thinking',   'Sustainable indie products',        'How do you build a small software product that is genuinely useful, financially sustainable and not dependent on VC?', 6)
) AS v(category, title, detail, ord)
WHERE NOT EXISTS (SELECT 1 FROM behind_the_screen LIMIT 1);
