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

- `/` — public cohort dashboard (3-week sprint story + PM status)
- `/profiles`, `/explore`, `/partners` — **server-rendered** roster from Supabase (`showcase_profiles`)
- `/api/showcase-profiles` — JSON health check for peer review (count + source)
- `/demo` — reviewer Studio tour without signup
- `/studio/*` — cohort Studio (edit profiles, interest, captions, calendar)

### Recent updates

- Cohort profiles seeded from `rogerSuperBuilderAlpha/hult-cohort-program/submissions`
- Showcase sync via Supabase (`showcase_profiles`) for cross-device viewing
- Studio interest inbox for partner intros + contact notes
- Focus music skips track intros (`startSeconds`) and plays site-wide at low volume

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
