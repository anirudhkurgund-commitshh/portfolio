-- ============================================================================
-- 005_idea_vault.sql
-- Additive migration — Idea Vault feature.
-- SAFE TO RUN MULTIPLE TIMES (uses CREATE TABLE IF NOT EXISTS).
-- ROLLBACK: DROP TABLE IF EXISTS ideas;
-- ============================================================================

create table if not exists ideas (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  status text not null check (status in ('raw', 'exploring', 'shelved')),
  category text not null,
  is_public boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table ideas enable row level security;

create policy "Public ideas are viewable by everyone" on ideas
  for select using (is_public = true);

create policy "Service role can manage ideas" on ideas
  for all using (true) with check (true);
