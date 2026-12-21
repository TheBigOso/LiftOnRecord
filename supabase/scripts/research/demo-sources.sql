-- "Why it works" for the four demo exercises (GYM-58.3), in the tables from migration 11500 (GYM-39.1).
-- Load after the migrations and the catalog seed (the four exercises must exist):
--   psql "$DATABASE_URL" -X -q -v ON_ERROR_STOP=1 -f supabase/scripts/research/demo-sources.sql
-- Safe to run again: a row that is already there is left as it is (so a later check or edit by the app team is kept).
--
-- Sources and wording: GYM-58 (frontend-tickets.md, including the 2026-12-01 update that gives each exercise its own
-- sources) and the mockup's "Why it works" section (Exercise page). The links were found and opened on 2026-12-01.
-- Only abstracts and summaries were read so far, so each source's one-line note stays empty until GYM-58.1 reads the
-- sources in full, and every summary is "not yet reviewed" until a kinesiologist or physical therapist reviews it (GYM-58.2).

insert into public.exercise_research
  (exercise_id, summary, match, how_close, closest_movement, review_status, searched_on, status)
values
  ('close-grip-dumbbell-press',
   'Pressing with the hands close together asks more of the triceps, while the chest still works. Dumbbells also make the arms steady the weight, so the stabilizing muscles work harder than with a bar.',
   'closest_movement',
   'These studies used a barbell bench press and a dumbbell chest press, the closest movements studied. None tested this exact exercise.',
   'barbell bench press at different grip widths, and the dumbbell chest press',
   'not_yet_reviewed', '2026-12-01', 'live'),
  ('dumbbell-floor-fly',
   'A fly works the chest and the front of the shoulder through a wide arc, with very little help from the triceps, and it works the biceps more than a press does. A press still works the chest for more of each rep, so a fly is a good addition to a press, not a replacement.',
   'closest_movement',
   'The studies used a dumbbell fly on a bench. The floor version stops the arms sooner, and no study of it was found yet.',
   'dumbbell fly on a bench',
   'not_yet_reviewed', '2026-12-01', 'live'),
  ('dumbbell-gorilla-row',
   'A gorilla row is a bent-over row done one arm at a time while the other side braces. Rowing one arm at a time changes how the core has to work compared with rowing both arms together, and it trains each side of the back on its own.',
   'closest_movement',
   'No study of the gorilla row itself was found yet. The study compared one-arm and two-arm bent-over rows, the closest movement.',
   'one-arm and two-arm bent-over rows',
   'not_yet_reviewed', '2026-12-01', 'live'),
  ('dumbbell-pendlay-row',
   'Bent-over rows work the back from top to bottom at the same time. In one comparison of eight back exercises, the bent-over row was the best single choice. They also load the lower back more than other rows, so a flat back matters.',
   'closest_movement',
   'No study of the Pendlay row itself was found yet. These sources tested the standing bent-over row, the closest movement.',
   'standing bent-over row',
   'not_yet_reviewed', '2026-12-01', 'live')
on conflict (exercise_id) do nothing;

insert into public.exercise_sources
  (exercise_id, kind, title, authors_or_site, year, journal_or_website, link, checked_on, status, sort_order)
values
  -- Close-grip dumbbell press
  ('close-grip-dumbbell-press', 'study',
   'The influence of grip width and forearm pronation/supination on upper-body myoelectric activity during the flat bench press',
   'Lehman', 2005, 'Journal of Strength and Conditioning Research',
   'https://pubmed.ncbi.nlm.nih.gov/16095407/', '2026-12-01', 'live', 1),
  ('close-grip-dumbbell-press', 'study',
   'A comparison of muscle activity and 1-RM strength of three chest-press exercises with different stability requirements',
   'Saeterbakken and others', 2011, 'Journal of Sports Sciences',
   'https://read.qxmd.com/read/21225489/a-comparison-of-muscle-activity-and-1-rm-strength-of-three-chest-press-exercises-with-different-stability-requirements',
   '2026-12-01', 'live', 2),
  ('close-grip-dumbbell-press', 'website',
   'ACE-Sponsored Research: Top 3 Most Effective Chest Exercises',
   'American Council on Exercise', 2012, 'acefitness.org',
   'https://www.acefitness.org/certifiednewsarticle/2884/ace-sponsored-research-top-3-most-effective-chest-exercises/',
   '2026-12-01', 'live', 3),
  -- Dumbbell floor fly
  ('dumbbell-floor-fly', 'study',
   'A Comparison of Muscle Activation between Barbell Bench Press and Dumbbell Flyes in Resistance-Trained Males',
   'Solstad and others', 2020, 'Journal of Sports Science and Medicine',
   'https://pubmed.ncbi.nlm.nih.gov/33239937/', '2026-12-01', 'live', 1),
  ('dumbbell-floor-fly', 'study',
   'Electromyographic activity of the pectoralis major and anterior deltoid muscles during three upper-body lifts',
   'Welsch, Bird and Mayhew', 2005, 'Journal of Strength and Conditioning Research',
   'https://www.bisp-surf.de/Record/PU201204002593', '2026-12-01', 'live', 2),
  ('dumbbell-floor-fly', 'website',
   'Lying Chest Fly',
   'American Council on Exercise', null, 'acefitness.org',
   'https://www.acefitness.org/exercise-library-details/8/21/', '2026-12-01', 'live', 3),
  ('dumbbell-floor-fly', 'website',
   'Dumbbell chest fly: how to do it, benefits and safety',
   'Healthline', null, 'healthline.com',
   'https://www.healthline.com/health/exercise-fitness/dumbbell-chest-fly', '2026-12-01', 'live', 4),
  -- Dumbbell gorilla row
  ('dumbbell-gorilla-row', 'study',
   'The Effect of Performing Bi- and Unilateral Row Exercises on Core Muscle Activation',
   'Saeterbakken and others', 2015, 'International Journal of Sports Medicine',
   'https://www.thieme-connect.com/products/ejournals/pdf/10.1055/s-0034-1398646.pdf', '2026-12-01', 'live', 1),
  ('dumbbell-gorilla-row', 'website',
   'Three Awesome Row Exercise Variations',
   'National Academy of Sports Medicine', 2015, 'blog.nasm.org',
   'https://blog.nasm.org/three-awesome-row-exercise-variations', '2026-12-01', 'live', 2),
  -- A gym chain's guide, the weakest source here (GYM-58): replace it if a better page about the gorilla row is found.
  ('dumbbell-gorilla-row', 'website',
   'Gorilla rows: how to do them and muscles worked',
   'PureGym', null, 'puregym.com',
   'https://puregym.com/exercises/back/rows/gorilla-rows', '2026-12-01', 'live', 3),
  -- Dumbbell Pendlay row
  ('dumbbell-pendlay-row', 'study',
   'Comparison of different rowing exercises: trunk muscle activation and lumbar spine motion, load, and stiffness',
   'Fenwick, Brown and McGill', 2009, 'Journal of Strength and Conditioning Research',
   'https://pubmed.ncbi.nlm.nih.gov/19197209/', '2026-12-01', 'live', 1),
  ('dumbbell-pendlay-row', 'website',
   'ACE-Sponsored Research: What Is the Best Back Exercise?',
   'American Council on Exercise', 2018, 'acefitness.org',
   'https://www.acefitness.org/continuing-education/certified/april-2018/6959/ace-sponsored-research-what-is-the-best-back-exercise/',
   '2026-12-01', 'live', 2)
on conflict (exercise_id, link) do nothing;
