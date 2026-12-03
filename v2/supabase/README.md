# Supabase Migrations

This directory contains all database migrations for the portfolio site. Run them in order using the Supabase SQL Editor.

## How to run migrations in the Supabase SQL Editor

1. Go to [https://supabase.com](https://supabase.com) and open your project.
2. In the left sidebar, click **SQL Editor**.
3. Click **New query** (or the `+` button) to open a blank editor.
4. For each migration file listed below, open the file, copy its full contents, paste into the SQL Editor, and click **Run**.
5. Run migrations in order — each file depends on the ones before it.

> **Note:** Every migration uses `CREATE TABLE IF NOT EXISTS` or similar safe guards, so re-running a migration that has already been applied is safe and will not cause errors.

---

## Migrations (run in this order)

### 001 — Initial Schema
**File:** `migrations/001_initial_schema.sql`

Creates the core tables: `projects`, `skills`, `timeline_items`, `contact_messages`, `site_content`, `analytics_events`, `media_assets`, `currently_building`, and `explorer_locations`.

Open `001_initial_schema.sql`, copy the full contents, paste into the SQL Editor, and click **Run**.

---

### 002 — Asset Slots
**File:** `migrations/002_asset_slots.sql`

Adds asset slot support to the `media_assets` table (slot_key, section_key columns) and inserts placeholder records for all named media slots.

Open `002_asset_slots.sql`, copy the full contents, paste into the SQL Editor, and click **Run**.

---

### 003 — Behind the Screen
**File:** `migrations/003_behind_the_screen.sql`

Creates the `behind_the_screen` table for the Behind the Screen section items (building, learning, exploring, thinking categories).

Open `003_behind_the_screen.sql`, copy the full contents, paste into the SQL Editor, and click **Run**.

---

### 004 — A Note From Me
**File:** `migrations/004_note_from_me.sql`

Creates the `notes_from_me` table for the personal note feature displayed on the public site.

Open `004_note_from_me.sql`, copy the full contents, paste into the SQL Editor, and click **Run**.

---

### 005 — Idea Vault
**File:** `migrations/005_idea_vault.sql`

Creates the `ideas` table for the Idea Vault feature. Includes row-level security policies so only public ideas are visible to the public API, and the service role can manage all ideas.

Open `005_idea_vault.sql`, copy the full contents, paste into the SQL Editor, and click **Run**.

---

## After running all migrations

- Verify the tables exist by going to **Table Editor** in the Supabase dashboard.
- Set your `.env.local` file with the correct `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` from your project's **Settings > API** page.
- Run the seed script if you want initial admin credentials: `npx tsx scripts/seed-admin.ts`.
