-- The leaderboard's table and its rules. Run once in a new Supabase project:
-- Dashboard -> SQL Editor -> New query -> paste all of this -> Run.
-- It can be run again safely: nothing is created twice and no scores are lost.

create table if not exists public.leaderboard_scores (
  id uuid primary key default gen_random_uuid(),
  player_name text not null,
  uniqueness_score integer not null,
  puzzle_id bigint not null,          -- the daily seed (e.g. 20261214) or, for a random puzzle, a timestamp
  completed_cells integer not null,
  legendary_count integer not null default 0,
  rare_count integer not null default 0,
  created_at timestamptz not null default now()
);

-- Values the game can actually produce. The app's public key can add rows from any browser,
-- so these keep out impossible scores (they can't stop a plausible fake one).
alter table public.leaderboard_scores
  drop constraint if exists leaderboard_scores_sensible;
alter table public.leaderboard_scores
  add constraint leaderboard_scores_sensible check (
    char_length(btrim(player_name)) between 2 and 50
    and uniqueness_score between 0 and 100
    and completed_cells = 9
    and legendary_count between 0 and 9
    and rare_count between 0 and 9
    and legendary_count + rare_count <= 9
  );

-- The leaderboard asks for the best scores, all time or since a date
create index if not exists leaderboard_scores_best
  on public.leaderboard_scores (uniqueness_score desc, created_at desc);

-- Row level security: with it on, the public key can only do what a policy below allows.
-- Anyone can read scores and add one; nobody can change or delete them (do that from the dashboard).
alter table public.leaderboard_scores enable row level security;

drop policy if exists "Anyone can read scores" on public.leaderboard_scores;
create policy "Anyone can read scores"
  on public.leaderboard_scores for select
  to anon, authenticated
  using (true);

drop policy if exists "Anyone can add a score" on public.leaderboard_scores;
create policy "Anyone can add a score"
  on public.leaderboard_scores for insert
  to anon, authenticated
  with check (true);  -- the check constraint above does the validating

-- The id and the time come from the database, not from the browser
revoke insert on public.leaderboard_scores from anon, authenticated;
grant insert (player_name, uniqueness_score, puzzle_id, completed_cells, legendary_count, rare_count)
  on public.leaderboard_scores to anon, authenticated;
grant select on public.leaderboard_scores to anon, authenticated;
