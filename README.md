# Banterfolio (BCreator)

Vibe marketing platform for cohort builder-creators — public showcase + Studio MVP.

Banterfolio showcases builder creators who use AI and coding to ship solution-focused apps.

**Production:** https://banterfolio.vercel.app/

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
| Backend | Supabase (auth, Postgres, public showcase sync) |
| AI | OpenAI API via `/api/captions` (template fallback without a key) |
| Hosting | Vercel — https://banterfolio.vercel.app/ |

### Surfaces

- `/` — cohort dashboard (weekly sprint story)
- `/profiles` — creator profile builder with save progress + cloud sync
- `/explore`, `/captions`, `/scheduler` — projects, AI captions, post scheduler
- `/settings` — theme, focus music, meme popups, preferences
- `/login`, `/signup`, `/studio` — auth + Studio workspace

### Recent updates

- Showcase profiles sync to Supabase (`showcase_profiles`) so saves can appear on mobile/other browsers
- Coding memes appear every **3 minutes**, stay **20 seconds**, then auto-hide
- Site-wide focus music at reduced volume across routes

### Deferred

Engagement dashboard, team comments, full asset library, live social scheduling APIs.

## Run

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Supabase setup

1. Create a project and copy URL + anon key into `.env.local` **and** Vercel env vars.
2. Run `supabase/schema.sql` (or at least `supabase/showcase-profiles.sql`) in the SQL editor.
3. Optional: private Storage bucket `brand-assets` for videos/covers beyond data URLs.

Without Supabase env on Vercel, profiles stay browser-local and will not show on another phone/device.

## OpenAI setup

Set `OPENAI_API_KEY` in `.env.local` / Vercel. Without it, captions still generate from local templates so demos work.
