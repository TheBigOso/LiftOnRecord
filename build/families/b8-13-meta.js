// b8-13 meta generator: `node build/families/b8-13-meta.js [id ...]` writes build/meta/<id>.json for the package from the
// closest existing meta (b7-12.js derive: model meta + the fields that differ). movement reference pages are a movement reference
// only (the host is refused here): title and product number come from the listing URL.
const fs = require('fs');
const path = require('path');
const { derive } = require('./b7-12');
const STOP = 'Stop if sharp pain, numbness, tingling or giving-way occurs.';
const ILLU = 'Muscle glow colours and activation curves are illustrative, not measured EMG.';
const both = (...ids) => ids.flatMap((m) => (m === 'core' ? ['core'] : [`${m}_r`, `${m}_l`]));
const cues = (...t) => t.map(([phase, text], i) => ({ id: `c${i + 1}`, phase, text }));
const mis = (...t) => t.map(([mistake, fix], i) => ({ id: `m${i + 1}`, mistake, fix }));
const kin = (measure, norm, sources = []) => ({ measure, setup: '', peak: '', norm, sources });

const PRESS_MUS = { target: both('pec'), synergist: both('ant_deltoid', 'triceps'), stabilizer: [...both('serratus', 'rhomboids_midtrap', 'biceps', 'forearm_flexors'), 'core'] };
const RACKED = ['Press with a spotter, or in a rack with the safety arms set just below the chest.', 'Move the bar over the shoulders before lowering and back over the hooks before re-racking.'];
const OLY_SAFE = (extra = []) => ({ cautions: ['Learn the lift with a coach and an empty bar or a light technique bar first.', 'Use bumper plates and a clear platform; if a rep goes wrong, push the bar away and step back.', ...extra, STOP, ILLU], modify: ['Lower back or hip discomfort: start from higher blocks or the hang and keep the load light.'], regressions: ['Hang clean or hang snatch from above the knees.', 'Clean or snatch pull without the catch.'], progressions: ['Small load jumps once every rep is fast and the bar stays close.', 'Move from blocks to the floor.'] });

const SPECS = {
  /* ---------------- lying barbell presses ---------------- */
  'barbell-bench-press-with-1-board': ['barbell-feet-flat-bench-press', {
    url: '', name: 'Barbell Bench Press with 1 board',
    aliases: ['1-board press', 'One-board bench press', 'Board press (one board)'],
    equipment: ['Barbell', 'Flat bench', 'Bench-press stands', 'Board (one 2x6, about 4 cm thick)'], difficulty: 'Intermediate',
    dropKin: ['Knee flexion'], addKin: kin('Board', 'A single 2x6 board (about 4 cm) on the sternum shortens the range by a few centimetres and overloads the top half of the press (powerlifting coaching)'),
    cues: cues(['setup', 'Lie on the bench with a single board flat on the sternum (held by a partner or banded to the bar), feet planted, shoulder blades back and down; overhand grip about 1.5 times shoulder width.'],
      ['lower', 'Lower the bar under control to the board, elbows about 45-60 degrees from the trunk.'], ['bottom', 'Touch the board lightly and pause for a moment; stay tight, do not relax onto it.'],
      ['press', 'Press back up over the shoulders, hips on the bench.'], ['reset', 'Arms straight, re-brace and go again.']),
    mistakes: mis(['Crashing the bar onto the board', 'Lower under control and touch the board softly.'], ['Relaxing at the board', 'Keep the upper back and legs tight through the pause.'], ['Elbows flaring straight out', 'Keep the elbows about 45-60 degrees from the trunk.'], ['Hips lifting off the bench', 'Keep the glutes on the bench.']),
    safety: { cautions: [...RACKED, 'Hold or band the board so it cannot slide off the chest.', STOP, ILLU], modify: ['Shoulder discomfort: use more boards (a shorter range).'], regressions: ['Barbell floor press.', 'Dumbbell bench press.'], progressions: ['Heavier bar than the full-range press, in small steps.', 'Full-range bench press.'] },
    muscles: { target: both('pec', 'triceps'), synergist: both('ant_deltoid'), stabilizer: PRESS_MUS.stabilizer },
  }],
  'barbell-reverse-grip-bench-press': ['barbell-feet-flat-bench-press', {
    url: '', name: 'Barbell Reverse Grip Bench Press',
    aliases: ['Reverse-grip bench press', 'Underhand bench press', 'Supinated-grip bench press'], difficulty: 'Advanced',
    dropKin: ['Knee flexion'], addKin: kin('Hand orientation', 'Underhand (supinated) grip with the palms toward the face; the elbows stay closer to the trunk than in the overhand press (Lehman 2005 found more clavicular pectoralis activity with the reverse grip)'),
    cues: cues(['setup', 'Lie on the bench, feet planted, shoulder blades back and down; underhand grip (palms toward your face) a little wider than the shoulders. Unrack with a spotter.'],
      ['lower', 'Lower the bar to the lower chest with the elbows tucked close to the sides.'], ['bottom', 'Touch lightly without bouncing; wrists stacked over the elbows.'],
      ['press', 'Press up and slightly back over the shoulders.'], ['reset', 'Arms straight, grip tight, re-brace.']),
    mistakes: mis(['Wrists bending far back', 'Keep the bar low in the palm over the forearm bones.'], ['Elbows flaring out', 'Tuck the elbows close to the trunk.'], ['Loose thumb wrap', 'Wrap the thumbs; the bar can roll out of an underhand grip.'], ['Bouncing off the chest', 'Lower under control and touch lightly.']),
    safety: { cautions: [...RACKED, 'Always use a spotter for the unrack and re-rack: the underhand grip is less secure.', STOP, ILLU], modify: ['Wrist or elbow discomfort: lighter load, or go back to the overhand grip.'], regressions: ['Dumbbell bench press with the palms toward the face.', 'Barbell bench press.'], progressions: ['Heavier bar in small steps.', 'Pause on the chest.'] },
    muscles: PRESS_MUS, kinNorm: { 'Grip width': 'A little wider than the shoulders for the reverse grip (common coaching)' },
  }],
  'barbell-wide-bench-press': ['barbell-feet-flat-bench-press', {
    url: '', name: 'Barbell Wide Bench Press',
    aliases: ['Wide-grip bench press', 'Wide-grip barbell bench press', 'Wide bench'], difficulty: 'Intermediate',
    dropKin: ['Knee flexion'], kinNorm: { 'Grip width': 'About twice shoulder width for a wide grip; wider grips shorten the bar travel and load the chest more than the triceps (Saeterbakken 2021)' },
    cues: cues(['setup', 'Lie on the bench, feet planted, shoulder blades back and down; overhand grip about twice shoulder width (index fingers near the rings or wider).'],
      ['lower', 'Lower the bar to the mid chest; the forearms stay vertical, so the elbows open out wider than in a normal bench.'], ['bottom', 'Touch lightly without bouncing.'],
      ['press', 'Press back up over the shoulders.'], ['reset', 'Arms straight, re-brace and go again.']),
    mistakes: mis(['Grip so wide the forearms slant in', 'Set the grip so the forearms are vertical at the bottom.'], ['Bouncing off the chest', 'Lower under control and touch lightly.'], ['Shoulders rolling forward', 'Keep the shoulder blades pinched back and down.'], ['Hips lifting', 'Keep the glutes on the bench.']),
    safety: { cautions: [...RACKED, 'The wide grip stresses the front of the shoulder: stop short of pain and keep the load moderate.', STOP, ILLU], modify: ['Shoulder discomfort: bring the grip in to the standard width.'], regressions: ['Barbell bench press.', 'Push-up with the hands wide.'], progressions: ['Heavier bar in small steps.', 'Pause on the chest.'] },
    muscles: PRESS_MUS,
  }],
  'barbell-guillotine-bench-press': ['barbell-feet-flat-bench-press', {
    url: '', name: 'Barbell Guillotine Bench Press',
    aliases: ['Guillotine press', 'Neck press', 'Bench press to the neck'], difficulty: 'Advanced',
    dropKin: ['Knee flexion'], kinNorm: { 'Grip width': 'Wide overhand grip, about twice shoulder width (classic Vince Gironda neck press)', 'Bar path': 'Bar lowers toward the base of the neck with the elbows out to the sides, a few centimetres above the throat, then presses straight back up (bodybuilding coaching)' },
    cues: cues(['setup', 'Lie on the bench, feet planted; wide overhand grip about twice shoulder width. Use light weight and a spotter.'],
      ['lower', 'Lower the bar slowly toward the base of the neck, elbows flared out to the sides, upper arms about in line with the shoulders.'], ['bottom', 'Stop a few centimetres above the neck; never rest the bar on the throat.'],
      ['press', 'Press straight back up over the shoulders.'], ['reset', 'Arms straight, re-brace.']),
    mistakes: mis(['Going heavy', 'Keep the load light: the bar path is over the neck.'], ['Touching the neck', 'Stop a few centimetres above the throat.'], ['Lifting the head', 'Keep the head down on the bench.'], ['Fast, uncontrolled lowering', 'Take 2-3 s on the way down.']),
    safety: { cautions: ['Always use a spotter and a rack with the safety arms set just above the neck; never train this alone.', 'Keep the load light; the elbows-out path stresses the front of the shoulder.', STOP, ILLU], modify: ['Any shoulder discomfort: switch to the regular or wide-grip bench press.'], regressions: ['Barbell wide bench press.', 'Dumbbell fly.'], progressions: ['Slower lowering and a short pause above the neck (no extra load).'] },
    muscles: { target: both('pec'), synergist: both('ant_deltoid', 'triceps'), stabilizer: PRESS_MUS.stabilizer },
  }],
  'barbell-incline-wide-reverse-grip-bench-press': ['barbell-incline-reverse-grip-press', {
    url: '', name: 'Barbell Incline Wide Reverse Grip Bench Press',
    aliases: ['Incline wide reverse-grip press', 'Wide underhand incline bench press', 'Incline wide supinated press'], difficulty: 'Advanced',
    kinNorm: { Grip: 'Underhand grip well outside the shoulders (about 1.7 times shoulder width); the wide reverse grip lets the elbows travel a little further out than the close reverse grip (common coaching)', 'Elbow tuck': 'Elbows about 30-40 degrees from the trunk with the wide underhand grip (common coaching)' },
    cues: cues(['setup', 'Set the bench to about 30 degrees. Lie back, feet planted, shoulder blades back and down; underhand grip well outside the shoulders, palms toward your face. Unrack with a spotter.'],
      ['lower', 'Lower the bar to the upper-lower chest line with the elbows about 30-40 degrees out from the trunk.'], ['bottom', 'Touch lightly without bouncing.'],
      ['press', 'Press back up over the shoulders.'], ['reset', 'Arms straight, grip tight, re-brace.']),
    mistakes: mis(['Wrists bending far back', 'Keep the bar low in the palm over the forearm bones.'], ['Elbows flaring straight out', 'Keep them about 30-40 degrees from the trunk.'], ['Loose thumb wrap', 'Wrap the thumbs: the underhand grip is less secure.'], ['Lifting the hips', 'Keep the glutes on the seat.']),
  }],
  'barbell-pause-incline-bench-press': ['barbell-incline-reverse-grip-press', {
    url: '', name: 'Barbell Pause Incline Bench Press',
    aliases: ['Paused incline bench press', 'Incline bench press with a pause', 'Incline pause press'], difficulty: 'Intermediate',
    kinNorm: { Grip: 'Overhand grip about 1.5 times shoulder width (common coaching)', 'Elbow tuck': 'Elbows about 45-60 degrees from the trunk at the bottom (common coaching)', Tempo: 'Controlled lowering, a dead stop of about 2 s on the chest with no sinking, then an explosive press (powerlifting pause-bench coaching)' },
    retime: { setup: [0, 0.8], lower: [0.8, 2.6], bottom: [2.6, 4.6], press: [4.6, 5.8], reset: [5.8, 6.5] },
    labels: { bottom: 'Pause on the chest (about 2 s)' },
    cues: cues(['setup', 'Set the bench to about 30 degrees. Lie back, feet planted, shoulder blades back and down; overhand grip about 1.5 times shoulder width.'],
      ['lower', 'Lower the bar under control to the upper chest, elbows about 45-60 degrees from the trunk.'], ['bottom', 'Pause motionless on the chest for about two seconds; stay tight, do not let the bar sink.'],
      ['press', 'Press explosively back up over the shoulders.'], ['reset', 'Arms straight, re-brace and go again.']),
    mistakes: mis(['Bouncing instead of pausing', 'Count a full two seconds with the bar still.'], ['Relaxing in the pause', 'Keep the upper back, glutes and legs tight.'], ['Hips lifting to press', 'Keep the glutes on the seat.'], ['Elbows flaring out', 'Keep them about 45-60 degrees from the trunk.']),
    safety: { cautions: [...RACKED, STOP, ILLU], modify: ['Shoulder discomfort: lower the bench angle or shorten the pause.'], regressions: ['Barbell incline bench press without the pause.', 'Dumbbell incline press.'], progressions: ['Longer pause (3 s).', 'Heavier bar in small steps.'] },
    muscles: PRESS_MUS,
    // the base is the reverse-grip incline press: reword its underhand-grip text for the overhand grip and the 2 s pause
    post: (m) => {
      const e = m.exercise;
      e.breathing.cadence = 'About 2 s down, a 2 s pause on the chest, about 1.2 s up';
      e.prescription.tempo = '2-2-1-0';
      e.prescription.load = e.prescription.load.replace('the underhand grip is harder to control.', 'the pause removes the bounce.');
      const fix = [['the incline and the underhand grip shift work', 'the incline shifts work'], ['Assist at the shoulder with the forearms supinated and help control the descent.', 'Steady the elbows and help control the descent.'], ['in the underhand grip', 'in the overhand grip']];
      for (const k of Object.keys(e.muscleNotes)) for (const [a, b] of fix) e.muscleNotes[k] = e.muscleNotes[k].replace(a, b);
      for (const k of e.kinematics) if (k.measure === 'Bar path') k.norm = k.norm.replace('From the lower chest', 'From the upper chest');
      if (/underhand|supinat/i.test(JSON.stringify(e))) throw new Error('barbell-pause-incline-bench-press: underhand text left');
    },
  }],
  'barbell-reverse-grip-decline-bench-press': ['smith-decline-bench-press', {
    url: '', name: 'Barbell Reverse Grip Decline Bench Press',
    aliases: ['Reverse-grip decline bench press', 'Underhand decline press', 'Decline supinated bench press'], difficulty: 'Advanced',
    equipment: ['Barbell', 'Decline bench with leg roller', 'Bench-press stands'],
    kinNorm: { 'Grip width': 'Underhand grip a little wider than the shoulders (common coaching)', 'Elbow flare': 'Elbows tucked about 20-30 degrees from the trunk with the underhand grip (common coaching)', 'Bar path': 'Bar lowers to the lower chest and returns over the shoulders (common coaching)' },
    cues: cues(['setup', 'Hook the feet under the roller of a decline bench and lie back, head at the low end. Underhand grip (palms toward your face) a little wider than the shoulders. Unrack with a spotter.'],
      ['lower', 'Lower the bar to the lower chest with the elbows tucked close to the sides.'], ['bottom', 'Touch lightly; wrists stacked over the elbows.'],
      ['press', 'Press back up over the shoulders.'], ['reset', 'Arms straight, grip tight, re-brace.']),
    mistakes: mis(['Wrists bending far back', 'Keep the bar low in the palm over the forearm bones.'], ['Elbows flaring out', 'Tuck the elbows close to the trunk.'], ['Loose thumb wrap', 'Wrap the thumbs: the underhand grip is less secure.'], ['Bouncing off the chest', 'Lower under control and touch lightly.']),
    safety: { cautions: [...RACKED, 'Always use a spotter on a decline bench; the head-down position makes a missed rep hard to bail out of.', STOP, ILLU], modify: ['Wrist or elbow discomfort: go back to the overhand grip.'], regressions: ['Barbell decline bench press (overhand).', 'Dumbbell decline press.'], progressions: ['Heavier bar in small steps.', 'Pause on the chest.'] },
    muscles: PRESS_MUS,
  }],
  /* ---------------- deadlift and squat ---------------- */
  'barbell-clean-deadlift': ['barbell-sumo-deadlift-from-blocks', {
    url: '', name: 'Barbell Clean Deadlift',
    aliases: ['Clean-grip deadlift', 'Clean deadlift', 'Clean first-pull deadlift'], difficulty: 'Intermediate',
    muscles: { target: both('glute_max', 'hamstrings', 'quads'), synergist: both('spinal_extensors', 'adductors'), stabilizer: [...both('lats', 'upper_traps', 'rhomboids_midtrap', 'forearm_flexors'), 'core'] },
    equipment: ['Barbell', 'Bumper plates'], bodyPart: 'Thighs', secondaryBodyParts: ['Hips', 'Lower back', 'Upper back'],
    dropKin: ['Block height'], kinNorm: { Stance: 'Feet about hip width, toes out a little; clean grip just outside the legs (weightlifting coaching)', 'Hip flexion': 'Hips start lower than in a conventional deadlift, shoulders over or slightly in front of the bar, chest up (clean start position; weightlifting coaching)' },
    cues: cues(['setup', 'Feet hip width, bar over the middle of the feet. Clean grip just outside the legs (hook grip if you use it), arms straight, hips a little higher than the knees, chest up, shoulders over the bar.'],
      ['pull', 'Push the floor away: the knees move back as the bar rises, the back angle stays the same until the bar passes the knees, then drive the hips through.'],
      ['lockout', 'Stand tall with the bar against the thighs; do not lean back.'], ['lower', 'Lower along the same path: hips back to the knees, then bend the knees to set the plates down.'],
      ['reset', 'Re-set the start position and the brace before the next rep.']),
    mistakes: mis(['Hips shooting up first', 'Keep the back angle until the bar passes the knees.'], ['Bar drifting forward', 'Keep the bar against the shins and thighs; lats on.'], ['Rounding the back', 'Chest up, brace before every rep.'], ['Bending the arms', 'Arms long like ropes; the legs and hips lift the bar.']),
    safety: { cautions: ['Brace before each rep and keep the back flat.', 'Use bumper plates on a platform.', STOP, ILLU], modify: ['Lower back discomfort: pull from blocks or lighten the load.'], regressions: ['Barbell deadlift with light weight.', 'Kettlebell deadlift.'], progressions: ['Clean pull.', 'Add load in small steps.'] },
  }],
  'barbell-elevated-heel-clean-grip-squat': ['barbell-elevated-heel-squat', {
    url: '', name: 'Barbell Elevated Heel Clean Grip Squat',
    aliases: ['Heel-elevated front squat', 'Clean-grip front squat on a wedge', 'Heels-raised front squat'], difficulty: 'Intermediate',
    equipment: ['Barbell', 'Heel block or wedge', 'Squat rack'],
    addKin: kin('Front rack', 'Bar across the front of the shoulders against the throat, resting in the fingers with a clean grip just outside the shoulders, elbows high and forward (weightlifting coaching)'),
    cues: cues(['setup', 'Heels on a low block or wedge, balls of the feet on the floor, feet about hip width. Bar in the front rack: across the front of the shoulders, fingers under it with a clean grip, elbows high.'],
      ['lower', 'Sit straight down between the heels; the knees travel far forward over the toes and the trunk stays upright.'], ['bottom', 'Go deep with the elbows up and the chest tall.'],
      ['rise', 'Drive up through the whole foot, leading with the elbows.'], ['reset', 'Stand tall, re-brace, keep the elbows high.']),
    mistakes: mis(['Elbows dropping', 'Lift the elbows as you rise; the bar rolls forward if they drop.'], ['Leaning forward', 'Stay upright; the raised heels let the knees travel.'], ['Heels sliding off the block', 'Set both heels fully on the block before unracking.'], ['Wrists taking the weight', 'Let the bar rest on the shoulders; the fingers only steady it.']),
    safety: { cautions: ['Squat in a rack with the safety arms set just below the bottom position.', 'If the bar falls forward, push it away and step back.', STOP, ILLU], modify: ['Wrist discomfort: use straps or the cross-arm front rack.'], regressions: ['Goblet squat on a wedge.', 'Barbell front squat to a box.'], progressions: ['Pause at the bottom.', 'Add load in small steps.'] },
    muscles: { target: both('quads'), synergist: both('glute_max', 'adductors'), stabilizer: [...both('spinal_extensors', 'upper_traps', 'ant_deltoid', 'calves'), 'core'] },
  }],
  /* ---------------- curl, row, split squat ---------------- */
  'barbell-seated-close-grip-concentration-curl': ['barbell-standing-concentration-curl', {
    url: '', name: 'Barbell Seated Close grip Concentration Curl',
    aliases: ['Seated barbell concentration curl', 'Close-grip seated barbell curl, elbows on thighs', 'Seated close-grip concentration curl'], difficulty: 'Beginner',
    equipment: ['Barbell', 'Flat bench'],
    kinNorm: { 'Trunk angle': 'Seated on the bench end, trunk leaning forward from the hips with a flat back so the upper arms hang against the inner thighs (common coaching)', 'Bar clearance': 'Close underhand grip, hands a little narrower than the shoulders; the bar travels in front of the shins and up toward the face (common coaching)' },
    cues: cues(['setup', 'Sit on the end of a bench, feet wide and flat. Lean forward with a flat back and rest the backs of both upper arms against the insides of the thighs near the knees. Close underhand grip, arms nearly straight.'],
      ['lift', 'Breathe out and curl the bar up toward your face; the upper arms stay pressed against the thighs.'], ['top', 'Squeeze the biceps for a moment at the top.'],
      ['lower', 'Breathe in and lower slowly until the arms are nearly straight.'], ['reset', 'Keep the lean and the elbow contact; repeat.']),
    mistakes: mis(['Lifting the elbows off the thighs', 'Keep the upper arms pressed into the inner thighs the whole set.'], ['Rocking the trunk up to swing the bar', 'Hold the lean; only the forearms move.'], ['Dropping the bar fast', 'Take 2-3 s on the way down.'], ['Curling the wrists', 'Keep the wrists straight in line with the forearms.']),
    safety: { cautions: ['Use a light bar; the close grip and fixed upper arms isolate the biceps.', STOP, ILLU], modify: ['Wrist discomfort: use an EZ bar or a slightly wider grip.'], regressions: ['Dumbbell concentration curl.'], progressions: ['Slower lowering (3-4 s).', 'Add load in small steps.'] },
  }],
  'barbell-paused-bent-over-row': ['barbell-bent-over-wide-grip-row', {
    url: '', name: 'Barbell Paused Bent Over Row',
    aliases: ['Paused barbell row', 'Barbell row with a pause', 'Bent-over row with a pause at the top'], difficulty: 'Intermediate',
    retime: { setup: [0, 0.8], pull: [0.8, 1.9], squeeze: [1.9, 3.4], lower: [3.4, 5.4], reset: [5.4, 6.2] },
    labels: { squeeze: 'Pause, bar touching the body' },
    muscles: { target: both('lats', 'rhomboids_midtrap'), synergist: both('post_deltoid', 'biceps', 'upper_traps'), stabilizer: [...both('spinal_extensors', 'hamstrings', 'glute_max', 'forearm_flexors'), 'core'] },
    cues: cues(['setup', 'Feet hip width, soft knees; hinge until the back is flat and about 35 degrees above level. Overhand grip a little wider than the shoulders, bar hanging from straight arms.'],
      ['pull', 'Breathe out and row the bar to the lower ribs, elbows travelling back and a little out.'], ['squeeze', 'Hold the bar against your body for a full pause; squeeze the shoulder blades together, trunk still.'],
      ['lower', 'Breathe in and lower slowly to straight arms.'], ['reset', 'Keep the hinge and the flat back; repeat.']),
    mistakes: mis(['Skipping the pause', 'Count the pause with the bar touching the body every rep.'], ['Standing up to row', 'Hold the trunk angle; the hips stay back.'], ['Jerking the bar up', 'Row smoothly; use a load you can pause.'], ['Rounding the back', 'Brace and keep the spine long.']),
  }],
  'barbell-decline-bench-lunge': ['barbell-zercher-bulgarian-split-squat', {
    url: '', name: 'Barbell Decline Bench Lunge',
    aliases: ['Barbell rear-foot-elevated split squat', 'Barbell Bulgarian split squat', 'Back-loaded bench split squat'], difficulty: 'Intermediate',
    equipment: ['Barbell', 'Flat bench', 'Squat rack'],
    dropKin: ['Zercher hold'], addKin: kin('Bar position', 'High bar across the upper traps, hands just outside the shoulders, elbows down; trunk tall with a slight forward lean (common coaching)'),
    cues: cues(['setup', 'Bar on the upper back. Stand a long stride in front of a bench and rest the top of the rear foot on it; front foot flat, trunk tall, core braced.'],
      ['lower', 'Breathe in and lower straight down until the front thigh is about parallel; the front knee tracks over the toes.'], ['bottom', 'Pause briefly; the rear knee hovers above the floor.'],
      ['rise', 'Breathe out and drive up through the front heel.'], ['reset', 'Stand tall and re-brace; finish the set, then switch legs.']),
    mistakes: mis(['Front foot too close to the bench', 'Step far enough forward that the front shin stays near vertical at the bottom.'], ['Pushing off the rear foot', 'The rear leg only balances; the front leg does the work.'], ['Front knee caving in', 'Push the knee out over the middle toes.'], ['Bar rolling up the neck', 'Squeeze the bar into the upper traps and keep the elbows down.']),
    safety: { cautions: ['Set up and finish in a squat rack; a balance loss with a back-loaded bar is hard to bail out of.', 'Learn the movement with dumbbells or a light bar first.', STOP, ILLU], modify: ['Knee discomfort: shorter range or a lower bench.'], regressions: ['Dumbbell Bulgarian split squat.', 'Bodyweight rear-foot-elevated split squat.'], progressions: ['Pause at the bottom.', 'Add load in small steps.'] },
    muscles: { target: both('quads', 'glute_max'), synergist: both('adductors', 'hamstrings'), stabilizer: [...both('glute_med', 'spinal_extensors', 'calves', 'upper_traps'), 'core'] },
  }],
  /* ---------------- carry ---------------- */
  'barbell-zercher-carry': ['barbell-suitcase-carry', {
    url: '', name: 'Barbell Zercher Carry',
    aliases: ['Zercher walk', 'Zercher barbell carry', 'Elbow-crook barbell carry'], difficulty: 'Intermediate', bodyPart: 'Thighs', secondaryBodyParts: ['Core', 'Upper back', 'Biceps'],
    equipment: ['Barbell', 'Squat rack (to set the bar at elbow height)'], laterality: 'Bilateral', authoredSide: 'bilateral',
    kinNorm: { Trunk: 'Trunk tall, ribs down; do not lean back against the front load (loaded-carry coaching)', Bar: 'Bar cradled in the crooks of the elbows, hands clasped in front of the chest, elbows pinned to the ribs (Zercher coaching)' },
    muscles: { target: both('quads', 'glute_max', 'biceps'), synergist: both('upper_traps', 'rhomboids_midtrap', 'spinal_extensors'), stabilizer: [...both('obliques', 'calves', 'glute_med', 'forearm_flexors'), 'core'] },
    cues: cues(['setup', 'Take the bar out of a rack set at about waist height in the crooks of the elbows; hands clasped in front of the chest, elbows tight to the ribs, stand tall and brace.'],
      ['walk', 'Walk forward with short, even steps; keep the trunk tall and the bar level, breathing behind the brace.'], ['finish', 'Bring the feet together, stand tall, then return the bar to the rack.']),
    mistakes: mis(['Leaning back against the bar', 'Stack the ribs over the hips; brace the abs.'], ['Letting the elbows drift apart', 'Squeeze the hands together and pin the elbows to the ribs.'], ['Long, bouncing strides', 'Take short, controlled steps.'], ['Rounding the upper back', 'Chest up, shoulder blades set.']),
    safety: { cautions: ['Set the bar up and put it back in a rack at about waist height; do not pick a heavy bar up from the floor into the elbows.', 'Pad the bar or wear long sleeves if the elbow crooks hurt.', STOP, ILLU], modify: ['Elbow discomfort: use a bar pad or a sandbag bear-hug carry.'], regressions: ['Goblet carry.', 'Sandbag bear-hug carry.'], progressions: ['Longer distance.', 'Add load in small steps.'] },
  }],
  /* ---------------- overhead press ---------------- */
  'barbell-butterfly-z-press': ['barbell-half-kneeling-shoulders-press', {
    url: '', name: 'Barbell Butterfly Z Press',
    aliases: ['Butterfly-sit Z press', 'Barbell Z press, soles together', 'Seated floor press overhead, butterfly legs'], difficulty: 'Advanced',
    equipment: ['Barbell', 'Mat', 'Squat rack (to set the bar at shoulder height when seated)'],
    kinNorm: { Stance: 'Seated on the floor with the soles together and the knees out (butterfly), trunk upright with no back support: the trunk and hips must hold the position without leg drive (Z press coaching)' },
    muscles: { target: both('ant_deltoid', 'lat_deltoid'), synergist: both('triceps', 'upper_traps', 'serratus'), stabilizer: [...both('spinal_extensors', 'obliques', 'rhomboids_midtrap', 'forearm_flexors'), 'core'] },
    cues: cues(['setup', 'Sit on the floor with the soles of the feet together and the knees out; sit tall on the sit bones. Bar at the front of the shoulders (from a rack set low), overhand grip just outside the shoulders, elbows a little forward.'],
      ['press', 'Brace and press straight up; move the head back a little to let the bar pass the face, then push the head through.'], ['top', 'Lock out with the bar over the shoulders and the trunk upright.'],
      ['lower', 'Lower under control to the front of the shoulders.'], ['reset', 'Re-brace and sit tall before the next rep.']),
    mistakes: mis(['Leaning back to press', 'Keep the ribs down and the trunk upright; there is no back support.'], ['Bar drifting forward', 'Press close to the face and finish over the shoulders.'], ['Collapsing the lower back', 'Sit tall on the sit bones; brace before every rep.'], ['Flaring the elbows straight out', 'Keep the elbows a little in front of the bar at the bottom.']),
    safety: { cautions: ['Start light: the seated floor position takes away leg drive and back support.', 'Set the bar in a rack at shoulder height when seated and return it there.', STOP, ILLU], modify: ['Tight hips or lower back discomfort: sit with the legs straight (Z press) or on a box.'], regressions: ['Dumbbell Z press.', 'Seated barbell press with back support.'], progressions: ['Pause at the top.', 'Add load in small steps.'] },
  }],
  /* ---------------- Olympic lifts ---------------- */
  'barbell-power-clean-from-blocks': ['barbell-hang-power-clean', {
    url: '', name: 'Barbell Power Clean from Blocks',
    aliases: ['Block power clean', 'Power clean off blocks', 'Power clean from blocks (knee height)'],
    equipment: ['Barbell', 'Bumper plates', 'Pulling blocks'],
    retime: { setup: [0, 0.8], dip: [0.8, 1.2], clean: [1.2, 1.75], stand: [1.75, 2.6], lower: [2.6, 4.6] },
    labels: { setup: 'Set on the blocks', dip: 'Lift off the blocks', lower: 'Lower to the blocks' },
    kinNorm: { Start: 'Plates on blocks so the bar starts at about knee height: shoulders over the bar, back flat, arms long (weightlifting coaching)' },
    cues: cues(['setup', 'Plates on blocks so the bar sits at about knee height. Feet hip width, overhand grip just outside the legs, arms long, shoulders over the bar, back flat.'],
      ['dip', 'Push the floor away and bring the bar up the thighs, shoulders still over the bar.'], ['clean', 'Jump: hips, knees and ankles extend with a shrug, pull yourself under and whip the elbows around to catch the bar on the shoulders in a quarter squat.'],
      ['stand', 'Stand tall with the elbows high.'], ['lower', 'Drop the elbows, lower the bar to the thighs, then hinge it back down onto the blocks.']),
    mistakes: mis(['Pulling early with the arms', 'Keep the arms long until the legs and hips have finished the jump.'], ['Bar swinging away from the body', 'Keep the bar close; brush the thighs.'], ['Catching with the elbows down', 'Whip the elbows around and forward fast.'], ['Starting with the hips too high', 'Shoulders over the bar, hips at the height that keeps the back flat.']),
    safety: OLY_SAFE(['Set the blocks so both plates rest squarely and evenly.']),
  }],
  'barbell-full-clean': ['barbell-hang-power-clean', {
    url: '', name: 'Barbell Full Clean',
    aliases: ['Squat clean', 'Full squat clean', 'Clean (full)'],
    equipment: ['Barbell', 'Bumper plates'],
    retime: { setup: [0, 0.8], dip: [0.8, 1.6], clean: [1.6, 2.35], stand: [2.35, 3.9], lower: [3.9, 7.0] },
    labels: { setup: 'Set up over the bar', dip: 'First pull to above the knees', clean: 'Jump, pull under, catch in a front squat', stand: 'Stand up from the squat', lower: 'Lower to the floor' },
    kinNorm: { Start: 'Plates on the floor, hips a little above the knees, shoulders over the bar, back flat (weightlifting coaching)', Catch: 'Bar caught on the front of the shoulders in a full front squat (hips below the knees), elbows high; then a front-squat recovery (weightlifting coaching)' },
    cues: cues(['setup', 'Feet hip width, bar over the middle of the feet, overhand grip just outside the legs, arms long, hips a little above the knees, chest up.'],
      ['dip', 'Push the floor away; keep the back angle until the bar passes the knees.'], ['clean', 'Jump with a shrug, then pull yourself under fast and catch the bar on the shoulders in a full front squat, elbows high.'],
      ['stand', 'Drive up out of the squat with the elbows high and the chest up.'], ['lower', 'Drop the elbows, lower the bar to the thighs and hinge it back to the floor.']),
    mistakes: mis(['Catching high and riding down slowly', 'Pull under fast and meet the bar in the squat.'], ['Elbows dropping in the squat', 'Drive the elbows up as you stand.'], ['Pulling early with the arms', 'Keep the arms long until the jump is done.'], ['Bar looping away from the body', 'Keep the bar close all the way up.']),
    safety: OLY_SAFE(['Only squat-clean loads you can front squat comfortably.']),
  }],
  'barbell-muscle-clean': ['barbell-hang-power-clean', {
    url: '', name: 'Barbell Muscle Clean',
    aliases: ['Muscle clean from the floor', 'Clean without the rebend', 'Strict clean'], difficulty: 'Intermediate',
    equipment: ['Barbell', 'Bumper plates'],
    retime: { setup: [0, 0.8], dip: [0.8, 1.6], clean: [1.6, 2.25], stand: [2.25, 3.0], lower: [3.0, 6.2] },
    labels: { setup: 'Set up over the bar', dip: 'First pull to above the knees', clean: 'Extend, pull high, turn the elbows over (no rebend)', lower: 'Lower to the floor' },
    kinNorm: { Catch: 'No rebend of the knees: the lifter stays tall and turns the elbows over to receive the bar on the shoulders (weightlifting coaching)' },
    cues: cues(['setup', 'Feet hip width, overhand grip just outside the legs, arms long, hips a little above the knees, chest up.'],
      ['dip', 'Push the floor away; keep the back angle until the bar passes the knees.'], ['clean', 'Extend fully onto the toes, pull the bar high with the elbows up and out, then turn the elbows over and set the bar on the shoulders without bending the knees again.'],
      ['stand', 'Stand tall with the elbows high.'], ['lower', 'Drop the elbows, lower the bar to the thighs and hinge it back to the floor.']),
    mistakes: mis(['Dipping under the bar', 'Stay tall: the arms and upper back finish the lift.'], ['Swinging the bar out', 'Keep it close with the elbows high and out.'], ['Going too heavy', 'Use light loads: this is a technique and upper-back drill.'], ['Starting the arm pull too early', 'Finish the leg drive first.']),
    safety: OLY_SAFE(),
    muscles: { target: both('glute_max', 'quads', 'upper_traps', 'lat_deltoid'), synergist: both('hamstrings', 'calves', 'ant_deltoid', 'biceps', 'spinal_extensors'), stabilizer: [...both('rhomboids_midtrap', 'forearm_flexors', 'obliques'), 'core'] },
  }],
  'barbell-clean-high-pull': ['barbell-hang-clean-high-pull', {
    url: '', name: 'Barbell Clean High Pull',
    aliases: ['Clean high pull from the floor', 'Clean-grip high pull', 'Barbell high pull (clean grip)'],
    equipment: ['Barbell', 'Bumper plates'],
    retime: { setup: [0, 0.8], dip: [0.8, 1.6], clean: [1.6, 2.05], stand: [2.05, 2.6], lower: [2.6, 5.6] },
    labels: { setup: 'Set up over the bar', dip: 'First pull to above the knees', clean: 'Jump and pull high', stand: 'Hold the bar high', lower: 'Lower to the floor' },
    kinNorm: { Start: 'Plates on the floor, hips a little above the knees, shoulders over the bar, back flat (weightlifting coaching)' },
    cues: cues(['setup', 'Feet hip width, bar over the middle of the feet, overhand clean grip just outside the legs, arms long, chest up.'],
      ['dip', 'Push the floor away; keep the back angle until the bar passes the knees.'], ['clean', 'Jump: extend onto the balls of the feet with a shrug and keep pulling the bar up close to the body to the lower chest, elbows high and out.'],
      ['stand', 'Heels down, bar held high for a moment.'], ['lower', 'Lower under control to the thighs, then hinge the bar back to the floor.']),
    mistakes: mis(['Arm pull before the jump', 'Let the legs and hips finish first; the arms keep the bar moving.'], ['Bar swinging out', 'Keep the bar brushing the body.'], ['Elbows low', 'Pull the elbows high and out above the bar.'], ['Rounding the back off the floor', 'Chest up, brace before every rep.']),
    safety: OLY_SAFE(),
  }],
  'barbell-clean-pull': ['barbell-hang-clean-high-pull', {
    url: '', name: 'Barbell Clean Pull',
    aliases: ['Clean pull from the floor', 'Clean-grip pull', 'Barbell clean pull'], difficulty: 'Intermediate',
    equipment: ['Barbell', 'Bumper plates'],
    retime: { setup: [0, 0.8], dip: [0.8, 1.6], clean: [1.6, 1.95], stand: [1.95, 2.45], lower: [2.45, 5.0] },
    labels: { setup: 'Set up over the bar', dip: 'First pull to above the knees', clean: 'Extend and shrug', stand: 'Top of the pull', lower: 'Lower to the floor' },
    dropKin: ['High pull'], addKin: kin('Extension', 'Full extension of the hips, knees and ankles onto the balls of the feet with a shrug; the arms stay straight (weightlifting coaching)'),
    kinNorm: { Start: 'Plates on the floor, hips a little above the knees, shoulders over the bar, back flat (weightlifting coaching)' },
    cues: cues(['setup', 'Feet hip width, bar over the middle of the feet, overhand clean grip just outside the legs, arms long, chest up.'],
      ['dip', 'Push the floor away; keep the back angle until the bar passes the knees.'], ['clean', 'Drive explosively: hips, knees and ankles extend onto the balls of the feet and the shoulders shrug up; the arms stay straight.'],
      ['stand', 'Finish tall on the toes for a moment, then let the heels come down.'], ['lower', 'Lower the bar to the thighs and hinge it back to the floor.']),
    mistakes: mis(['Bending the arms', 'Keep the arms long: this is a leg and hip drive with a shrug.'], ['Leaning back at the top', 'Finish tall over the feet.'], ['Hips shooting up first', 'Keep the back angle until the bar passes the knees.'], ['Bar drifting forward', 'Keep the bar against the thighs.']),
    safety: OLY_SAFE(),
    muscles: { target: both('glute_max', 'hamstrings', 'quads', 'upper_traps'), synergist: both('calves', 'spinal_extensors'), stabilizer: [...both('lats', 'rhomboids_midtrap', 'forearm_flexors'), 'core'] },
  }],
  'barbell-power-snatch-from-blocks': ['barbell-power-snatch', {
    url: '', name: 'Barbell Power Snatch From Blocks',
    aliases: ['Block power snatch', 'Power snatch off blocks', 'Power snatch from knee-height blocks'],
    equipment: ['Barbell', 'Bumper plates', 'Pulling blocks'],
    retime: { setup: [0, 0.8], pull: [0.8, 1.2], snatch: [1.2, 1.8], stand: [1.8, 2.7], lower: [2.7, 4.8], reset: [4.8, 5.4] },
    labels: { setup: 'Set on the blocks', pull: 'Lift off the blocks', lower: 'Lower to the blocks' },
    kinNorm: { Start: 'Plates on blocks so the bar starts at about knee height with the wide snatch grip: shoulders over the bar, back flat (weightlifting coaching)' },
    cues: cues(['setup', 'Plates on blocks, bar at about knee height. Wide snatch grip, arms long, shoulders over the bar, back flat.'],
      ['pull', 'Push the floor away and bring the bar up the thighs.'], ['snatch', 'Jump with a shrug, pull the elbows high and punch the bar overhead as you drop into a quarter squat.'],
      ['stand', 'Stand with the bar locked overhead, over the back of the neck.'], ['lower', 'Lower the bar to the hips and hinge it back onto the blocks.']),
    mistakes: mis(['Pressing the bar out', 'Punch under and lock the arms as you land.'], ['Bar swinging away', 'Keep it close past the hips and face.'], ['Soft elbows overhead', 'Lock the arms and push up into the bar.'], ['Pulling early with the arms', 'Finish the jump first.']),
    safety: OLY_SAFE(['Set the blocks so both plates rest squarely and evenly.']),
  }],
  'barbell-snatch-from-blocks': ['barbell-power-snatch', {
    url: '', name: 'Barbell Snatch from Blocks',
    aliases: ['Block snatch', 'Squat snatch from blocks', 'Full snatch off blocks'],
    equipment: ['Barbell', 'Bumper plates', 'Pulling blocks'],
    retime: { setup: [0, 0.8], pull: [0.8, 1.2], snatch: [1.2, 1.95], stand: [1.95, 3.4], lower: [3.4, 5.6], reset: [5.6, 6.2] },
    labels: { setup: 'Set on the blocks', pull: 'Lift off the blocks', snatch: 'Jump, pull under, catch in an overhead squat', stand: 'Stand up from the overhead squat', lower: 'Lower to the blocks' },
    kinNorm: { Start: 'Plates on blocks so the bar starts at about knee height with the wide snatch grip (weightlifting coaching)', Catch: 'Bar received on locked arms overhead in a deep overhead squat, then stood up (weightlifting coaching)' },
    cues: cues(['setup', 'Plates on blocks, bar at about knee height. Wide snatch grip, arms long, shoulders over the bar, back flat.'],
      ['pull', 'Push the floor away and bring the bar up the thighs.'], ['snatch', 'Jump with a shrug, pull yourself under the bar and catch it on locked arms in a deep overhead squat.'],
      ['stand', 'Stand up from the squat with the bar over the back of the neck.'], ['lower', 'Lower the bar to the hips and hinge it back onto the blocks.']),
    mistakes: mis(['Catching high and riding down', 'Pull under fast and meet the bar in the squat.'], ['Bar drifting forward in the squat', 'Keep the bar over the middle of the feet; chest up.'], ['Soft elbows overhead', 'Lock the arms and push up into the bar.'], ['Pulling early with the arms', 'Finish the jump first.']),
    safety: OLY_SAFE(['Only snatch loads you can overhead squat comfortably.', 'Set the blocks so both plates rest squarely and evenly.']),
  }],
  /* ---------------- combo ---------------- */
  'barbell-pullover-with-bench-press': ['barbell-feet-flat-bench-press', {
    url: '', name: 'Barbell Pullover with Bench Press',
    aliases: ['Pullover and press', 'Barbell pullover to bench press', 'Bench press with a pullover'], difficulty: 'Intermediate',
    dropKin: ['Knee flexion'], addKin: kin('Shoulder flexion (pullover)', 'Arms move from vertical over the chest to about in line with the trunk behind the head with a small fixed elbow bend (pullover coaching)'),
    kinNorm: { 'Grip width': 'Overhand grip about shoulder width so the same grip serves the pullover and the press (common coaching)' },
    muscles: { target: both('pec', 'lats'), synergist: both('triceps', 'ant_deltoid', 'serratus'), stabilizer: [...both('rhomboids_midtrap', 'biceps', 'forearm_flexors'), 'core'] },
    top: { timeline: { duration: 9.6, fps: 60, loop: true, interpolation: 'monotoneCubic', phases: [
      { id: 'setup', label: 'Arms straight over the chest', start: 0, end: 0.8, breath: 'inhale', cue: 'c1' },
      { id: 'pullover', label: 'Pullover: bar back behind the head', start: 0.8, end: 2.8, breath: 'inhale', cue: 'c2' },
      { id: 'stretch', label: 'Stretch behind the head', start: 2.8, end: 3.1, breath: 'hold', cue: 'c2' },
      { id: 'pullback', label: 'Pull the bar back over the chest', start: 3.1, end: 4.6, breath: 'exhale', cue: 'c3' },
      { id: 'lower', label: 'Lower to the chest', start: 4.6, end: 6.6, breath: 'inhale', cue: 'c4' },
      { id: 'bottom', label: 'Touch', start: 6.6, end: 6.9, breath: 'hold', cue: 'c4' },
      { id: 'press', label: 'Press up', start: 6.9, end: 8.1, breath: 'exhale', cue: 'c5' },
      { id: 'reset', label: 'Arms straight, re-brace', start: 8.1, end: 9.6, breath: 'inhale', cue: 'c1' } ] } },
    cues: cues(['setup', 'Lie on the bench, feet planted, shoulder blades set; overhand grip about shoulder width, arms straight over the chest.'],
      ['pullover', 'Keep a small bend in the elbows and lower the bar in an arc back over the face and behind the head until the arms are about in line with the trunk.'],
      ['pullback', 'Pull the bar back over the chest along the same arc, ribs down.'], ['lower', 'Now bench press: lower the bar to the lower chest, elbows about 45-60 degrees from the trunk, and touch lightly.'],
      ['press', 'Press back up over the shoulders; that is one rep.']),
    mistakes: mis(['Bending the elbows more in the pullover', 'Keep the same small elbow bend through the arc.'], ['Arching the lower back in the stretch', 'Keep the ribs down and the hips on the bench.'], ['Hitting the head with the bar', 'Keep the arc wide over the face.'], ['Bouncing off the chest', 'Lower under control and touch lightly.']),
    safety: { cautions: ['Use a light to moderate bar with a spotter; the pullover limits the load.', 'Keep the arc wide: the bar passes over the face.', STOP, ILLU], modify: ['Shoulder discomfort: shorten the pullover range.'], regressions: ['Dumbbell pullover, then a dumbbell press.'], progressions: ['Slower pullover.', 'Add load in small steps.'] },
    post: (m) => {
      const ph = Object.fromEntries(m.timeline.phases.map((p) => [p.id, [p.start, p.end]])), D = m.timeline.duration;
      const curve = (lv) => [[0, lv[0]], [ph.pullover[1], lv[1]], [ph.pullback[0] + 0.3, lv[2]], [ph.pullback[1], lv[3]], [ph.bottom[1], lv[4]], [ph.press[0] + 0.4, lv[5]], [D, lv[0]]];
      const A = { pec: [0.3, 0.55, 0.75, 0.4, 0.7, 1], lats: [0.15, 0.6, 0.9, 0.3, 0.3, 0.3], triceps: [0.3, 0.35, 0.45, 0.35, 0.55, 0.9], ant_deltoid: [0.3, 0.4, 0.55, 0.35, 0.6, 0.85], serratus: [0.25, 0.5, 0.6, 0.3, 0.4, 0.6], rhomboids_midtrap: [0.3, 0.35, 0.4, 0.3, 0.4, 0.4], biceps: [0.15, 0.25, 0.25, 0.15, 0.2, 0.2], forearm_flexors: [0.4, 0.45, 0.45, 0.4, 0.45, 0.5], core: [0.3, 0.45, 0.5, 0.35, 0.4, 0.45] };
      m.activation = {};
      for (const [k, v] of Object.entries(A)) for (const id of (k === 'core' ? ['core'] : [`${k}_r`, `${k}_l`])) m.activation[id] = curve(v);
    },
  }],
  'ez-barbell-deadlift-with-biceps-curl': ['ez-barbell-curl', {
    url: '', name: 'EZ Barbell Deadlift with Biceps Curl',
    aliases: ['EZ bar deadlift to curl', 'Deadlift and curl (EZ bar)', 'EZ-bar deadlift curl combo'], difficulty: 'Intermediate',
    bodyPart: 'Hips; Thighs; Upper Arms', secondaryBodyParts: ['Lower back', 'Forearms'], equipment: ['EZ curl bar', 'Plates'], mechanics: 'Compound (hip, knee) plus isolation (elbow)',
    muscles: { target: both('glute_max', 'hamstrings', 'biceps'), synergist: both('quads', 'spinal_extensors'), stabilizer: [...both('forearm_flexors', 'upper_traps', 'lats'), 'core'] },
    kinematics: [kin('Knee flexion', 'Knees bent and hips back at the start with the plates on the floor; tall lockout (deadlift coaching)'), kin('Trunk inclination', 'Back flat throughout the hinge, bar close to the legs (deadlift coaching)'),
      kin('Elbow flexion', 'Arms long through the deadlift; the curl bends the elbows to about 130 degrees with the upper arms still (curl coaching)'), kin('Grip', 'Underhand on the EZ bar cambers so the same grip serves the pull and the curl (common coaching)'),
      kin('Tempo', 'Controlled: about 1.5 s up, 1 s curl, 2 s lowering the curl, 2 s back to the floor (clinical opinion)')],
    top: { timeline: { duration: 9.4, fps: 60, loop: true, interpolation: 'monotoneCubic', phases: [
      { id: 'setup', label: 'Set up over the bar', start: 0, end: 0.8, breath: 'inhale', cue: 'c1' },
      { id: 'pull', label: 'Deadlift up', start: 0.8, end: 2.4, breath: 'hold', cue: 'c2' },
      { id: 'curl', label: 'Curl', start: 2.4, end: 3.6, breath: 'exhale', cue: 'c3' },
      { id: 'top', label: 'Squeeze', start: 3.6, end: 3.9, breath: 'hold', cue: 'c3' },
      { id: 'uncurl', label: 'Lower the curl', start: 3.9, end: 5.9, breath: 'inhale', cue: 'c4' },
      { id: 'lower', label: 'Hinge back to the floor', start: 5.9, end: 8.4, breath: 'hold', cue: 'c5' },
      { id: 'reset', label: 'Reset', start: 8.4, end: 9.4, breath: 'exhale', cue: 'c1' } ] },
      guides: [{ id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [110, 140], label: 'Curl top' }],
      checks: { stillJoints: [], plantedContacts: ['leg_r', 'leg_l'], floorTolerance: 0.5, measure: { name: 'kneeFlexion', min: 0, max: 0 } } },
    cues: cues(['setup', 'Feet hip width, EZ bar over the middle of the feet. Hinge down and take an underhand grip on the outer bends, arms long, back flat, chest up.'],
      ['pull', 'Push the floor away and stand up tall with the bar sliding up the legs.'], ['curl', 'Standing tall, curl the bar up with the elbows pinned at your sides; squeeze at the top.'],
      ['uncurl', 'Lower the curl slowly to straight arms.'], ['lower', 'Push the hips back, keep the bar close and bend the knees to set the plates down; re-brace for the next rep.']),
    mistakes: mis(['Rounding the back to reach the bar', 'Bend the knees and push the hips back; chest up.'], ['Swinging the curl with the hips', 'Finish the deadlift, then curl with the body still.'], ['Bar drifting away from the legs', 'Keep the bar close on the way up and down.'], ['Elbows drifting forward in the curl', 'Pin the elbows at your sides.']),
    safety: { cautions: ['The curl limits the load: choose a weight you can curl, not a deadlift weight.', 'Brace before each pull and keep the back flat.', STOP, ILLU], modify: ['Lower back discomfort: start from blocks or use dumbbells.'], regressions: ['Dumbbell deadlift to curl.', 'EZ bar curl.'], progressions: ['Add a press after the curl.', 'Add load in small steps.'] },
    post: (m) => {
      const ph = Object.fromEntries(m.timeline.phases.map((p) => [p.id, [p.start, p.end]])), D = m.timeline.duration;
      const curve = (v) => [[0, v[0]], [ph.pull[0] + 0.3, v[1]], [ph.pull[1], v[2]], [ph.curl[1], v[3]], [ph.uncurl[1], v[4]], [ph.lower[0] + 1.0, v[5]], [D, v[0]]];
      const A = { glute_max: [0.2, 0.9, 0.4, 0.2, 0.2, 0.7], hamstrings: [0.3, 0.9, 0.35, 0.2, 0.2, 0.75], biceps: [0.2, 0.25, 0.3, 0.95, 0.6, 0.25], quads: [0.2, 0.7, 0.3, 0.15, 0.15, 0.5], spinal_extensors: [0.3, 0.8, 0.4, 0.35, 0.35, 0.75], forearm_flexors: [0.4, 0.6, 0.55, 0.6, 0.5, 0.55], upper_traps: [0.2, 0.4, 0.3, 0.3, 0.3, 0.35], lats: [0.2, 0.5, 0.3, 0.25, 0.25, 0.45], core: [0.3, 0.6, 0.4, 0.45, 0.4, 0.55] };
      m.activation = {};
      for (const [k, v] of Object.entries(A)) for (const id of (k === 'core' ? ['core'] : [`${k}_r`, `${k}_l`])) m.activation[id] = curve(v);
    },
  }],
};

module.exports = { SPECS, STOP, ILLU, both, cues, mis, kin, OLY_SAFE };
if (require.main === module) {
  const ids = process.argv.slice(2);
  for (const [id, [base, over]] of Object.entries(SPECS)) {
    if (ids.length && !ids.includes(id)) continue;
    const m = derive(base, id, over);
    // movement reference title = the listed name (these URLs have no "(male)" suffix)
    if (!/-male\.html$/.test(over.url))
    if (over.post) over.post(m);
    fs.writeFileSync(path.join(__dirname, '..', 'meta', `${id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1));
    console.log(`meta ${id} <- ${base}`);
  }
}
