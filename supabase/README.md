# Leaderboard database (Supabase)

The leaderboard keeps its scores in a free Supabase project. The game works without it: until it's
set up, the leaderboard says it isn't available and the game doesn't offer to submit scores.

## Setting it up

1. **Create the project.** Sign in at [supabase.com](https://supabase.com), choose **New project**,
   and pick a name, a database password (you won't need it for the game) and a region near your players.
2. **Create the table.** In the project, open **SQL Editor**, choose **New query**, paste all of
   [`schema.sql`](schema.sql) and choose **Run**. It's safe to run again later, and running it
   again is also how an existing project picks up changes to the table (like new columns).
3. **Copy the address and key.** Under **Project Settings → API Keys** (or **Connect**), copy the
   **Project URL** and the **publishable** key (`sb_publishable_…`). Never use the secret key
   (`sb_secret_…`) here: it bypasses the table's rules.
4. **Local development.** Copy `.env.example` to `.env.local` and fill in both values.
   `.env.local` isn't committed. Restart `yarn dev` afterwards.
5. **The live site.** On GitHub, open the repository's **Settings → Secrets and variables → Actions →
   Variables** and add two repository variables:
   - `SUPABASE_URL`: the Project URL
   - `SUPABASE_PUBLISHABLE_KEY`: the publishable key

   Then push, or run the deploy workflow from the **Actions** tab, so the site is rebuilt with them.

## Keeping it awake

Supabase pauses a free project after about a week with no requests. The
**Keep the leaderboard database awake** workflow (`.github/workflows/keep-supabase-awake.yml`) reads
one row every third day, using the same two variables. GitHub turns off scheduled workflows in a
repository with no commits for 60 days. If that happens, re-enable it from the **Actions** tab.

## What the rules allow

Anyone can read scores and add a new one. Nobody can change or delete a score through the app; do
that in the dashboard's **Table Editor**. A new score is rejected unless it's something the game can
produce: a name of 2 to 50 characters, a uniqueness score from 0 to 100, 9 completed cells, and up
to 9 legendary and rare picks. The database sets each score's id and time itself.

Because the key is public, someone determined could still post a plausible fake score from their
browser. Stopping that would need a server that checks the answers.
