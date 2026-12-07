<<<<<<< HEAD
# Who's This? — Supabase implementation

A complete Next.js App Router starter for a daily 7-hint person guessing game. Supabase provides Auth, PostgreSQL and image storage. Server routes use the service-role key only after verifying the signed-in user; database functions enforce one progress row per user/game and serialize hint/guess updates.

## 1. Requirements
- Node.js 20.
- A Supabase project.
- npm.

## 2. Install
```bash
npm install
cp .env.example .env.local
npm run dev
```
Fill `.env.local` with the Project URL, anon key and service-role key from Supabase → Project Settings → API. Never expose `SUPABASE_SERVICE_ROLE_KEY` in a `NEXT_PUBLIC_` variable or client component.

## 3. Configure Supabase
1. Open Supabase → SQL Editor and run all of `supabase/schema.sql`.
2. In Authentication → URL Configuration, set Site URL to your deployed URL (for local development `http://localhost:3000`) and add `http://localhost:3000/**` to Redirect URLs.
3. Configure email confirmation according to your preference. The app supports both immediate sessions and confirmation-required signups.
4. In `.env.local`, set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`.

## 4. Create the first admin
1. Sign up through `/signup`.
2. In Supabase → Table Editor → profiles, find that user's row and copy its `id`.
3. Run this in SQL Editor (replace the UUID):
```sql
update public.profiles set role='admin' where id='YOUR_AUTH_USER_UUID';
```
4. Visit `/admin`, create a person, enter exactly seven hints, optionally upload a JPG/PNG/WEBP image (max 5 MB), and activate it for a date.

## 5. Game rules
- A game is available only when `status='active'` and `game_date=current_date` (database timezone).
- A user has one progress row per game.
- Hints unlock in order and cannot be re-locked.
- Score = `max(100, (8 - hints_revealed) * 100)` on a correct guess. Thus an immediate guess after signup scores 800; after 7 hints it scores 100.
- Wrong guesses do not consume an attempt; the player may keep trying. A solved game cannot be scored again.
- Correct answers are never returned to the browser. Guess validation happens in a SECURITY DEFINER PostgreSQL function.

## 6. Deploy
Push the project to GitHub, import it into Vercel, and add the same environment variables in Vercel Project Settings. Set `NEXT_PUBLIC_SITE_URL` to the production URL and update Supabase Auth Site URL / Redirect URLs.

## 7. Important production notes
- Daily rollover is explicitly set to India time (`Asia/Kolkata`) in the frontend date selection and database RPCs. If your audience is in another timezone, update both consistently.
- The archive currently lists past active games; the daily play API is intentionally limited to today's game. Add a dedicated archive play mode if you want replayable old games.
- Accepted answers are stored in `people.accepted_answers` as a text array. The guess function compares the normalized guess against every accepted answer; do not expose answer data to the client.
- Review and tighten profile visibility if you do not want authenticated users to see other players' display names. The leaderboard view should be configured with appropriate grants/RLS for your Supabase version.
- For a production leaderboard, consider a security-invoker view and explicit grants. Never grant client access to `people.accepted_answers`.
- The admin upload route checks admin role server-side. The storage bucket is public for image display; answer/description data remain server-only.

## 8. Main routes
- `/` daily game
- `/signup`, `/login` authentication
- `/leaderboard`, `/archive`, `/profile`
- `/admin` admin game creation
- `/api/game/[id]/hints`, `/hint`, `/guess` server game endpoints
- `/api/admin/game` admin-only creation endpoint
=======
# WhosThis
A game about Guessing a person using hints given.
>>>>>>> 81a5d9b713899fecc4a8b2ee4d50c20d4edfc31c
