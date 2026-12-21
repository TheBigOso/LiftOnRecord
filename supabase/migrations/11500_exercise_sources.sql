-- Research links for every exercise (GYM-39.1) and the "Why it works" summary for each one (GYM-58.3, GYM-35).
-- Adds two new tables only; no existing table or row is changed.
--
-- exercise_sources: one row per study, journal article or website about an exercise. The Exercise page shows two
-- lists, "Studies and journals" (kind study) and "Articles and websites" (kind website). A link is shown only after
-- someone opened it and checked it (status live, with the date it was checked). The weekly re-check marks dead links
-- dead_link so they drop out of the app and wait for a replacement.
--
-- exercise_research: one row per exercise with the plain-words summary, the "How close the research is" line, how
-- close the research is (exact exercise, closest movement, or nothing found yet), and whether a kinesiologist or
-- physical therapist has reviewed the summary ("not yet reviewed" until then).
--
-- Rules for both tables: anyone, signed in or not, reads live rows. Only the app team writes, through the service role.
set search_path = public, extensions;

create table public.exercise_sources (
  id uuid primary key default gen_random_uuid(),
  exercise_id text not null references public.exercises (id),
  -- study: peer-reviewed study, journal article, review or position stand. website: article or reputable web page.
  kind text not null check (kind in ('study', 'website')),
  title text not null check (btrim(title) <> ''),
  -- The authors of a study ("Lehman", "Saeterbakken and others"), or the site or publisher of a web page.
  authors_or_site text not null check (btrim(authors_or_site) <> ''),
  -- Null when the page gives no year.
  year smallint check (year between 1800 and 2100),
  -- The journal of a study, or the website a page is on.
  journal_or_website text check (journal_or_website is null or btrim(journal_or_website) <> ''),
  link text not null check (link ~ '^https://[A-Za-z0-9.-]+\.[A-Za-z]{2,}(/\S*)?$'),
  -- One line on what the source says about this exercise. Null until someone has read the source and written it.
  note text check (note is null or (btrim(note) <> '' and length(note) <= 300)),
  -- The last day the link was opened and checked: it loads, it is about this exercise or movement, and it says what
  -- we say it says.
  checked_on date,
  -- unchecked: found, not opened yet. live: checked and shown. dead_link: the weekly re-check found it broken or
  -- moved; hidden until replaced. replaced: a better source took its place. removed: taken out (wrong or not good).
  status text not null default 'unchecked' check (status in ('unchecked', 'live', 'dead_link', 'replaced', 'removed')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- The same link twice on one exercise is refused.
  unique (exercise_id, link),
  -- Nothing goes live without being checked.
  check (status <> 'live' or checked_on is not null)
);
comment on table public.exercise_sources is 'Studies, journal articles and websites about each exercise (GYM-39). Rules: anyone, signed in or not, reads live rows (checked links). Only the service role (the app team) adds, checks, edits and retires rows.';
comment on column public.exercise_sources.kind is 'study (shown under Studies and journals) or website (shown under Articles and websites).';
comment on column public.exercise_sources.status is 'unchecked, live (checked and shown), dead_link (weekly re-check found it broken), replaced, removed. Only live rows are shown.';
create index exercise_sources_shown_idx on public.exercise_sources (exercise_id, kind, sort_order) where status = 'live';
-- The weekly dead-link check reads the oldest checked links first.
create index exercise_sources_recheck_idx on public.exercise_sources (checked_on) where status = 'live';

create table public.exercise_research (
  exercise_id text primary key references public.exercises (id),
  -- The short plain-words "Why it works" summary. Null only when nothing good was found.
  summary text check (summary is null or btrim(summary) <> ''),
  -- exact: a study tested this exact exercise. closest_movement: only the closest movement was studied.
  -- none_found: searched, nothing good found; the app says "No good research found yet".
  match text not null check (match in ('exact', 'closest_movement', 'none_found')),
  -- The "How close the research is" line, word for word as shown.
  how_close text check (how_close is null or btrim(how_close) <> ''),
  -- The movement that was studied instead, when match is closest_movement.
  closest_movement text check (closest_movement is null or btrim(closest_movement) <> ''),
  -- Until a kinesiologist or physical therapist has reviewed the summary it is marked "not yet reviewed".
  review_status text not null default 'not_yet_reviewed' check (review_status in ('not_yet_reviewed', 'reviewed')),
  reviewed_by text check (reviewed_by is null or btrim(reviewed_by) <> ''),
  reviewed_on date,
  -- The day the exercise was last searched for research.
  searched_on date,
  -- draft: not shown. live: shown on the Exercise page.
  status text not null default 'draft' check (status in ('draft', 'live')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- A summary and a how-close line are needed unless nothing was found.
  check (match = 'none_found' or (summary is not null and how_close is not null)),
  check (match <> 'closest_movement' or closest_movement is not null),
  -- "Reviewed" names who reviewed it and when.
  check (review_status <> 'reviewed' or (reviewed_by is not null and reviewed_on is not null))
);
comment on table public.exercise_research is 'The Why it works summary and how-close line for each exercise (GYM-35, GYM-39, GYM-58). Rules: anyone, signed in or not, reads live rows. Only the service role (the app team) writes.';

-- Keeps updated_at current on every change. Runs only as a trigger.
create function public.exercise_research_touch() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;
revoke execute on function public.exercise_research_touch() from public, anon, authenticated;
create trigger exercise_sources_touch before update on public.exercise_sources
  for each row execute function public.exercise_research_touch();
create trigger exercise_research_touch before update on public.exercise_research
  for each row execute function public.exercise_research_touch();

alter table public.exercise_sources enable row level security;
alter table public.exercise_research enable row level security;

-- Anyone, signed in or not, reads checked links and live summaries.
create policy exercise_sources_read_live on public.exercise_sources
  for select to anon, authenticated using (status = 'live');
create policy exercise_research_read_live on public.exercise_research
  for select to anon, authenticated using (status = 'live');
-- No insert, update or delete policy: only the service role (which bypasses row level security) writes.

revoke all on public.exercise_sources, public.exercise_research from anon, authenticated;
grant select on public.exercise_sources, public.exercise_research to anon, authenticated;
grant select, insert, update, delete on public.exercise_sources, public.exercise_research to service_role;
