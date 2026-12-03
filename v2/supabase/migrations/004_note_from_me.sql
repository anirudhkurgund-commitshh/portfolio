-- ============================================================================
-- 004_note_from_me.sql
-- Additive migration — "A Note From Me" personal note feature.
-- SAFE TO RUN MULTIPLE TIMES.
-- ROLLBACK: DROP TABLE IF EXISTS notes_from_me;
-- ============================================================================

CREATE TABLE IF NOT EXISTS notes_from_me (
  id                uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  content           text        NOT NULL,
  optional_title    text,
  optional_signature text,
  published         bool        NOT NULL DEFAULT false,
  show_date         bool        NOT NULL DEFAULT true,
  note_date         date,
  updated_at        timestamptz NOT NULL DEFAULT now(),
  created_at        timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE notes_from_me DISABLE ROW LEVEL SECURITY;

GRANT ALL ON public.notes_from_me TO service_role;
GRANT ALL ON public.notes_from_me TO postgres;

-- Public read: only the single published note
-- (handled server-side — no anon read needed)
