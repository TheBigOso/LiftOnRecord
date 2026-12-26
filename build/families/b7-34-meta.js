// Batch 7 package b7-34: metadata for the b7-34 modules (build/meta/<id>.json). Run `node build/families/b7-34-meta.js`
// to (re)write them. Each entry starts from the closest existing module's meta (the template) and overrides the
// exercise text, the reference and whatever differs; the author scripts fill the measured kinematics rows.
// Literature is only carried over from the templates (sources already used in the repo).
const fs = require('fs'), path = require('path');
const META = path.join(__dirname, '../meta');
const clone = (o) => JSON.parse(JSON.stringify(o));
const LISTING = 'Video (title from the listing URL; the page could not be fetched from this environment, so the movement follows the exercise name and standard coaching)';
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
function merge(a, b) { for (const k of Object.keys(b)) { if (isObj(b[k]) && isObj(a[k])) merge(a[k], b[k]); else a[k] = clone(b[k]); } return a; }
const both = (m) => [`${m}_r`, `${m}_l`];
// Scale an activation curve set to a new duration (template phases keep their proportions)
const scaleAct = (act, k) => Object.fromEntries(Object.entries(act).map(([m, c]) => [m, c.map(([t, v]) => [+(t * k).toFixed(3), v])]));

function make(id, s) {
  const t = JSON.parse(fs.readFileSync(path.join(META, `${s.tpl}.json`), 'utf8'));
  const m = clone(t), e = m.exercise;
  const ref = (s.url.match(/videos\/(\d+)-/) || [])[1];
  e.id = id; e.name = s.name; e.aliases = s.aliases || [];
  e.reference = { source: '', productRef: ref, title: s.name, url: s.url, listing: LISTING, note: '' };
  e.sources = [{ id: 'movement-reference', title: `${s.name}, video (movement reference)`, url: s.url }, ...e.sources.filter((x) => x.id !== 'movement-reference' && !(s.dropSources || []).includes(x.id))];
  if (s.cues) e.cues = s.cues.map(([phase, text], i) => ({ id: `c${i + 1}`, phase, text }));
  if (s.mistakes) e.mistakes = s.mistakes.map(([mistake, fix], i) => ({ id: `m${i + 1}`, mistake, fix }));
  if (s.ex) merge(e, s.ex);
  if (s.safetyEx) merge(e, s.safetyEx);
  if (s.safetyEx2) merge(e, s.safetyEx2);
  if (s.muscles) {
    e.muscles = s.muscles;
    const all = [...new Set(Object.values(s.muscles).flat())], notes = {};
    for (const mu of all) notes[mu] = (s.notes && (s.notes[mu] || s.notes[mu.replace(/_[rl]$/, '')])) || (t.exercise.muscleNotes || {})[mu] || 'Supports the movement.';
    e.muscleNotes = notes;
    const act = {};
    for (const mu of all) act[mu] = (s.act && (s.act[mu] || s.act[mu.replace(/_[rl]$/, '')])) || m.activation[mu] || m.activation[Object.keys(m.activation)[0]];
    m.activation = act;
  } else if (s.notes) { for (const k of Object.keys(e.muscleNotes)) { const v = s.notes[k] || s.notes[k.replace(/_[rl]$/, '')]; if (v) e.muscleNotes[k] = v; } }
  if (s.kin) for (const [measure, norm] of Object.entries(s.kin)) { const k = e.kinematics.find((x) => x.measure.startsWith(measure)); if (k) k.norm = norm; }
  if (s.kinRows) e.kinematics = s.kinRows.map(([measure, norm, sources]) => ({ measure, setup: '', peak: '', norm, sources: sources || [] }));
  if (s.top) merge(m, s.top);
  if (s.post) s.post(m);
  if (s.labels) m.timeline.phases.forEach((p, i) => { if (s.labels[i]) p.label = s.labels[i]; });
  // cue ids stay c1..c5 in phase order, so the template's phase-to-cue links still hold
  fs.writeFileSync(path.join(META, `${id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1) + '\n');
  return m;
}

const GV = (n) => '';
const knee = (lo, hi, label) => (m) => { m.checks.measure = { name: 'kneeFlexion', min: lo, max: hi }; const g = (m.guides || []).find((x) => x.kind === 'jointAngle' && /knee/.test(x.joint)); if (g) { g.normBand = [lo, hi]; if (label) g.label = label; } };
const WALL_KIN = { 'Feet from the wall': 'About one thigh length gives vertical shins at 90 degrees (Biscarini 2022)' };
const SPECS = {
  'torque-tank-push': {
    tpl: 'power-sled-push', name: 'Torque Tank Push', url: GV('19698-torque-tank-push'), aliases: ['Torque Tank sled push', 'Motorised sled push', 'High-handle sled push'],
    ex: { equipment: ['Torque Tank (self-propelled push sled with tall handles)'], difficulty: 'Intermediate', safety: { regressions: ['Lower resistance setting.', 'Shorter distance.'], progressions: ['Higher resistance setting.', 'Longer distance.'] } },
    cues: [['setup', 'Hands on the tall handles at about chest height, arms long, body leaning into the sled from the ankles.'], ['walk', 'Drive the floor back with short, powerful steps, pushing through the balls of the feet; keep the arms long and the trunk braced.'], ['finish', 'Stop under control, stand tall and walk back to the start.']],
    mistakes: [['Standing too upright, pushing with the arms', 'Lean in from the ankles so the legs drive the sled.'], ['Long, slow strides', 'Take short, quick steps on the balls of the feet.'], ['Rounded lower back', 'Brace the trunk and keep the spine long from head to hips.']],
    notes: { triceps: 'Hold the arms long against the tall handles while the legs push.' },
  },
  'wall-sit-narrow-stance': {
    tpl: 'bodyweight-wall-squat', name: 'Wall sit (narrow stance)', url: GV('18140-wall-sit-narrow-stance'), aliases: ['Narrow-stance wall sit', 'Narrow wall squat hold'],
    cues: [['setup', 'Back flat on the wall, feet together or a few cm apart and about a thigh length out from it.'], ['lower', 'Slide down the wall until the thighs are about parallel and the shins vertical, knees together.'], ['hold', 'Hold: knees over the ankles, weight in the heels, keep breathing.'], ['rise', 'Push through the heels and slide back up.'], ['reset', 'Stand against the wall and reset.']],
    mistakes: [['Knees drifting apart or caving in', 'Keep the knees in line with the feet, a fist width apart at most.'], ['Holding the breath', 'Breathe in and out steadily the whole hold.'], ['Feet too close to the wall', 'Walk the feet out until the shins are vertical at the bottom.']],
    ex: { mechanics: 'Compound, isometric hold (hip and knee), narrow stance' }, kin: WALL_KIN,
  },
  'wall-sit-from-deficit': {
    tpl: 'bodyweight-wall-squat', name: 'Wall sit from Deficit', url: GV('18141-wall-sit-from-deficit'), aliases: ['Deficit wall sit', 'Wall sit with feet on a step'],
    ex: { equipment: ['Body weight', 'Wall', 'Step or low platform'], difficulty: 'Intermediate', mechanics: 'Compound, isometric hold (hip and knee), feet raised on a step' },
    cues: [['setup', 'Stand on a low step with your back flat on the wall, feet hip width and about a thigh length out.'], ['lower', 'Slide down until the hips are a little below the knees, shins vertical.'], ['hold', 'Hold the deep angle: weight in the heels, back flat, keep breathing.'], ['rise', 'Push through the heels and slide back up.'], ['reset', 'Stand tall on the step and reset.']],
    mistakes: [['Heels hanging off the step', 'Keep the whole foot on the step.'], ['Holding the breath', 'Breathe steadily the whole hold.'], ['Going deeper than the knees tolerate', 'Hold at parallel until the deeper angle is comfortable.']],
    post: knee(95, 105, 'Knee at about 100 degrees'),
    kin: Object.assign({ 'Knee flexion': 'About 100 degrees in this deficit hold (thighs just below parallel); intensity rises as the knee angle closes (Goldring 2014)' }, WALL_KIN),
  },
  'alternate-single-leg-sit-wall': {
    tpl: 'bodyweight-wall-squat', name: 'Alternate Single Leg Sit Wall', url: GV('18187-alternate-single-leg-sit-wall'), aliases: ['Alternating single-leg wall sit', 'Wall sit with leg lifts'],
    ex: { difficulty: 'Intermediate', laterality: 'Alternating (right then left)', mechanics: 'Compound, isometric hold (hip and knee) with alternating single-leg support' },
    cues: [['setup', 'Back flat on the wall, feet hip width and about a thigh length out.'], ['lower', 'Slide down until the thighs are about parallel.'], ['hold', 'Straighten one leg out in front at hip height, put it down, then the other; hips level, back flat.'], ['rise', 'Both feet down, push through the heels and slide up.'], ['reset', 'Stand against the wall and reset.']],
    mistakes: [['Hips tilting when a foot lifts', 'Keep the pelvis level and both hips on the wall.'], ['Rising up the wall when a leg lifts', 'Keep the standing knee at the same angle.'], ['Holding the breath', 'Breathe steadily.']],
    muscles: { target: both('quads'), synergist: [...both('glute_max'), ...both('hip_flexors')], stabilizer: [...both('glute_med'), ...both('hamstrings'), ...both('calves'), 'core'] },
    notes: { quads: 'Hold the knee bend; with one foot up the standing leg carries the whole load, and the lifted leg holds the knee straight.', hip_flexors: 'Hold the lifted leg at hip height.', glute_med: 'Keeps the pelvis level when one foot is off the floor.' },
    act: { hip_flexors: [[0, 0.05], [3.4, 0.1], [4.3, 0.55], [5.2, 0.1], [6.4, 0.55], [7.3, 0.1], [10, 0.05]], glute_med: [[0, 0.05], [3.4, 0.15], [4.3, 0.45], [5.2, 0.2], [6.4, 0.45], [7.3, 0.2], [10, 0.05]], quads: [[0, 0.15], [1, 0.18], [3, 0.75], [4.3, 0.95], [5.2, 0.8], [6.4, 0.95], [7.3, 0.8], [8, 0.8], [9.5, 0.2], [10, 0.15]] },
    kin: WALL_KIN,
  },
  'half-squat-wall-tip-toe': {
    tpl: 'bodyweight-wall-squat', name: 'Half Squat Wall Tip Toe', url: GV('18334-half-squat-wall-tip-toe'), aliases: ['Tiptoe wall half squat', 'Wall half squat on the toes'],
    ex: { difficulty: 'Intermediate', mechanics: 'Compound (hip and knee) with the heels held up (isometric calves)', secondaryBodyParts: ['Lower legs (calves)', 'Hips (glutes)'] },
    cues: [['setup', 'Back flat on the wall, feet hip width a little out from it, rise onto the balls of the feet.'], ['lower', 'Stay on the toes and slide down to a half squat.'], ['hold', 'Hold: heels high, knees over the toes, keep breathing.'], ['rise', 'Push through the balls of the feet and slide up, heels still high.'], ['reset', 'Lower the heels and reset.']],
    mistakes: [['Heels dropping during the squat', 'Keep the heels high the whole time.'], ['Going too deep', 'Stop at a half squat, thighs well above parallel.'], ['Ankles rolling out', 'Keep the weight over the big and second toes.']],
    muscles: { target: [...both('quads'), ...both('calves')], synergist: both('glute_max'), stabilizer: [...both('tib_ant'), ...both('adductors'), 'core'].filter((x) => !/tib_ant/.test(x)) },
    notes: { calves: 'Hold the heels up the whole set (plantar flexion on the balls of the feet).', quads: 'Hold the half-squat knee bend.' },
    act: { calves: [[0, 0.3], [1, 0.55], [3, 0.65], [8, 0.7], [9.5, 0.55], [10, 0.3]] },
    post: knee(55, 68, 'Knee at a half squat'),
    kin: { 'Knee flexion': 'Half squat: about 60 degrees, on the balls of the feet', 'Feet from the wall': 'Feet a little closer than for a flat-foot wall sit, so the knees can travel over the toes' },
  },
  'bodyweight-half-squat': {
    tpl: 'bodyweight-squat', name: 'Bodyweight Half Squat', url: GV('17497-bodyweight-half-squat'), aliases: ['Half squat', 'Partial squat', 'Bodyweight partial squat'],
    cues: [['setup', 'Feet about shoulder width, toes turned out slightly, arms reaching forward at shoulder height.'], ['lower', 'Breathe in and sit the hips back and down to a half squat.'], ['bottom', 'Stop with the thighs well above parallel, heels down, chest up.'], ['rise', 'Breathe out and push the floor away to stand tall.'], ['reset', 'Stand fully and repeat.']],
    mistakes: [['Knees caving in', 'Push the knees out over the toes.'], ['Heels lifting', 'Keep the weight over the whole foot.'], ['Rounding the back', 'Chest up, spine long.']],
    kin: { 'Knee flexion': 'Half squat: about 60-70 degrees of knee flexion (thighs well above parallel)' }, post: knee(58, 75, 'Knee at a half squat'),
    ex: { prescription: { reps: '12-20', progression: 'More reps, then a full-depth bodyweight squat' } },
  },
  'balance-disk-squat': {
    tpl: 'bodyweight-squat', name: 'Balance Disk Squat', url: GV('21507-balance-disk-squat'), aliases: ['Balance disc squat', 'Squat on balance discs', 'Wobble cushion squat'],
    ex: { equipment: ['Body weight', 'Balance disks (one under each foot)'], difficulty: 'Intermediate' },
    cues: [['setup', 'One balance disk under each foot, feet about shoulder width, arms forward.'], ['lower', 'Breathe in and squat slowly, keeping the disks level.'], ['bottom', 'Thighs about parallel, knees over the toes, steady.'], ['rise', 'Breathe out and stand up smoothly without rocking.'], ['reset', 'Find your balance and repeat.']],
    mistakes: [['Rushing the reps', 'Move slowly so the disks stay level.'], ['Knees wobbling inward', 'Keep the knees over the second toes.'], ['Looking down', 'Eyes ahead, chest up.']],
    notes: { glute_med: 'Steadies the hips and knees on the unstable disks.' }, post: knee(95, 115),
  },
  'bodyweight-balance-squat-with-pillow': {
    tpl: 'bodyweight-squat', name: 'Bodyweight Balance Squat with Pillow', url: GV('21875-bodyweight-balance-squat-with-pillow'), aliases: ['Balance cushion squat', 'Air pillow squat', 'Squat on a balance pad'],
    ex: { equipment: ['Body weight', 'Air pillow (balance cushion)'], difficulty: 'Intermediate' },
    cues: [['setup', 'Both feet on the balance cushion, hip width, arms forward.'], ['lower', 'Breathe in and squat slowly, keeping the cushion level under you.'], ['bottom', 'Thighs about parallel, knees over the toes, steady.'], ['rise', 'Breathe out and stand up smoothly.'], ['reset', 'Settle your balance and repeat.']],
    mistakes: [['Rocking on the cushion', 'Slow down; keep the weight centred over the middle of the feet.'], ['Knees caving in', 'Keep the knees over the second toes.'], ['Heels lifting', 'Keep the whole foot pressed into the cushion.']],
    notes: { glute_med: 'Steadies the hips and knees on the soft cushion.' }, post: knee(95, 115),
  },
  'deep-hindu-squat': {
    tpl: 'bodyweight-squat', name: 'Deep Hindu Squat', url: GV('23986-deep-hindu-squat'), aliases: ['Hindu squat', 'Baithak', 'Heels-up deep squat'],
    ex: { difficulty: 'Intermediate', mechanics: 'Compound (hip, knee and ankle), heels rise at the bottom' },
    cues: [['setup', 'Feet hip width, stand tall, arms forward.'], ['lower', 'Breathe in, squat deep and let the heels rise as the arms sweep down and back.'], ['bottom', 'Deep squat on the balls of the feet, hands by the heels.'], ['rise', 'Breathe out, push through the balls of the feet and stand, heels returning to the floor, arms swinging forward.'], ['reset', 'Stand tall and flow into the next rep.']],
    mistakes: [['Falling backward at the bottom', 'Keep the weight over the balls of the feet.'], ['Rounding hard at the bottom', 'Keep the chest up as far as the depth allows.'], ['Holding the breath', 'Breathe out on every rise.']],
    muscles: { target: [...both('quads'), ...both('glute_max')], synergist: [...both('calves'), ...both('adductors'), ...both('hamstrings')], stabilizer: [...both('spinal_extensors'), 'core', ...both('ant_deltoid')] },
    notes: { calves: 'Lift and lower the heels and steady the body on the balls of the feet at the bottom.', ant_deltoid: 'Swing the arms forward on the way up.' },
    act: { calves: [[0, 0.1], [0.8, 0.12], [2.8, 0.5], [3.2, 0.55], [4.4, 0.25], [6, 0.1]], ant_deltoid: [[0, 0.1], [0.8, 0.12], [2.8, 0.15], [4.4, 0.3], [6, 0.1]] },
    kin: { 'Knee flexion': 'Full depth: about 130-140 degrees, heels up at the bottom' }, post: knee(125, 142, 'Knee at full depth'),
  },
  'bodyweight-half-sissy-squat-wall-supported': {
    tpl: 'sissy-squat', name: 'Bodyweight Half Sissy Squat Wall Supported', url: GV('19497-bodyweight-half-sissy-squat-wall-supported'), aliases: ['Half sissy squat', 'Partial sissy squat with wall support'],
    ex: { difficulty: 'Beginner' },
    cues: [['setup', 'Stand tall on the balls of the feet, feet hip width, left hand on a wall beside you.'], ['lower', 'Breathe in and push the knees forward while the body leans back in one line from knees to shoulders, halfway down.'], ['bottom', 'Stop at about half depth; hips straight, heels up.'], ['rise', 'Breathe out and pull the knees back under you to stand tall.'], ['reset', 'Stand tall on the balls of the feet and reset.']],
    kin: { 'Knee flexion': 'Half range: about 60-75 degrees of knee flexion' }, post: knee(62, 78, 'Knees about 70'),
  },
  'wall-pulse': {
    tpl: 'push-up-wall', name: 'Wall Pulse', url: GV('11895-wall-pulse'), aliases: ['Wall push-up pulses', 'Wall press pulse'],
    ex: { bodyPart: 'Upper arms (triceps)', secondaryBodyParts: ['Chest', 'Shoulders'], prescription: { reps: '15-30 pulses', tempo: 'About 0.7 s in, 0.6 s out, short range' } },
    cues: [['setup', 'Hands on the wall at shoulder height, feet back, body straight, elbows bent halfway.'], ['down', 'Small pulse in toward the wall, elbows close to the body.'], ['pause', 'Brief stop near the wall.'], ['up', 'Small pulse back out to the half-bent position; do not lock out.'], ['reset', 'Stay in the half-bent position and keep pulsing.']],
    mistakes: [['Pulses too big', 'Keep the range short, in the half-bent zone.'], ['Elbows flaring out', 'Keep the elbows close to the ribs.'], ['Hips sagging', 'Body straight from heels to head.']],
    muscles: { target: [...both('triceps'), ...both('pec')], synergist: [...both('ant_deltoid'), ...both('serratus')], stabilizer: ['core', ...both('glute_max'), ...both('calves')] },
    kin: { 'Elbow flexion': 'Short pulses through the middle of the range (about 60-100 degrees)' },
  },
  'biceps-table-row': {
    tpl: 'inverted-row-between-chairs', name: 'Biceps Table Row', url: GV('20226-biceps-table-row'), aliases: ['Underhand table row', 'Table inverted row, underhand grip'],
    ex: { bodyPart: 'Upper arms (biceps)', secondaryBodyParts: ['Back'], equipment: ['Body weight', 'Sturdy table'] },
    cues: [['setup', 'Lie under a sturdy table, hold the edge with an underhand grip about shoulder width, arms long, heels on the floor, body straight.'], ['pull', 'Breathe out and pull the chest to the table edge, elbows close to the body.'], ['top', 'Squeeze the biceps and shoulder blades.'], ['lower', 'Breathe in and lower slowly to long arms.'], ['reset', 'Keep the hips up; repeat.']],
    mistakes: [['Hips sagging', 'Keep one straight line from heels to head.'], ['Elbows flaring', 'Keep the elbows close to the body.'], ['Table not stable', 'Use a heavy table that cannot tip; test it first.']],
    muscles: { target: [...both('biceps'), ...both('lats')], synergist: [...both('rhomboids_midtrap'), ...both('post_deltoid'), ...both('forearm_flexors')], stabilizer: ['core', ...both('spinal_extensors'), ...both('glute_max'), ...both('hamstrings')] },
    notes: { biceps: 'The underhand grip puts the biceps in a strong pulling position; they bend the elbows as the chest rises.' },
    act: { biceps: [[0, 0.15], [0.5, 0.2], [1.7, 0.85], [2.1, 0.85], [4.1, 0.2], [4.6, 0.15]] },
    safetyEx: { safety: { cautions: ['Use a heavy, sturdy table that cannot tip, slide or collapse; test it before the first rep.', 'Shoulder or elbow pain: bend the knees and shorten the range (clinical opinion).', 'Stop if sharp pain, numbness or tingling occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], modify: ['Bend the knees with the feet flat to take some weight off.'], regressions: ['Bend the knees, feet flat.', 'A higher table (more upright body).'], progressions: ['Straight legs, then feet raised on a box.', 'Slow 3 s lowering.'] } },
    kin: { 'Body angle': 'Set by the table height; bending the knees makes it easier (clinical opinion)', Grip: 'Underhand grip on the table edge; inverted rows load the trunk extensors less than bent-over rows (Fenwick 2009)' },
    safetyEx2: { breathing: { pattern: 'Breathe out as you pull the chest up to the table edge, breathe in as you lower.' } },
    post: (m) => { m.checks.measure = { name: 'trunkFlexion', min: 78, max: 92 }; m.guides[0].label = 'Chest rises to the table edge'; },
  },
  'biceps-curl-under-table': {
    tpl: 'inverted-row-between-chairs', name: 'Biceps Curl under Table', url: GV('19151-biceps-curl-under-table'), aliases: ['Table bodyweight curl', 'Inverted bodyweight curl under a table'],
    ex: { bodyPart: 'Upper arms (biceps)', secondaryBodyParts: ['Forearms'], equipment: ['Body weight', 'Sturdy table'], mechanics: 'Isolation-biased (elbow flexion with the upper arms held still)' },
    cues: [['setup', 'Lie under a sturdy table, hold the edge with an underhand grip, arms long, heels down, body straight.'], ['pull', 'Breathe out and curl the body up by bending only the elbows; upper arms stay pointing at the table.'], ['top', 'Squeeze the biceps with the forehead near the hands.'], ['lower', 'Breathe in and lower slowly to long arms.'], ['reset', 'Body straight; repeat.']],
    mistakes: [['Turning it into a row', 'Keep the upper arms still and bend only at the elbows.'], ['Hips sagging', 'Keep one line from heels to head.'], ['Unstable table', 'Use a heavy table that cannot tip; test it first.']],
    muscles: { target: both('biceps'), synergist: [...both('forearm_flexors'), ...both('lats')], stabilizer: ['core', ...both('spinal_extensors'), ...both('glute_max'), ...both('hamstrings'), ...both('ant_deltoid')] },
    notes: { biceps: 'Bend the elbows to lift the body; the upper arms stay still, so the elbow flexors do most of the work.', lats: 'Hold the upper arms in place against the pull.', ant_deltoid: 'Holds the upper arms pointing at the table.' },
    safetyEx: { safety: { cautions: ['Use a heavy, sturdy table that cannot tip, slide or collapse; test it before the first rep.', 'Shoulder or elbow pain: bend the knees and shorten the range (clinical opinion).', 'Stop if sharp pain, numbness or tingling occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], modify: ['Bend the knees with the feet flat to take some weight off.'], regressions: ['Bend the knees, feet flat.', 'A higher table (more upright body).'], progressions: ['Straight legs, then feet raised on a box.', 'Slow 3 s lowering.'] } },
    kin: { 'Body angle': 'Set by the table height; bending the knees makes it easier (clinical opinion)', 'Elbow flexion': 'From nearly straight to about 100-120 degrees at the top, the upper arms held still (clinical opinion)', Grip: 'Underhand grip on the table edge (clinical opinion)' },
    safetyEx2: { breathing: { pattern: 'Breathe out as you curl the body up, breathe in as you lower.', cadence: 'About 1.2 s up, short squeeze, about 2 s down' } },
    post: (m) => { m.checks.measure = { name: 'trunkFlexion', min: 60, max: 92 }; m.guides[0].label = 'Body rises as the elbows bend'; m.guides[1].normBand = [100, 130]; m.guides[1].label = 'Elbows about 115 at the top'; },
    act: { biceps: [[0, 0.15], [0.5, 0.2], [1.7, 0.9], [2.1, 0.9], [4.1, 0.2], [4.6, 0.15]], lats: [[0, 0.1], [1.7, 0.35], [4.6, 0.1]], ant_deltoid: [[0, 0.05], [1.7, 0.25], [4.6, 0.05]] },
  },
  'standing-biceps-curl-door-frame': {
    tpl: 'inverted-row-between-chairs', name: 'Standing Biceps Curl Door Frame', url: GV('18735-standing-biceps-curl-door-frame'), aliases: ['Door frame curl', 'Doorway bodyweight curl'],
    ex: { bodyPart: 'Upper arms (biceps)', secondaryBodyParts: ['Back', 'Forearms'], equipment: ['Body weight', 'Door frame'], difficulty: 'Beginner' },
    cues: [['setup', 'Stand in a doorway, hold each side of the frame at waist height, heels close to the frame, lean back on straight arms.'], ['pull', 'Breathe out and curl yourself toward the frame by bending the elbows.'], ['top', 'Squeeze the biceps, body straight.'], ['lower', 'Breathe in and lean back slowly to straight arms.'], ['reset', 'Heels down, repeat.']],
    mistakes: [['Bending at the hips', 'Keep the body straight from heels to head.'], ['Letting go at the bottom', 'Keep a firm grip and control the lean back.'], ['Feet too far forward', 'Start with a small lean; walk the feet in to make it harder.']],
    muscles: { target: both('biceps'), synergist: [...both('forearm_flexors'), ...both('lats'), ...both('rhomboids_midtrap')], stabilizer: ['core', ...both('spinal_extensors'), ...both('glute_max'), ...both('calves')] },
    notes: { biceps: 'Bend the elbows to pull the leaning body back toward the frame.', calves: 'Steady the heels on the floor while the body leans back.' },
    safetyEx: { safety: { cautions: ['Use a solid door frame and a firm grip; dry hands; start with a small lean.', 'Elbow pain: reduce the lean and the range (clinical opinion).', 'Stop if sharp pain, numbness or tingling occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], modify: ['Stand more upright (feet further back from the frame) to make it easier.'], regressions: ['More upright body.', 'One arm at a time with the free hand helping.'], progressions: ['Walk the feet closer to the frame for a bigger lean.', 'Slow 3 s lowering.'] } },
    kin: { 'Body angle': 'Set by how far the feet are from the frame: closer feet, bigger lean, harder (clinical opinion)', 'Elbow flexion': 'From nearly straight to about 110-130 degrees at the top (clinical opinion)', Grip: 'Neutral grip on the door jambs (clinical opinion)' },
    safetyEx2: { breathing: { pattern: 'Breathe out as you curl yourself toward the frame, breathe in as you lean back.', cadence: 'About 1.2 s in, short squeeze, about 2 s back' } },
    post: (m) => { m.checks.measure = { name: 'trunkFlexion', min: 15, max: 40 }; m.guides[0].label = 'Body comes upright as the elbows bend'; m.guides[1].normBand = [95, 130]; m.guides[1].label = 'Elbows about 110 at the top'; },
    act: { biceps: [[0, 0.12], [0.5, 0.15], [1.7, 0.7], [2.1, 0.7], [4.1, 0.15], [4.6, 0.12]], calves: [[0, 0.1], [2, 0.15], [4.6, 0.1]] },
  },
  'weighted-plate-pinch-curl': {
    tpl: 'dumbbell-hammer-curl', name: 'Weighted Plate Pinch Curl', url: GV('23127-weighted-plate-pinch-curl'), aliases: ['Plate pinch curl', 'Pinch-grip plate curl'],
    ex: { equipment: ['Weight plate'], laterality: 'Unilateral', authoredSide: 'right', secondaryBodyParts: ['Forearms (grip)'] },
    cues: [['setup', 'Stand tall, pinch a plate by its rim between the fingers and thumb, arm straight at the side.'], ['lift', 'Breathe out and curl the plate up, thumb up, elbow by the side.'], ['top', 'Squeeze, keeping the pinch tight.'], ['lower', 'Breathe in and lower slowly to a straight arm.'], ['reset', 'Arm straight, repeat; then switch sides.']],
    mistakes: [['Swinging the plate', 'Elbow stays by the side; move only the forearm.'], ['Losing the pinch', 'Use a plate you can pinch for every rep.'], ['Leaning back', 'Stand tall with the trunk braced.']],
    safetyEx: { safety: { cautions: ['Use a plate you can pinch securely for every rep; stand clear of your feet in case it slips.', 'Elbow or wrist pain: lighter plate, shorter range (clinical opinion).', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], modify: ['Grip fatigue: switch to a hammer curl with a handle.'], regressions: ['Lighter plate.', 'Smaller range.'], progressions: ['Heavier plate.', 'Slower lowering.'] }, prescription: { progression: 'Pick a plate you can pinch and curl for the target reps with 1-3 reps in reserve (RIR 1-3, clinical opinion); add reps, then a heavier plate.' } },
    kin: { 'Elbow flexion': 'From straight to about 110-120 degrees, keeping the plate clear of the face (clinical opinion)', 'Forearm rotation': 'Neutral, thumb up: the pinch grip holds the forearm in the hammer position (clinical opinion)' },
    post: (m) => { m.guides[0].label = 'Thumb leads the plate up'; m.guides[1].normBand = [30, 125]; },
    muscles: { target: [...both('biceps'), ...both('forearm_flexors')], synergist: both('forearm_extensors'), stabilizer: [...both('ant_deltoid'), 'core'] },
    notes: { forearm_flexors: 'Pinch the plate rim (finger and thumb flexors) and help bend the elbow.', biceps: 'Bend the elbow with the forearm in a neutral, thumb-up position.' },
  },
  'bodyweight-triceps-extension-from-plank-position': {
    tpl: 'close-grip-push-up', name: 'Bodyweight Triceps Extension from Plank Position', url: GV('16059-bodyweight-triceps-extension-from-plank-position'), aliases: ['Bodyweight skull crusher (floor)', 'Plank triceps extension', 'Forearm-to-hand triceps press'],
    ex: { bodyPart: 'Upper arms (triceps)', secondaryBodyParts: ['Core', 'Chest'], difficulty: 'Advanced' },
    cues: [['setup', 'High plank with the hands a little ahead of the shoulders and close together, body straight.'], ['lower', 'Breathe in and bend the elbows to lower the forearms toward the floor, elbows pointing back.'], ['bottom', 'Forearms just above or touching the floor, body still straight.'], ['press', 'Breathe out and press through the palms to straighten the arms.'], ['reset', 'Arms straight, brace, repeat.']],
    mistakes: [['Hips piking up', 'Keep one line from heels to head.'], ['Elbows flaring out', 'Keep the elbows pointing back toward the feet.'], ['Dropping onto the elbows', 'Lower slowly; the triceps control the whole way.']],
    safetyEx: { safety: { regressions: ['Hands on a bench (incline version).', 'From the knees.'], progressions: ['Hands further ahead of the shoulders.', 'Feet raised.', 'Weighted vest.'] }, prescription: { progression: 'More reps, then hands further forward, then feet raised' } },
    muscles: { target: both('triceps'), synergist: [...both('ant_deltoid'), ...both('pec'), ...both('serratus')], stabilizer: ['core', ...both('obliques'), ...both('glute_max'), ...both('quads'), ...both('lats')] },
    notes: { triceps: 'Straighten the elbows to lift the body from the forearms back to straight arms (an extension under body weight, like a skull crusher).', lats: 'Hold the upper arms steady while the elbows bend.' },
  },
  'air-pillow-balance-counterbalanced-skater-squat': {
    tpl: 'bodyweight-single-leg-squat', name: 'Air Pillow Balance Counterbalanced Skater Squat', url: GV('19422-air-pillow-balance-counterbalanced-skater-squat'), aliases: ['Skater squat on a balance cushion', 'Counterbalanced skater squat on an air pillow'],
    ex: { equipment: ['Body weight', 'Air pillow (balance cushion)'], difficulty: 'Advanced' },
    cues: [['setup', 'Stand on the air pillow on one foot, other knee bent with the foot behind you, arms forward.'], ['lower', 'Breathe in and squat on the standing leg, the back knee travelling down behind you, arms reaching forward to counterbalance.'], ['bottom', 'Back knee just above the floor, standing knee over the toes, chest over the knee.'], ['rise', 'Breathe out and drive through the standing foot to stand.'], ['reset', 'Steady on the pillow and repeat; then switch legs.']],
    post: knee(92, 108, 'Standing knee about 100'),
    kin: { 'Stance knee': 'About 90-100 degrees at the bottom of a skater squat', 'Free leg': 'Back knee bent about 90-100 degrees, travelling down behind the body toward the floor' },
    mistakes: [['Knee caving inward', 'Keep the standing knee over the second toe.'], ['Crashing the back knee', 'Lower under control, knee just above the floor.'], ['Standing heel lifting', 'Keep the whole foot on the pillow.']],
  },
};

if (require.main === module) {
  for (const [id, s] of Object.entries(SPECS)) { make(id, s); console.log('meta', id); }
}
module.exports = { make, SPECS, scaleAct };
