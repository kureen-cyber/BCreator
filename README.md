# Banterfolio (BCreator)

Vibe marketing platform for cohort builder-creators — public showcase + Studio MVP.

**Brand (locked):** Palette C *Proof & Pulse* + Logo 2 (`</>` mark)

| Token | Hex |
|-------|-----|
| Navy ink | `#0B1F2A` |
| Porcelain | `#F7F9FB` |
| Proof cyan | `#2EC4B6` |
| Pulse coral | `#E85D4C` |
| Steel | `#6B7C8A` |

## Architecture (MVP)

| Layer | Choice |
|-------|--------|
| Frontend | Next.js + Tailwind (this repo) |
| Backend | Supabase (auth, Postgres, storage) — optional local mode until configured |
| AI | OpenAI API via `/api/captions` (template fallback without a key) |
| Hosting | Vercel |

### Surfaces

- `/` — public multi-profile showcase (existing localStorage profiles)
- `/login`, `/signup` — auth (Supabase) or local Studio session
- `/studio` — authenticated workspace
  - `/studio/brand` — brand profile + project cards
  - `/studio/captions` — AI caption generator
  - `/studio/calendar` — draft content calendar (dates, not live publish)

### Deferred

Engagement dashboard, team comments, full asset library, live social scheduling APIs.

## Run

```bash
npm install
cp .env.example .env.local   # optional — leave empty for local Studio mode
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Use **Studio** in the header, then enter with local mode or Supabase credentials.

## Supabase setup

1. Create a project and copy URL + anon key into `.env.local`.
2. Run `supabase/schema.sql` in the SQL editor.
3. Create a private Storage bucket `brand-assets` when you move videos/covers off data URLs.

## OpenAI setup

Set `OPENAI_API_KEY` in `.env.local`. Without it, captions still generate from local templates so demos work.
