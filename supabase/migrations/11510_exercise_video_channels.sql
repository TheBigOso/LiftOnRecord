-- Two different YouTube channels per exercise (GYM-56.3). Adds a check only; no existing table or row is changed.
--
-- GYM-56 asks that each exercise shows at least two videos from two different channels, "or is on the needs a second
-- video list". The video table (exercise_youtube_videos, migration 3020) already stores each video's YouTube id
-- (youtube_id) and thumbnail link (thumbnail_url), the other half of GYM-56.3.
--
-- exercise_video_channel_check lists every exercise in the library that has at least one approved video, with how
-- many approved videos and how many different channels it has, and whether it still needs something:
--   ok                     two or more approved videos from two or more different channels
--   needs_a_second_video   only one channel so far (one video, or several from the same channel)
--   needs_channel_names    an approved video has no channel name, so the channels cannot be counted yet
-- The app team reads it (service role) to see which exercises need a second creator; it is not for the app.
-- Channel names are compared loosely, so "HybridFitness", "Hybrid Fitness" and " hybridfitness " count as one.
set search_path = public, extensions;

-- A channel name reduced for comparing: lower case, letters and digits only. Null for a missing or empty name.
create function public.youtube_channel_key(channel text) returns text
language sql immutable parallel safe set search_path = '' as $$
  select nullif(regexp_replace(lower(coalesce(channel, '')), '[^[:alnum:]]+', '', 'g'), '')
$$;
revoke execute on function public.youtube_channel_key(text) from public, anon, authenticated;
grant execute on function public.youtube_channel_key(text) to service_role;

create view public.exercise_video_channel_check with (security_invoker = true) as
  with shown as (
    select v.exercise_id, public.youtube_channel_key(v.channel) as channel_key
      from public.exercise_youtube_videos v
      join public.exercises e on e.id = v.exercise_id and e.removed_at is null
     where v.status = 'approved'
  ), counted as (
    select exercise_id,
           count(*)::int as approved_videos,
           count(distinct channel_key)::int as channels,
           count(*) filter (where channel_key is null)::int as videos_without_channel
      from shown
     group by exercise_id
  )
  select exercise_id, approved_videos, channels, videos_without_channel,
         case when channels >= 2 then 'ok'
              when videos_without_channel > 0 then 'needs_channel_names'
              else 'needs_a_second_video' end as status
    from counted;
comment on view public.exercise_video_channel_check is 'GYM-56: each exercise with approved videos, the number of different channels, and status ok, needs_a_second_video or needs_channel_names. Service role (the app team) only.';

revoke all on public.exercise_video_channel_check from public, anon, authenticated;
grant select on public.exercise_video_channel_check to service_role;
