# Lens — AI risk analysis for active investors

Paste your portfolio, get a 200-word risk analysis from a senior PM voice. Free, no signup, 30 seconds.

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Set environment variables

Create a `.env.local` file in the project root:

```
ANTHROPIC_API_KEY=your_api_key_here

# Supabase (for waitlist persistence — optional in dev, required in prod)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

### 3. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Supabase setup (waitlist persistence)

### 1. Create a Supabase project

Go to [supabase.com](https://supabase.com) → New project. Free tier is fine.

### 2. Get your keys

In your Supabase project: **Settings → API**

- **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
- **anon / public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- **service_role key** (secret) → `SUPABASE_SERVICE_ROLE_KEY`

### 3. Create the waitlist table

In your Supabase project: **SQL Editor → New query**, paste and run:

```sql
CREATE TABLE waitlist (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  source text,
  created_at timestamptz DEFAULT now()
);
```

### 4. Verify it's working

Start the app and submit a test email in the waitlist form. Then check:
**Supabase dashboard → Table Editor → waitlist** — the row should appear.

Or query it directly in SQL Editor:
```sql
SELECT * FROM waitlist ORDER BY created_at DESC;
```

### Note on dev without Supabase

If `NEXT_PUBLIC_SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` are not set, the waitlist endpoint logs a warning and returns `success: true` without persisting. The analysis pipeline is unaffected.

---

## Test portfolios

**Mixed (stock + ETF):**
```
100 shares NVDA at $450 cost basis
50 shares AAPL at $180
200 shares VOO at $420
75 shares TSLA at $200
30 shares META at $300
```

**Pure ETF (tests ETF beta lookup):**
```
50 shares VTI at $240
50 shares BND at $75
20 shares VXUS at $58
```

**Single position:**
```
500 shares NVDA at $400
```

---

## Deploy to Vercel

1. Push to GitHub
2. Import the repo at [vercel.com](https://vercel.com)
3. Add all environment variables in the Vercel project settings
4. Deploy

---

## Environment variables

| Variable | Required | Description |
|---|---|---|
| `ANTHROPIC_API_KEY` | Yes | Anthropic API key for Claude |
| `NEXT_PUBLIC_SUPABASE_URL` | For waitlist | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | For waitlist | Supabase anon/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | For waitlist | Supabase service role key (keep secret) |
