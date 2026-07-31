# Banterfolio (BCreator)

Vibe marketing platform for cohort builder-creators — public showcase + Studio MVP.

Banterfolio showcases builder creators who use AI and coding to ship solution-focused apps.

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

- `/` — cohort dashboard (weekly sprint story)
- `/profiles` — creator profile builder with save progress
- `/explore`, `/captions`, `/scheduler` — projects, AI captions, post scheduler
- `/settings` — theme, focus music, preferences
- `/login`, `/signup`, `/studio` — auth + Studio workspace

### Deferred

Engagement dashboard, team comments, full asset library, live social scheduling APIs.

## Run

```bash
npm install
cp .env.example .env.local   # optional — leave empty for local Studio mode
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Supabase setup

1. Create a project and copy URL + anon key into `.env.local`.
2. Run `supabase/schema.sql` in the SQL editor.
3. Create a private Storage bucket `brand-assets` when you move videos/covers off data URLs.

## OpenAI setup

Set `OPENAI_API_KEY` in `.env.local`. Without it, captions still generate from local templates so demos work.
