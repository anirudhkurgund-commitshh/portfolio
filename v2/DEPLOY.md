# Deployment Guide — Anirudh Kurgund Portfolio V2

## 1. Prerequisites

- **Node.js** 18.18 or later (`node --version` to confirm)
- **npm** 9+ (bundled with Node 18)
- **Vercel CLI** — install globally: `npm i -g vercel`
- **Supabase account** — create a free account at <https://supabase.com>

---

## 2. Supabase Setup

1. Create a new Supabase project at <https://app.supabase.com>.
2. Open the SQL editor in your project dashboard.
3. Paste and run the full contents of `supabase/migrations/001_initial_schema.sql`.
4. Set your real Supabase keys in `.env.local` (see step 4 below).
5. Seed the admin user:

   ```bash
   npm run seed
   ```

   The script creates one admin account. Edit `scripts/seed-admin.ts` to change
   the default credentials before running it on a live project.

---

## 3. Environment Variables

Copy `.env.example` to `.env.local` and fill in every value.

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL, e.g. `https://abcdefgh.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public anon key — safe for the browser. Found in **Project Settings → API** |
| `SUPABASE_SERVICE_ROLE_KEY` | Service-role key — **server-only**. Never import in client components |
| `ADMIN_SESSION_SECRET` | Long random string used to sign admin session cookies. Generate with `openssl rand -base64 48` |
| `CONTACT_RATE_LIMIT` | Maximum contact form submissions per IP per window (default `5`) |
| `CONTACT_RATE_LIMIT_WINDOW` | Rate-limit window length in seconds (default `3600` = 1 hour) |
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL used for Open Graph and sitemap, e.g. `https://anirudhkurgund.dpdns.org` |

---

## 4. Local Development

```bash
# 1. Clone / navigate to the repo
cd d:/website/v2

# 2. Install dependencies
npm install

# 3. Create your local env file
cp .env.example .env.local
# Open .env.local and fill in real values

# 4. Start the dev server
npm run dev
```

The site will be available at <http://localhost:3000>.

---

## 5. Vercel Deployment

```bash
# First-time login
vercel login

# Deploy to production
vercel --prod
```

In the Vercel dashboard, go to **Settings → Environment Variables** and add
each variable from the table in section 3:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `ADMIN_SESSION_SECRET`
- `CONTACT_RATE_LIMIT`
- `CONTACT_RATE_LIMIT_WINDOW`
- `NEXT_PUBLIC_SITE_URL`

Build configuration in Vercel:

| Setting | Value |
|---|---|
| Framework Preset | Next.js |
| Build Command | `npm run build` |
| Output Directory | `.next` |
| Install Command | `npm install` |
| Node.js Version | 18.x |

---

## 6. Domain

Point `anirudhkurgund.dpdns.org` to Vercel:

1. Add the domain in **Vercel → Settings → Domains**.
2. Update the CNAME record at your DNS provider:
   - **Name / Host**: `anirudhkurgund` (or `@` for apex)
   - **Value / Target**: `cname.vercel-dns.com`
3. Wait for DNS propagation (up to 48 hours; typically minutes).

---

## 7. Post-Deploy Checklist

- [ ] Admin login works at `/admin/login`
- [ ] Contact form submits without errors (check Supabase `contact_messages` table)
- [ ] Sitemap is reachable at `/sitemap.xml`
- [ ] Robots file is reachable at `/robots.txt`
- [ ] No emoji characters visible in any page content
- [ ] `npm run build` exits 0 locally
- [ ] All environment variables are set in Vercel dashboard
- [ ] Supabase schema migration has run successfully
- [ ] Admin user seeded and login tested

---

## 8. Updating Admin Credentials

To change the admin password after initial setup:

1. Edit `scripts/seed-admin.ts` and update the `password` value.
2. Run the seed script with your production env vars:

   ```bash
   # With real SUPABASE_SERVICE_ROLE_KEY set in .env.local
   npm run seed
   ```

   The script upserts the admin record, so it is safe to re-run.
