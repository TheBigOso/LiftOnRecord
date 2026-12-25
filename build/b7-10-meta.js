// Writes build/meta/<id>.json for package b7-10 (batch 7). Two ways:
//   derive(baseId, spec): start from the meta of the closest existing module (its timeline, kinematics rows, checks, camera
//     and activation curves match the author it was copied from) and replace the identity, reference, cues, mistakes,
//     safety and equipment; extra muscles get a curve scaled from a listed one.
//   G.build(spec): a fresh meta from a compact spec (build/families/g3-meta.js).
// Sources are only ones the library already cites (looked up by id). Run: node build/b7-10-meta.js [id ...]
const fs = require('fs');
const path = require('path');
const G = require('./families/g3-meta');
const META = path.join(__dirname, 'meta');
const S = {};
const LISTING = 'Video (title and number from the package list; the page could not be read from this environment, so the movement follows the exercise name and standard coaching)';
const gvRef = (n, slug, title) => ({ source: '', productRef: String(n), title, url: '', listing: LISTING, note: '' });
const gvG = (n, slug, title) => [String(n), '', title, false];
const mus = G.mus;
const clone = (o) => JSON.parse(JSON.stringify(o));

function derive(baseId, o) {
  const m = JSON.parse(fs.readFileSync(path.join(META, `${baseId}.json`), 'utf8')), e = m.exercise;
  const [n, slug, title] = o.ref;
  e.id = o.id; e.name = o.name; e.aliases = o.aliases || [];
  e.reference = gvRef(n, slug, title);
  for (const k of ['bodyPart', 'secondaryBodyParts', 'equipment', 'difficulty', 'mechanics', 'plane', 'laterality', 'authoredSide']) if (o[k] != null) e[k] = o[k];
  if (o.muscles) {
    const old = new Set([...e.muscles.target, ...e.muscles.synergist, ...e.muscles.stabilizer]);
    e.muscles = { target: mus(o.muscles.target), synergist: mus(o.muscles.synergist), stabilizer: mus(o.muscles.stabilizer) };
    if (o.muscles.lengthened) e.muscles.lengthened = mus(o.muscles.lengthened);
    const all = [...e.muscles.target, ...e.muscles.synergist, ...e.muscles.stabilizer];
    for (const k of Object.keys(m.activation)) if (!all.includes(k)) delete m.activation[k];
    // new muscles: copy a listed curve (o.curveFrom[muscle] or the first stabilizer that existed), scaled
    for (const mm of all) if (!m.activation[mm]) {
      const [src, sc] = (o.curveFrom && (o.curveFrom[mm] || o.curveFrom[mm.replace(/_[rl]$/, '')])) || [[...old].find((x) => m.activation[x]), 0.6];
      const from = m.activation[src] || Object.values(m.activation)[0];
      m.activation[mm] = from.map(([t, v]) => [t, +Math.min(1, v * sc).toFixed(2)]);
    }
    if (e.muscleNotes) for (const k of Object.keys(e.muscleNotes)) if (!all.includes(k)) delete e.muscleNotes[k];
  }
  if (o.notes) { e.muscleNotes = e.muscleNotes || {}; for (const [k, v] of Object.entries(o.notes)) for (const mm of mus([k])) e.muscleNotes[mm] = v; }
  if (o.breathing) e.breathing = { pattern: o.breathing[0], cadence: o.breathing[1] };
  if (o.rx) e.prescription = { sets: o.rx[0], reps: o.rx[1], tempo: o.rx[2], frequency: o.rx[3], progression: o.rx[4] };
  if (o.phases) { // new timeline: [[id, label, start, end, breath, effort]]; cues follow the phases; activation regenerated
    const ph = o.phases.map(([id, label, start, end, breath, e2, endE], i) => ({ id, label, start, end, breath, cue: `c${i + 1}`, e: e2, endE }));
    m.timeline.phases = ph.map(({ id, label, start, end, breath, cue }) => ({ id, label, start, end, breath, cue })); m.timeline.duration = ph[ph.length - 1].end;
    e.cues = ph.map((q, i) => ({ id: q.cue, phase: q.id, text: (o.cues || [])[i] || '' }));
    m.activation = G.activation(e.muscles, ph, o.level || {});
  }
  if (o.cues && !o.phases) { if (o.cues.length !== e.cues.length) throw new Error(`${o.id}: ${e.cues.length} cues needed`); e.cues.forEach((c, i) => { c.text = o.cues[i]; }); }
  if (o.phaseLabels) m.timeline.phases.forEach((p, i) => { if (o.phaseLabels[i]) p.label = o.phaseLabels[i]; });
  if (o.mistakes) e.mistakes = o.mistakes.map(([a, b], i) => ({ id: `m${i + 1}`, mistake: a, fix: b }));
  if (o.kinNorm) for (const [pre, norm] of Object.entries(o.kinNorm)) { const k = e.kinematics.find((x) => x.measure.startsWith(pre)); if (k) k.norm = norm; }
  if (o.kinAdd) for (const [measure, norm, src = []] of o.kinAdd) e.kinematics.push({ measure, setup: '', peak: '', norm, sources: src });
  if (o.kinDrop) e.kinematics = e.kinematics.filter((k) => !o.kinDrop.some((d) => k.measure.startsWith(d)));
  // sources: the base's other sources (minus o.dropSources), then o.sources
  const keep = (e.sources || []).filter((s) => s.id !== 'movement-reference' && !(o.dropSources || []).includes(s.id));
  const extra = (o.sources || []).filter((id) => !keep.some((s) => s.id === id)).map(G.source);
  e.sources = [...keep, ...extra];
  const ids = e.sources.map((s) => s.id);
  for (const k of e.kinematics) k.sources = (k.sources || []).filter((s) => ids.includes(s));
  if (o.safety) e.safety = Object.assign({ cautions: [], modify: [], regressions: [], progressions: [] }, o.safety);
  if (!e.safety.cautions.some((c) => /EMG/.test(c))) e.safety.cautions.push('Muscle glow colours and activation curves are illustrative, not measured EMG.');
  if (o.guides) m.guides = o.guides;
  if (o.checks) Object.assign(m.checks, o.checks);
  if (!o.keepProps) m.props = [];
  return m;
}
const add = (id, fn) => { S[id] = fn; };

/* ================= lunges ================= */
const LUNGE_MUS = (extraStab = []) => ({ target: ['quads*', 'glute_max*'], synergist: ['adductors*', 'hamstrings*', 'calves*'], stabilizer: ['glute_med*', 'core', 'spinal_extensors*', ...extraStab] });
const KB_SAFE = 'Use a kettlebell you can hold in position for the whole set; set it down between sets rather than dropping it.';
add('kettlebell-goblet-forward-backward-lunge', () => derive('barbell-forward-backward-lunge', {
  id: 'kettlebell-goblet-forward-backward-lunge', name: 'Kettlebell Goblet Forward Backward Lunge', aliases: ['Goblet forward and reverse lunge', 'Kettlebell goblet front-to-back lunge', 'Goblet pendulum lunge'],
  ref: [19611, 'kettlebell-goblet-forward-backward-lunge-male', 'Kettlebell Goblet Forward Backward Lunge'], equipment: ['Kettlebell'], difficulty: 'Intermediate',
  muscles: LUNGE_MUS(['biceps*', 'ant_deltoid*']), curveFrom: { biceps: ['core', 0.7], ant_deltoid: ['core', 0.7] },
  notes: { biceps: 'Hold the bell by the horns at the chest (isometric).', ant_deltoid: 'Keep the elbows under the bell and the bell against the chest (isometric).', core: 'The load in front of the chest asks the trunk to stay tall through both lunges (clinical opinion).' },
  cues: ['Hold a kettlebell by the horns against the chest, elbows down, feet hip width; stand tall.', 'Brace and take a long step forward with the right foot, heel first.', 'Lower until the front knee is about 90 degrees and the back knee is just above the floor; chest tall behind the bell.', 'Push off the right foot back to standing.', 'Without stopping, step the same foot straight back onto its ball.', 'Lower with the left as the front leg; keep the bell close to the chest.', 'Drive through the left heel and step the right foot back in.', 'Stand tall and reset; repeat on the same leg, then switch.'],
  mistakes: [['Bell drifting away from the chest', 'Keep the elbows tucked and the bell touching the sternum; it keeps the trunk upright.'], ['Short, choppy steps', 'Step long enough that the front shin stays fairly vertical.'], ['Pausing to rebalance between the two halves', 'Pass the foot under the hip in one smooth swing; slow down if balance goes.'], ['Back knee slamming into the floor', 'Lower under control and stop just above the floor.']],
  safety: { cautions: [KB_SAFE, 'Clear a strip of floor in front of and behind you for the two steps.', 'Stop if sharp knee or hip pain, numbness or giving-way occurs.'], modify: ['Balance: do the forward and backward halves as separate sets.', 'Knee pain: shorter range or the backward half only.'], regressions: ['Bodyweight forward and reverse lunge.', 'Goblet reverse lunge.'], progressions: ['Heavier kettlebell.', 'Double kettlebell front rack forward backward lunge.'] },
}));
add('kettlebell-ipsilateral-reverse-lunge', () => derive('bodyweight-rear-lunge', {
  id: 'kettlebell-ipsilateral-reverse-lunge', name: 'Kettlebell Ipsilateral Reverse Lunge', aliases: ['Single kettlebell reverse lunge, same-side load', 'Ipsilateral loaded reverse lunge', 'One-arm kettlebell reverse lunge'],
  ref: [18163, 'kettlebell-ipsilateral-reverse-lunge-male', 'Kettlebell Ipsilateral Reverse Lunge'], equipment: ['Kettlebell'], difficulty: 'Beginner', laterality: 'Unilateral', authoredSide: 'right',
  muscles: LUNGE_MUS(['obliques*', 'forearm_flexors_r', 'upper_traps_r']), curveFrom: { obliques: ['core', 0.9], forearm_flexors_r: ['core', 1], upper_traps_r: ['core', 0.8] },
  notes: { obliques: 'The bell on one side pulls the trunk sideways; the obliques and quadratus lumborum keep it level (clinical opinion).', forearm_flexors_r: 'Grip the handle (isometric).', upper_traps_r: 'Keeps the loaded shoulder from being pulled down (isometric).', glute_med: 'Holds the pelvis level against the one-sided load on the narrow base.' },
  cues: ['Hold one kettlebell in the right hand at arm length beside the thigh, left hand on the hip; feet hip width.', 'Shift onto the right foot and step the left foot straight back onto its ball.', 'Lower the back knee toward the floor; right knee over the foot, shoulders level.', 'Drive through the right heel and bring the left foot back in.', 'Stand tall and reset; finish the set, then switch the bell and the legs.'],
  phaseLabels: ['Stand, bell in the right hand'],
  mistakes: [['Leaning toward the bell', 'Keep the shoulders level; the trunk stays vertical.'], ['Back foot landing on the heel or too close', 'Step long and land on the ball of the foot.'], ['Front knee caving in', 'Push the knee out over the middle toes.'], ['Shrugging the loaded shoulder', 'Let the arm hang long with the shoulder down and back.']],
  kinAdd: [['Load', 'Kettlebell in the hand on the same side as the working (front) leg; ipsilateral loading (clinical opinion)']],
  safety: { cautions: [KB_SAFE, 'Stop if sharp knee or hip pain, numbness or giving-way occurs.'], modify: ['Balance: hold a support with the free hand.', 'Knee pain: shorter step down.'], regressions: ['Bodyweight reverse lunge.'], progressions: ['Heavier kettlebell.', 'Kettlebell ipsilateral reverse lunge high knee.'] },
}));
add('kettlebell-ipsilateral-reverse-lunge-high-knee', () => derive('bodyweight-rear-lunge', {
  id: 'kettlebell-ipsilateral-reverse-lunge-high-knee', name: 'Kettlebell Ipsilateral Reverse Lunge High Knee', aliases: ['Reverse lunge to knee drive with a kettlebell', 'Kettlebell reverse lunge to high knee', 'Same-side loaded lunge to knee raise'],
  ref: [23074, 'kettlebell-ipsilateral-reverse-lunge-high-knee-male', 'Kettlebell Ipsilateral Reverse Lunge High Knee'], equipment: ['Kettlebell'], difficulty: 'Intermediate', laterality: 'Unilateral', authoredSide: 'right',
  muscles: { target: ['quads*', 'glute_max*'], synergist: ['adductors*', 'hamstrings*', 'calves*', 'hip_flexors_l'], stabilizer: ['glute_med*', 'core', 'spinal_extensors*', 'obliques*', 'forearm_flexors_r', 'upper_traps_r'] },
  curveFrom: { obliques: ['core', 0.9], forearm_flexors_r: ['core', 1], upper_traps_r: ['core', 0.8], hip_flexors_l: ['glute_max_r', 0.6] },
  notes: { hip_flexors_l: 'Drives the back knee up to hip height.', obliques: 'Keep the trunk level against the one-sided bell (clinical opinion).', glute_med: 'Holds the pelvis level while balancing on the front leg at the top.', forearm_flexors_r: 'Grip the handle (isometric).', upper_traps_r: 'Keeps the loaded shoulder set (isometric).' },
  cues: ['Hold one kettlebell in the right hand beside the thigh, left hand on the hip; feet hip width.', 'Step the left foot straight back onto its ball.', 'Lower the back knee toward the floor, right knee over the foot.', 'Drive through the right heel and swing the left knee up to hip height; balance a moment on the right leg.', 'Lower the left foot beside the right and stand tall; repeat on the same side.'],
  phaseLabels: ['Stand, bell in the right hand', null, null, 'Drive up to a high knee'],
  mistakes: [['Leaning toward the bell', 'Keep the shoulders level and the trunk tall.'], ['Knee drive with a rounded back', 'Lift the knee only as high as you can with the trunk tall.'], ['Rushing the balance at the top', 'Pause a beat on the front leg before lowering.'], ['Front knee caving in', 'Push the knee out over the middle toes.']],
  kinAdd: [['High knee', 'Back thigh driven to about horizontal (hip about 90 degrees), standing knee nearly straight (clinical opinion)'], ['Load', 'Kettlebell on the same side as the working (front) leg (clinical opinion)']],
  checks: { stillJoints: [] },
  safety: { cautions: [KB_SAFE, 'Have a wall or rack within reach for balance.', 'Stop if sharp knee or hip pain occurs.'], modify: ['Balance: touch a support with the free hand.', 'Skip the knee drive and just stand up.'], regressions: ['Kettlebell ipsilateral reverse lunge.', 'Bodyweight reverse lunge to knee drive.'], progressions: ['Heavier kettlebell.', 'Add a calf raise on the standing leg at the top.'] },
}));
add('kettlebell-clean-grip-reverse-lunge', () => derive('bodyweight-rear-lunge', {
  id: 'kettlebell-clean-grip-reverse-lunge', name: 'Kettlebell Clean Grip Reverse Lunge', aliases: ['Kettlebell front rack reverse lunge (one arm)', 'Racked kettlebell reverse lunge', 'Single kettlebell rack reverse lunge'],
  ref: [19222, 'kettlebell-clean-grip-reverse-lunge-male', 'Kettlebell Clean Grip Reverse Lunge'], equipment: ['Kettlebell'], difficulty: 'Intermediate', laterality: 'Unilateral', authoredSide: 'right',
  muscles: LUNGE_MUS(['obliques*', 'ant_deltoid_r', 'biceps_r']), curveFrom: { obliques: ['core', 0.9], ant_deltoid_r: ['core', 0.9], biceps_r: ['core', 0.8] },
  notes: { obliques: 'A bell racked on one side asks the trunk not to lean or twist (clinical opinion).', ant_deltoid_r: 'Holds the racked bell at the shoulder (isometric).', biceps_r: 'Keeps the elbow folded in the rack (isometric).' },
  cues: ['Clean the kettlebell to the right rack: handle in the palm, bell on the back of the forearm, elbow tucked against the ribs; left hand on the hip.', 'Shift onto the right foot and step the left foot straight back onto its ball.', 'Lower the back knee toward the floor; the racked bell stays still.', 'Drive through the right heel and bring the left foot back in.', 'Stand tall and reset; finish the set, then switch sides.'],
  phaseLabels: ['Stand, bell racked on the right'],
  mistakes: [['Elbow drifting away from the body', 'Keep the elbow tucked on the ribs so the bell rests on the forearm.'], ['Bent wrist under the bell', 'Keep the wrist straight; the handle sits diagonally across the palm.'], ['Leaning away from the bell', 'Stay tall and square.'], ['Back knee slamming into the floor', 'Lower under control.']],
  kinAdd: [['Rack', 'Fist in front of the shoulder, forearm vertical, elbow against the ribs, bell resting on the forearm (clinical opinion)']],
  safety: { cautions: [KB_SAFE, 'Clean the bell to the rack before stepping; lower it to the floor between sets.', 'Stop if sharp knee or hip pain occurs.'], modify: ['Wrist discomfort: a lighter bell or a goblet hold.'], regressions: ['Goblet reverse lunge.', 'Bodyweight reverse lunge.'], progressions: ['Double kettlebell front rack reverse lunge.', 'Heavier kettlebell.'] },
}));
add('kettlebell-front-rack-walking-lunge', () => derive('walking-lunge', {
  id: 'kettlebell-front-rack-walking-lunge', name: 'Kettlebell Front Rack Walking Lunge', aliases: ['Double kettlebell front rack walking lunge', 'Racked kettlebell walking lunge', 'Front-loaded walking lunge with kettlebells'],
  ref: [25818, 'kettlebell-front-rack-walking-lunge-male', 'Kettlebell Front Rack Walking Lunge'], equipment: ['Kettlebell (pair)'], difficulty: 'Intermediate',
  muscles: LUNGE_MUS(['ant_deltoid*', 'biceps*', 'rhomboids_midtrap*']), curveFrom: { ant_deltoid: ['core', 0.9], biceps: ['core', 0.8], rhomboids_midtrap: ['core', 0.7] },
  notes: { ant_deltoid: 'Hold the racked bells at the shoulders (isometric).', biceps: 'Keep the elbows folded in the rack.', rhomboids_midtrap: 'Keep the upper back from rounding under the front load (clinical opinion).', core: 'Front-loaded bells keep the trunk upright and braced (clinical opinion).' },
  cues: ['Clean two kettlebells to the front rack: bells on the backs of the forearms, elbows tucked, chest tall.', 'Step forward with the right foot into a lunge; the left heel rolls up; back knee just above the floor.', 'Drive up and step the left foot through beside the right.', 'Step forward with the left foot into the next lunge.', 'Rise, step through and keep walking; set the bells down after the last step.'],
  phaseLabels: ['Stand, bells racked'],
  mistakes: [['Elbows flaring out', 'Keep them tucked against the ribs so the bells rest on the forearms.'], ['Trunk folding forward', 'Keep the chest tall; the rack should stay over the hips.'], ['Narrow, tightrope steps', 'Keep the feet about hip width apart side to side.'], ['Back knee slamming into the floor', 'Lower under control.']],
  kinAdd: [['Rack', 'Fists in front of the shoulders, forearms vertical, elbows against the ribs, bells on the forearms (clinical opinion)']],
  safety: { cautions: [KB_SAFE, 'Clear a straight path of several metres.', 'Stop if sharp knee or hip pain occurs.'], modify: ['Wrist discomfort: goblet hold.', 'Balance: shorter steps.'], regressions: ['Goblet walking lunge.', 'Bodyweight walking lunge.'], progressions: ['Heavier pair.', 'Front rack walking lunge with a pause at the bottom.'] },
}));

/* ================= squats and step-up ================= */
const RACK2_MUS = ['ant_deltoid*', 'biceps*', 'rhomboids_midtrap*'];
add('kettlebell-double-rack-pistol-squat', () => derive('pistol-squat-to-box', {
  id: 'kettlebell-double-rack-pistol-squat', name: 'Kettlebell Double Rack Pistol Squat', aliases: ['Double kettlebell front rack pistol', 'Racked kettlebell pistol squat', 'Front-loaded single-leg squat with two kettlebells'],
  ref: [21555, 'kettlebell-double-rack-pistol-squat-male', 'Kettlebell Double Rack Pistol Squat'], equipment: ['Kettlebell (pair)'], difficulty: 'Advanced',
  muscles: { target: ['quads*', 'glute_max*'], synergist: ['adductors*', 'calves*'], stabilizer: ['glute_med*', 'spinal_extensors*', 'core', 'obliques*', 'hip_flexors*', ...RACK2_MUS] },
  curveFrom: { ant_deltoid: ['core', 0.9], biceps: ['core', 0.8], rhomboids_midtrap: ['core', 0.8] },
  notes: { ant_deltoid: 'Holds the racked bells at the shoulders (isometric).', biceps: 'Keeps the elbows folded in the rack.', rhomboids_midtrap: 'Keeps the upper back tall under the front load (clinical opinion).', hip_flexors: 'Hold the free leg straight out in front, hardest at the bottom.', core: 'The bells in front act as a counterweight, letting the trunk stay more upright than in a bodyweight pistol (clinical opinion).' },
  cues: ['Clean two kettlebells to the front rack; stand on the right foot with the left leg straight out in front.', 'Breathe in and sit down on one leg, knee tracking over the toes, free leg rising in front.', 'Hold the bottom briefly with the buttocks near the heel; bells and elbows stay tight.', 'Breathe out and drive through the whole foot to stand on the same leg.', 'Stand tall, find your balance, go again; switch legs after the set.'],
  phaseLabels: ['Balance on the right leg, bells racked', 'Sit down on one leg', 'Bottom', 'Stand on one leg', 'Reset'],
  mistakes: [['Heel lifting at the bottom', 'Limit depth to what the ankle allows, or raise the heel on a small plate.'], ['Free heel touching the floor', 'Keep the free leg active and straight; lower only as far as you can hold it up.'], ['Elbows dropping, bells pulling the chest down', 'Keep the elbows tucked and the chest tall.'], ['Knee caving in', 'Push the knee out over the middle toes.']],
  kinDrop: ['Box height'], kinAdd: [['Rack', 'Fists in front of the shoulders, elbows against the ribs, bells on the backs of the forearms (clinical opinion)']],
  guides: [{ id: 'hipPath', kind: 'path', joint: 'pelvis', from: 0.8, to: 2.9, label: 'Hips sit down on one leg' }, { id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', label: 'Stance knee' }],
  safety: { cautions: [KB_SAFE, 'Master the bodyweight pistol (or a pistol to a box) before adding bells.', 'If you lose balance, step the free foot down; keep the bells tight to the body.', 'Stop if sharp knee pain occurs.'], modify: ['Ankle stiffness: a small plate under the heel.', 'Depth: squat to a box.'], regressions: ['Pistol squat to box.', 'Goblet pistol squat with one bell.'], progressions: ['Heavier pair.', 'Pause pistol in the bottom.'] },
}));
const SQ_MUS = (stab) => ({ target: ['quads*', 'glute_max*'], synergist: ['adductors*', 'hamstrings*', 'calves*'], stabilizer: ['spinal_extensors*', 'core', ...stab] });
add('kettlebell-double-rack-squat', () => derive('dumbbell-front-squat', {
  id: 'kettlebell-double-rack-squat', name: 'Kettlebell Double Rack Squat', aliases: ['Double kettlebell front squat', 'Kettlebell front rack squat', 'Two-bell racked squat'],
  ref: [21552, 'kettlebell-double-rack-squat-male', 'Kettlebell Double Rack Squat'], equipment: ['Kettlebell (pair)'], difficulty: 'Intermediate',
  muscles: SQ_MUS(RACK2_MUS), curveFrom: { ant_deltoid: ['core', 0.9], biceps: ['core', 0.8], rhomboids_midtrap: ['core', 0.8] },
  notes: { ant_deltoid: 'Holds the racked bells at the shoulders (isometric).', biceps: 'Keeps the elbows folded in the rack.', rhomboids_midtrap: 'Keeps the upper back tall under the bells (clinical opinion).', core: 'Front loading keeps the trunk upright and braced (Gullett 2009, front squat).' },
  cues: ['Clean two kettlebells to the front rack: bells on the backs of the forearms, elbows tucked, feet about shoulder width.', 'Breathe in and sit down between the heels, knees over the toes, chest tall.', 'Reach thighs about parallel or a bit below without losing the rack.', 'Breathe out and drive up through the whole foot.', 'Stand tall and reset the rack.'],
  phaseLabels: ['Stand tall, bells racked'],
  mistakes: [['Elbows flaring and bells sliding off the forearms', 'Keep the elbows tucked to the ribs; the handles sit diagonally across the palms.'], ['Chest dropping at the bottom', 'Keep the bells over the mid-foot and the eyes forward.'], ['Heels lifting', 'Sit down between the heels and keep the whole foot on the floor.'], ['Knees caving in', 'Push the knees out over the toes.']],
  kinNorm: { Dumbbells: 'Bells racked on the forearms, fists in front of the shoulders (clinical opinion)' },
  safety: { cautions: [KB_SAFE, 'Clean the bells to the rack one at a time or together; lower them between the legs to the floor at the end.', 'Stop if sharp knee or back pain occurs.'], modify: ['Wrist discomfort: one goblet bell instead.', 'Depth: squat to a box.'], regressions: ['Kettlebell goblet squat.', 'Bodyweight squat.'], progressions: ['Heavier pair.', 'Double kettlebell clean and squat.'] },
}));
add('kettlebell-goblet-pulse-squat', () => derive('dumbbell-goblet-squat', {
  id: 'kettlebell-goblet-pulse-squat', name: 'Kettlebell Goblet Pulse Squat', aliases: ['Goblet squat pulses', 'Kettlebell goblet squat with bottom pulses', 'Goblet pulse squat'],
  ref: [18764, 'kettlebell-goblet-pulse-squat-male', 'Kettlebell Goblet Pulse Squat'], equipment: ['Kettlebell'], difficulty: 'Beginner',
  muscles: SQ_MUS(['glute_med*', 'biceps*', 'ant_deltoid*']),
  phases: [['setup', 'Stand tall, bell at the chest', 0, 0.8, 'natural', 0.15], ['lower', 'Lower', 0.8, 2.6, 'inhale', 0.6], ['pulse', 'Pulse in the bottom', 2.6, 4.9, 'natural', 0.9], ['rise', 'Drive up', 4.9, 6.0, 'exhale', 1, 0.3], ['reset', 'Stand, reset', 6.0, 6.8, 'natural', 0.15]],
  level: { quads: 0.8, glute_max: 0.7 },
  notes: { biceps: 'Hold the bell by the horns at the chest (isometric).', ant_deltoid: 'Keep the bell against the chest (isometric).', quads: 'Stay under tension through the short pulses near the bottom, where the knee extensors work hardest.' },
  cues: ['Hold a kettlebell by the horns against the chest, elbows down, feet about shoulder width, toes slightly out.', 'Breathe in and sit down between the heels to just below parallel.', 'Pulse: rise a few centimetres and sink back, three times, staying low and under tension.', 'Breathe out and drive up to standing.', 'Stand tall and reset.'],
  mistakes: [['Pulses turning into full reps', 'Keep each pulse short, a hand width or less.'], ['Chest dropping during the pulses', 'Keep the bell against the sternum and the eyes forward.'], ['Bouncing off the bottom', 'Move under control; the pulses should be smooth.'], ['Knees caving in', 'Push the knees out over the toes.']],
  kinNorm: { Dumbbell: 'Bell held by the horns against the sternum, elbows down inside the knees (clinical opinion)' },
  kinAdd: [['Pulses', 'Short pulses in the bottom range keep the muscles under tension (clinical opinion)']],
  safety: { cautions: [KB_SAFE, 'Stop if sharp knee or hip pain occurs.'], modify: ['Knee discomfort: pulse a little higher.'], regressions: ['Bodyweight pulse squat.', 'Kettlebell goblet squat.'], progressions: ['Heavier kettlebell.', 'More pulses per rep.'] },
}));
add('kettlebell-goblet-lateral-step-up', () => derive('lateral-step-up', {
  id: 'kettlebell-goblet-lateral-step-up', name: 'Kettlebell Goblet Lateral Step-up', aliases: ['Goblet lateral step-up', 'Kettlebell side step-up', 'Goblet lateral box step-up'],
  ref: [18775, 'kettlebell-goblet-lateral-step-up-male', 'Kettlebell Goblet Lateral Step-up'], equipment: ['Kettlebell', 'Box'], keepProps: true,
  muscles: { target: ['quads*', 'glute_max*', 'glute_med*'], synergist: ['adductors*', 'hamstrings*', 'calves*'], stabilizer: ['core', 'spinal_extensors*', 'obliques*', 'biceps*', 'ant_deltoid*'] },
  curveFrom: { biceps: ['core', 0.8], ant_deltoid: ['core', 0.8], obliques: ['core', 0.9] },
  notes: { biceps: 'Hold the bell by the horns at the chest (isometric).', ant_deltoid: 'Keep the bell against the chest (isometric).' },
  cues: ['Stand side-on to a box, right foot flat on top, holding a kettlebell by the horns against the chest.', 'Push through the right heel until the right leg is straight, standing over the box foot.', 'Stand tall on one leg, the left foot hovering beside the box.', 'Lower slowly until the left heel taps the floor.', 'Tap and repeat; switch sides after the set.'],
  phaseLabels: ['Right foot on the box, bell at the chest'],
  mistakes: [['Pushing off the floor foot', 'Let the floor foot only tap; the box leg does the work.'], ['Bell drifting from the chest', 'Keep the elbows down and the bell on the sternum.'], ['Box knee caving in', 'Keep the knee over the middle toes.'], ['Dropping down fast', 'Take about two seconds to lower.']],
  safety: { cautions: [KB_SAFE, 'Use a stable box that cannot slide or tip.', 'Stop if sharp knee pain occurs.'], modify: ['Lower box.'], regressions: ['Bodyweight lateral step-up.'], progressions: ['Heavier kettlebell.', 'Higher box.'] },
}));

/* ================= upper body ================= */
add('kettlebell-neutral-grip-bench-press', () => derive('dumbbell-lying-hammer-press', {
  id: 'kettlebell-neutral-grip-bench-press', name: 'Kettlebell Neutral Grip Bench Press', aliases: ['Kettlebell hammer bench press', 'Double kettlebell neutral-grip press', 'Kettlebell bench press, palms facing'],
  ref: [16563, 'kettlebell-neutral-grip-bench-press-male', 'Kettlebell Neutral grip Bench Press'], equipment: ['Kettlebell (pair)', 'Flat bench'], keepProps: true,
  notes: { forearm_flexors: 'Grip the handles with the bells resting on the outside of the forearms; the offset bell asks more of the wrist stabilisers than a dumbbell (clinical opinion).' },
  cues: ['Lie on a flat bench, feet planted; press two kettlebells up over the shoulders, palms facing each other, bells resting on the outside of the forearms.', 'Breathe in and lower the bells beside the lower chest, elbows tucked about 30 degrees, forearms vertical.', 'Pause with the handles just above chest level; wrists straight.', 'Breathe out and press straight up over the shoulders.', 'Hold the top with the arms straight but not locked.'],
  phaseLabels: ['Arms straight over the shoulders', null, 'Bells beside the chest'],
  mistakes: [['Wrists bending back under the bells', 'Keep the wrists straight, the handle low in the palm.'], ['Elbows flaring wide', 'Keep the elbows about 30 degrees from the trunk.'], ['Bells banging together at the top', 'Press straight up over the shoulders.'], ['Hips lifting off the bench', 'Keep the glutes down and the feet planted.']],
  safety: { cautions: ['Get the bells into position from the floor one at a time (or have a spotter hand them over); lower them to the chest and roll up, or set them down beside the bench at the end.', 'Keep the wrists straight; the bell can tip the hand backward.', 'Stop if sharp shoulder pain occurs.'], modify: ['Wrist discomfort: lighter bells or dumbbells.'], regressions: ['Kettlebell floor press.', 'Dumbbell hammer press.'], progressions: ['Heavier pair.', 'Alternating kettlebell bench press.'] },
}));

add('trap-bar-standing-shrug', () => derive('dumbbell-shrug', {
  id: 'trap-bar-standing-shrug', name: 'Trap Bar Standing Shrug', aliases: ['Hex bar shrug', 'Trap bar shrug', 'Hexagonal bar shrug'],
  ref: [11697, 'trap-bar-standing-shrug-male', 'Trap Bar Standing Shrug'], equipment: ['Trap bar'], difficulty: 'Beginner',
  notes: { upper_traps: 'Elevate the shoulder girdles; the neutral grip beside the body lets the bar travel straight up.' },
  cues: ['Stand inside a trap bar, feet hip width; hold the side handles with a neutral grip, arms long, chest tall.', 'Breathe out and lift the shoulders straight up toward the ears.', 'Pause at the top for a second; arms stay straight.', 'Breathe in and lower slowly to a full stretch.', 'Stay tall and repeat; deadlift the bar back to the floor at the end.'],
  mistakes: [['Rolling the shoulders', 'Move straight up and down; rolling adds nothing.'], ['Bending the elbows to lift', 'Keep the arms long; only the shoulders move.'], ['Leaning back or bouncing with the knees', 'Stand tall and still.'], ['Chin poking forward', 'Keep the head level, eyes forward.']],
  sources: ['swinton2011', 'pizzari2014'],
  safety: { cautions: ['Lift the bar from the floor with a trap bar deadlift (flat back) and set it down the same way.', 'Stop if neck pain, tingling or headache occurs.'], modify: ['Straps if grip fails before the traps.'], regressions: ['Dumbbell shrug.'], progressions: ['Heavier load.', 'Longer pause at the top.'] },
}));

add('ez-bar-lying-straight-arms-pullover', () => derive('dumbbell-straight-arm-pullover', {
  id: 'ez-bar-lying-straight-arms-pullover', name: 'EZ Bar Lying Straight Arms Pullover', aliases: ['EZ bar straight-arm pullover', 'EZ curl bar pullover on a flat bench', 'Lying EZ bar pullover'],
  ref: [21509, 'ez-bar-lying-straight-arms-pullover-male', 'Ez Bar Lying Straight Arms Pullover'], equipment: ['EZ curl bar', 'Flat bench'], keepProps: true,
  cues: ['Lie along a flat bench, feet planted; hold an EZ bar over the chest with an overhand grip on the outer bends, arms straight.', 'Breathe in and lower the bar in a long arc behind the head, arms straight, until the arms are about in line with the body.', 'Pause in the stretch with the ribs down and the lower back on the bench.', 'Breathe out and pull the bar back over the chest with straight arms.', 'Hold over the chest and repeat.'],
  phaseLabels: [null, null, null, null, null],
  mistakes: [['Bending the elbows to bring the bar back', 'Keep a small fixed elbow bend; the shoulders do the work.'], ['Arching the lower back at the bottom', 'Keep the ribs down; go only as far as the shoulders allow.'], ['Bar coming down onto the face', 'Move in an arc: up over the chest first, then back behind the head.'], ['Too heavy a bar', 'Use a light load; this is a long-lever movement.']],
  kinNorm: { Grip: 'Overhand on the outer bends of the EZ bar, about shoulder width (clinical opinion)' },
  safety: { cautions: ['Use a light bar; have someone hand it to you or roll it up from the thighs.', 'Stop if the shoulder pinches or the lower back arches.'], modify: ['Smaller range: stop with the arms at head level.'], regressions: ['Dumbbell straight-arm pullover.'], progressions: ['Slow 3-second lowering.'] },
}));

add('barbell-deadstop-row-with-rack', () => derive('barbell-bent-over-wide-grip-row', {
  id: 'barbell-deadstop-row-with-rack', name: 'Barbell Deadstop Row with Rack', aliases: ['Dead-stop barbell row from safety pins', 'Pin row', 'Barbell row from the rack pins'],
  ref: [21100, 'barbell-deadstop-row-with-rack-male', 'Barbell Deadstop Row with Rack'], equipment: ['Barbell', 'Power rack'],
  muscles: { target: ['lats*', 'rhomboids_midtrap*', 'post_deltoid*'], synergist: ['biceps*', 'infraspinatus*', 'upper_traps*', 'forearm_flexors*'], stabilizer: ['spinal_extensors*', 'hamstrings*', 'glute_max*', 'core'] },
  notes: { lats: 'Pull the upper arms back along the sides with the elbows closer in than a wide-grip row.', spinal_extensors: 'Hold the hinge; the dead stop on the pins takes the load off for a moment each rep, then the back must re-brace (clinical opinion).' },
  cues: ['Set the safety pins at about mid-shin; hinge with a flat back, trunk about 35 degrees above level, overhand grip a little wider than the shoulders on the bar resting on the pins.', 'Brace and row the bar off the pins to the lower ribs, elbows back at about 45 degrees.', 'Squeeze the shoulder blades together for a moment.', 'Lower the bar under control back onto the pins.', 'Let the bar settle fully on the pins (dead stop), re-brace, and row again.'],
  phaseLabels: ['Hinge, bar on the pins', 'Row off the pins', null, 'Lower to the pins', 'Dead stop on the pins'],
  mistakes: [['Bouncing the bar off the pins', 'Let it come to a full stop each rep; that is the point of the exercise.'], ['Standing up as you row', 'Hold the hinge angle; only the arms and shoulder blades move.'], ['Rounding the back to reach the bar', 'Set the pins high enough that you can reach the bar with a flat back.'], ['Yanking the bar with the lower back', 'Brace before each pull and row smoothly.']],
  safety: { cautions: ['Set the pins so the bar rests about mid-shin with your back flat; the bar must sit across both pins.', 'Stand far enough inside the rack that the uprights do not interfere with the bar path.', 'Stop if back pain occurs.'], modify: ['Lower back fatigue: chest-supported row.'], regressions: ['Dumbbell bent-over row.', 'Chest-supported row.'], progressions: ['Heavier bar.', 'Pendlay row from the floor.'] },
}));

/* ================= core ================= */
add('kettlebell-strong-russian-twist', () => derive('russian-twist', {
  id: 'kettlebell-strong-russian-twist', name: 'Kettlebell Strong Russian Twist', aliases: ['Kettlebell Russian twist', 'Weighted Russian twist with a kettlebell', 'Seated kettlebell twist'],
  ref: [22534, 'kettlebell-strong-russian-twist-male', 'Kettlebell Strong Russian Twist'], equipment: ['Kettlebell', 'Mat'], difficulty: 'Intermediate',
  muscles: { target: ['obliques*', 'core'], synergist: ['hip_flexors*'], stabilizer: ['spinal_extensors*', 'ant_deltoid*', 'forearm_flexors*'] },
  curveFrom: { ant_deltoid: ['core', 0.5], forearm_flexors: ['core', 0.5] },
  notes: { obliques: 'Rotate the trunk against the inertia of the bell, braking it at the end of each turn.', ant_deltoid: 'Hold the bell out in front of the chest (isometric).', forearm_flexors: 'Grip the handle with both hands.' },
  cues: ['Sit with the knees bent and the heels down, lean back about 45 degrees with a long spine, holding a kettlebell by the handle in both hands in front of the chest.', 'Turn the chest and the bell to the right, the bell travelling toward the floor beside the hip.', 'Turn through the middle to the left; the knees and feet stay still.', 'Turn right again under control.', 'Turn left again; keep the lean.', 'Come back to the middle and sit up to rest.'],
  mistakes: [['Swinging only the arms', 'Turn the ribcage; the bell stays in front of the chest.'], ['Rounding the back as you tire', 'Keep a long spine; reduce the lean or the load.'], ['Knees swaying side to side', 'Keep the knees and feet still.'], ['Slamming the bell into the floor', 'Stop a few centimetres above the floor and change direction smoothly.']],
  kinNorm: { Hands: 'Both hands on the handle, bell in front of the chest, travelling beside the hip (clinical opinion)' },
  safety: { cautions: ['Rotation under load adds spine stress; skip it with back pain or a disc problem (McGill 1998, Marshall 2010).', 'Use a light bell and stop the bell before it hits the floor.'], modify: ['Reduce the lean or keep the bell closer to the chest.'], regressions: ['Bodyweight Russian twist.'], progressions: ['Heavier bell.', 'Feet off the floor.'] },
  sources: ['mcgill1998', 'marshall2010'],
}));

add('kettlebell-pullover-dead-bug', () => derive('dead-bug', {
  id: 'kettlebell-pullover-dead-bug', name: 'Kettlebell Pullover Dead Bug', aliases: ['Dead bug with kettlebell pullover', 'Kettlebell dead bug pullover', 'Weighted pullover dead bug'],
  ref: [20953, 'kettlebell-pullover-dead-bug-male', 'Kettlebell Pullover Dead Bug'], equipment: ['Kettlebell', 'Mat'], difficulty: 'Intermediate',
  muscles: { target: ['core', 'obliques*'], synergist: ['hip_flexors*', 'lats*'], stabilizer: ['quads*', 'ant_deltoid*', 'triceps*', 'serratus*'] },
  curveFrom: { lats: ['core', 0.7], triceps: ['ant_deltoid_r', 1], serratus: ['ant_deltoid_r', 0.9] },
  notes: { lats: 'Lengthen as the bell goes overhead and pull it back over the chest.', core: 'The bell travelling overhead and the leg lowering both try to arch the low back; the abdominals hold it flat (clinical opinion).', triceps: 'Keep the elbows straight under the bell.' },
  cues: ['Lie on your back, low back flat, hips and knees at 90 degrees; hold a kettlebell by the handle in both hands straight up over the chest.', 'Breathe out, lower the bell overhead with straight arms while the left leg straightens toward the floor.', 'Pause with the bell behind the head and the heel just above the mat; low back stays down.', 'Breathe in and bring the bell and the leg back to the start.', 'Repeat with the right leg as the bell goes overhead again.', 'Pause; ribs down.', 'Return to the start.', 'Reset and repeat, alternating legs.'],
  phaseLabels: ['Tabletop, bell over the chest', 'Bell overhead, left leg reaches', null, 'Return', 'Bell overhead, right leg reaches', null, 'Return', null],
  mistakes: [['Low back arching off the mat', 'Shorten the reach of the arms and the leg until you can keep it flat.'], ['Bending the elbows to bring the bell back', 'Keep the arms straight; move from the shoulders.'], ['Rushing', 'Move slowly; breathe out on the reach.'], ['Bell drifting toward the face', 'Lower it in an arc behind the head, arms straight.']],
  kinNorm: { 'Reaching arm': 'Both arms take the bell from over the chest to about head level behind the head (clinical opinion)' },
  safety: { cautions: ['Use a light kettlebell; grip it firmly so it cannot slip over the face.', 'Stop if the low back cannot stay flat or it hurts.'], modify: ['Smaller reach of the arms.', 'Lower the leg only halfway.'], regressions: ['Dead bug (bodyweight).'], progressions: ['Heavier bell.', 'Both legs reach together.'] },
}));

add('standing-back-squeeze', () => G.build({
  id: 'standing-back-squeeze', name: 'Standing Back Squeeze', aliases: ['Standing scapular squeeze', 'Goal post squeeze', 'Standing shoulder blade squeeze'],
  ref: gvG(23985, 'standing-back-squeeze-male', 'Standing Back Squeeze'), bodyPart: 'Back (upper back)', secondary: ['Shoulders (rear delts)'], equipment: ['Body weight'], difficulty: 'Beginner',
  mechanics: 'Isolation (scapular retraction, horizontal abduction)', plane: 'Transverse', laterality: 'Bilateral, symmetric',
  muscles: { target: ['rhomboids_midtrap*', 'post_deltoid*'], synergist: ['infraspinatus*', 'lat_deltoid*', 'upper_traps*'], stabilizer: ['core', 'spinal_extensors*'], lengthened: ['pec*'] },
  notes: { rhomboids_midtrap: 'Pull the shoulder blades together and hold the squeeze.', post_deltoid: 'Draw the elbows back from in front of the chest to beside the shoulders.', infraspinatus: 'Keeps the forearms upright as the arms open (external rotation).' },
  breathing: ['Breathe out as you squeeze back, breathe in as the elbows come forward.', 'About 1.2 s back, 2 s squeeze, 1.5 s forward'],
  rx: ['2-3', '12-15', '1 s back, 2 s hold, 1.5 s forward', 'Daily or as a warm-up', 'Longer holds, then a band pull-apart or a reverse fly with light dumbbells'],
  phases: [['setup', 'Elbows together in front', 0, 0.8, 'natural', 0.15, 'Stand tall, feet hip width; raise the arms in front, elbows bent 90 degrees and close together at shoulder height, forearms upright.'],
    ['squeeze', 'Open and squeeze back', 0.8, 2.0, 'exhale', 0.85, 'Breathe out and draw the elbows out and back to beside the shoulders, forearms upright, pinching the shoulder blades together.'],
    ['hold', 'Hold the squeeze', 2.0, 4.0, 'hold', 1, 'Hold the squeeze for two seconds; shoulders down, chest tall.'],
    ['return', 'Bring the elbows forward', 4.0, 5.5, 'inhale', 0.4, 'Breathe in and bring the elbows back together in front.'],
    ['reset', 'Reset', 5.5, 6.2, 'natural', 0.15, 'Pause and repeat.']],
  mistakes: [['Shrugging the shoulders up', 'Keep the shoulders down away from the ears as you squeeze.'], ['Arching the lower back', 'Keep the ribs down and the abs lightly braced.'], ['Dropping the elbows', 'Keep them at about shoulder height.'], ['Poking the chin forward', 'Keep the head level and the neck long.']],
  kin: [['Scapular retraction', 'Shoulder blades drawn together at the hold (Oyama 2010, scapular kinematics)', ['oyama2010']], ['Elbows', 'From together in front of the chest to beside the shoulders, about shoulder height (clinical opinion)'], ['Tempo', 'Slow, with a 2 s hold (clinical opinion)']],
  sources: ['oyama2010', 'reinold2007'],
  safety: { cautions: ['Stop if shoulder pain or tingling down the arm occurs.'], modify: ['Elbows lower if raising them to shoulder height is uncomfortable.'], regressions: ['Seated scapular squeeze with the arms at the sides.'], progressions: ['Band pull-apart.', 'Prone Y-T-W raises.'] },
  planted: ['leg_r', 'leg_l'], still: ['pelvis'], measure: 'trunkFlexion', camera: 'threeQuarter',
  guides: [{ id: 'elbowPath', kind: 'path', joint: 'elbow_r', from: 0.8, to: 2.0, label: 'Elbows open and back' }],
}));

add('kettlebell-clean-and-push-press', () => derive('dumbbell-clean-and-press', {
  id: 'kettlebell-clean-and-push-press', name: 'Kettlebell Clean and Push Press', aliases: ['One-arm kettlebell clean and push press', 'Single kettlebell clean to push press', 'KB clean and push press'],
  ref: [19864, 'kettlebell-clean-and-push-press-male', 'Kettlebell Clean and Push Press'], equipment: ['Kettlebell'], difficulty: 'Intermediate', laterality: 'Unilateral', authoredSide: 'right',
  muscles: { target: ['glute_max*', 'quads*', 'ant_deltoid_r', 'lat_deltoid_r', 'triceps_r'], synergist: ['hamstrings*', 'calves*', 'upper_traps_r', 'biceps_r', 'serratus_r'], stabilizer: ['spinal_extensors*', 'forearm_flexors_r', 'core', 'obliques*'] },
  phases: [['setup', 'Stand, bell in the right hand', 0, 0.5, 'inhale', 0.15], ['hinge', 'Hinge to the hang', 0.5, 1.32, 'hold', 0.35], ['explode', 'Drive the hips', 1.32, 1.63, 'hold', 1], ['catch', 'Rack the bell', 1.63, 2.02, 'hold', 0.6],
    ['stand', 'Stand tall in the rack', 2.02, 2.85, 'exhale', 0.4], ['dip', 'Dip', 2.85, 3.25, 'inhale', 0.5], ['drive', 'Drive and press', 3.25, 3.85, 'exhale', 1], ['lockout', 'Lockout overhead', 3.85, 4.35, 'natural', 0.5],
    ['down', 'Back to the rack', 4.35, 5.45, 'inhale', 0.45], ['rack', 'Rack', 5.45, 5.65, 'natural', 0.3], ['lower', 'Lower to the hang', 5.65, 6.8, 'inhale', 0.35], ['reset', 'Stand', 6.8, 7.4, 'natural', 0.12]],
  level: { ant_deltoid: 0.85, triceps: 0.75 },
  notes: { ant_deltoid_r: 'Presses the bell overhead after the leg drive starts it moving.', triceps_r: 'Locks the elbow out overhead.', obliques: 'Keep the trunk from leaning away from the one-sided load (clinical opinion).' },
  cues: ['Stand with feet hip width, a kettlebell in the right hand in front of the thigh, left arm relaxed.', 'Hinge the hips back to the hang, bell between the knees, back flat.', 'Drive the hips and legs hard; the bell floats up close to the body.', 'Turn the hand around the handle and catch the bell softly in the rack, bell on the back of the forearm, knees soft.', 'Stand tall in the rack, elbow tucked.', 'Dip a few centimetres at the knees, trunk upright.', 'Drive up with the legs and press the bell overhead in one move.', 'Lock the arm out, biceps by the ear, bell over the shoulder.', 'Lower the bell back to the rack under control.', 'Pause in the rack.', 'Drop the bell back to the hang with a hinge, then stand.', 'Reset and repeat; switch arms after the set.'],
  mistakes: [['Bell crashing onto the forearm in the clean', 'Keep the bell close and turn the hand around the handle early; catch it, do not flip it.'], ['Pressing without the leg drive', 'Dip and drive first; the press finishes what the legs start.'], ['Deep, slow dip', 'Dip only a few centimetres and reverse quickly.'], ['Leaning back at lockout', 'Squeeze the glutes and keep the ribs down.']],
  kinAdd: [['Dip', 'Short dip of about 5-10 cm, trunk upright (clinical opinion)']],
  safety: { cautions: ['Start light: the clean and the overhead lockout both need practice.', 'Keep the bell close to the body in the clean so it does not bang the forearm.', 'Stop if shoulder or back pain occurs.'], modify: ['Split the parts: clean, then push press.'], regressions: ['Kettlebell one-arm push press from the rack.', 'Kettlebell clean.'], progressions: ['Heavier bell.', 'Double kettlebell clean and push press.'] },
}));

const ROT_MUS = { target: ['obliques*', 'core'], synergist: ['glute_max*', 'ant_deltoid*', 'lat_deltoid*'], stabilizer: ['quads*', 'spinal_extensors*', 'forearm_flexors*', 'glute_med*'] };
add('kettlebell-side-swing', () => G.build({
  id: 'kettlebell-side-swing', name: 'Kettlebell Side Swing', aliases: ['Kettlebell lateral swing', 'Kettlebell pendulum swing', 'Side-to-side kettlebell swing'],
  ref: gvG(19265, 'kettlebell-side-swing-male', 'Kettlebell Side Swing'), bodyPart: 'Waist (obliques)', secondary: ['Shoulders', 'Hips'], equipment: ['Kettlebell'], difficulty: 'Intermediate',
  mechanics: 'Compound (trunk rotation, hip and knee)', plane: 'Multiplanar', laterality: 'Bilateral, alternating',
  muscles: ROT_MUS, notes: { obliques: 'Turn the trunk and brake the bell at the top of each side.', ant_deltoid: 'Keep the arms long and guide the bell up to shoulder height.', glute_max: 'The hips and legs give the bell its push from the bottom.' },
  breathing: ['Breathe out as the bell rises to each side, in as it falls through the middle.', 'About 1.2 s per side'],
  rx: ['3', '8-12 per side', 'Smooth and rhythmic, about 1.2 s per side', '2-3 times a week', 'Heavier bell, then a wider arc'],
  phases: [['setup', 'Stand, bell hanging in front', 0, 0.6, 'natural', 0.2, 'Stand with the feet wide, knees soft, both hands on the kettlebell handle, arms long, bell hanging in front.'],
    ['right', 'Swing up to the right', 0.6, 1.7, 'exhale', 0.85, 'Sink a little and swing the bell up and out to the right to about shoulder height, turning the chest with it.'],
    ['middle', 'Down through the middle', 1.7, 2.5, 'inhale', 0.5, 'Let the bell fall back through the middle, knees bending softly.'],
    ['left', 'Swing up to the left', 2.5, 3.5, 'exhale', 0.85, 'Carry the swing up and out to the left to about shoulder height.'],
    ['middle2', 'Down through the middle', 3.5, 4.3, 'inhale', 0.5, 'Fall back through the middle.'],
    ['reset', 'Stand', 4.3, 5.0, 'natural', 0.2, 'Stand tall with the bell hanging in front; repeat.']],
  mistakes: [['Swinging with bent arms', 'Keep the arms long; the bell moves on a wide arc.'], ['Twisting only at the low back', 'Turn through the upper back and let the hips and feet help.'], ['Swinging above the shoulders', 'Stop at about shoulder height.'], ['Stiff legs', 'Bend the knees softly as the bell passes through the bottom.']],
  kin: [['Trunk rotation', 'Chest turns toward each side as the bell rises (clinical opinion)'], ['Bell height', 'Up to about shoulder height on each side (clinical opinion)'], ['Knees', 'Soft, deepening a little as the bell passes the bottom (clinical opinion)'], ['Tempo', 'Rhythmic (clinical opinion)']],
  sources: ['mcgill1998', 'mcgill2012'], safety: { cautions: ['Clear the space around you; the bell travels wide to each side.', 'Use a light bell and grip it firmly with both hands.', 'Skip it with back pain that rotation aggravates (McGill 1998).'], modify: ['Smaller arc: swing only to hip height.'], regressions: ['Standing trunk rotation with a light plate.'], progressions: ['Heavier bell.', 'Faster tempo.'] },
  planted: ['leg_r', 'leg_l'], measure: 'kneeFlexion', camera: 'front',
  guides: [{ id: 'bellPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 3.5, label: 'Bell swings side to side' }],
}));
add('kettlebell-atlas-swing', () => G.build({
  id: 'kettlebell-atlas-swing', name: 'Kettlebell Atlas Swing', aliases: ['Kettlebell diagonal swing', 'Kettlebell low-to-high rotational swing', 'Atlas swing'],
  ref: gvG(19170, 'kettlebell-atlas-swing-male', 'Kettlebell Atlas Swing'), bodyPart: 'Waist (obliques)', secondary: ['Hips', 'Shoulders'], equipment: ['Kettlebell'], difficulty: 'Intermediate',
  mechanics: 'Compound (hip hinge, trunk rotation)', plane: 'Multiplanar', laterality: 'Unilateral (diagonal to one side)', side: 'right',
  muscles: ROT_MUS, notes: { obliques: 'Rotate the trunk from the low turn to the high turn and brake the bell on the way down.', glute_max: 'The hip drive from the hinge powers the diagonal swing.', ant_deltoid: 'Guide the bell up to above the opposite shoulder with long arms.' },
  breathing: ['Breathe in as the bell drops to the low turn, out as you drive it up across the body.', 'About 2 s per rep'],
  rx: ['3', '8-10 per side', 'Drive up in about 0.7 s, control down in about 1 s', '2 times a week', 'Heavier bell'],
  phases: [['setup', 'Stand, bell in both hands', 0, 0.6, 'natural', 0.2, 'Stand with the feet wide, both hands on the kettlebell handle, arms long.'],
    ['load', 'Hinge and turn low to the right', 0.6, 1.6, 'inhale', 0.5, 'Hinge and bend the knees, turning the chest to the right so the bell drops outside the right knee.'],
    ['drive', 'Drive up across the body', 1.6, 2.4, 'exhale', 1, 'Drive the hips and legs, stand up and swing the bell diagonally across the body to above the left shoulder, pivoting the right foot.'],
    ['top', 'High turn', 2.4, 2.8, 'hold', 0.5, 'Arms long, bell above the left shoulder, chest turned left.'],
    ['down', 'Back down the diagonal', 2.8, 3.9, 'inhale', 0.6, 'Control the bell back down the same diagonal to outside the right knee.'],
    ['reset', 'Stand', 3.9, 4.8, 'natural', 0.2, 'Stand up with the bell in front; repeat, then switch sides.']],
  mistakes: [['Rounding the back in the low turn', 'Hinge at the hips with a long spine.'], ['Arms doing the work', 'Let the hips and legs drive; the arms stay long.'], ['Twisting the knee', 'Let the hips and feet turn together; keep the knees over the toes.'], ['Swinging too high behind the head', 'Finish above the shoulder, not behind it.']],
  kin: [['Low turn', 'Hinge with the chest turned toward the low side, bell outside the knee (clinical opinion)'], ['High turn', 'Standing tall, chest turned to the other side, bell above the shoulder (clinical opinion)'], ['Tempo', 'Fast up, controlled down (clinical opinion)']],
  sources: ['mcgill1998', 'mcgill2012'], safety: { cautions: ['Clear the space around you; the bell travels wide to each side.', 'Use a light bell and grip it firmly with both hands.', 'Skip it with back pain that rotation aggravates (McGill 1998).'], modify: ['Smaller arc: swing only to hip height.'], regressions: ['Standing trunk rotation with a light plate.'], progressions: ['Heavier bell.', 'Faster tempo.'] },
  planted: ['leg_r', 'leg_l'], measure: 'hipFlexion', camera: 'front',
  guides: [{ id: 'bellPath', kind: 'path', joint: 'wrist_r', from: 1.6, to: 2.4, label: 'Low right to high left' }],
}));

add('kettlebell-bent-over-spinal-rotation', () => G.build({
  id: 'kettlebell-bent-over-spinal-rotation', name: 'Kettlebell Bent Over Spinal Rotation', aliases: ['Kettlebell bent-over thoracic rotation', 'Bent-over T-spine rotation with a kettlebell', 'Kettlebell hinge rotation'],
  ref: gvG(21888, 'kettlebell-bent-over-spinal-rotation-male', 'Kettlebell Bent over Spinal Rotation'), bodyPart: 'Waist (obliques)', secondary: ['Upper back', 'Shoulders'], equipment: ['Kettlebell'], difficulty: 'Beginner',
  mechanics: 'Compound (thoracic rotation in a hip hinge)', plane: 'Transverse', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['obliques*', 'rhomboids_midtrap_r'], synergist: ['post_deltoid_r', 'lat_deltoid_r', 'spinal_extensors*'], stabilizer: ['core', 'hamstrings*', 'glute_max*', 'forearm_flexors_r', 'infraspinatus_r'] },
  notes: { obliques: 'Turn the ribcage to open the chest toward the bell side and control it back.', rhomboids_midtrap_r: 'Draws the shoulder blade back as the arm opens toward the ceiling.', spinal_extensors: 'Hold the flat-back hinge while the upper back turns.' },
  breathing: ['Breathe out as you rotate open, in as you return.', 'About 1.5 s each way'],
  rx: ['2-3', '8-10 per side', 'Slow, 1.5 s open, short pause, 1.5 s back', '2-3 times a week, or as a warm-up', 'Slightly heavier bell or a longer pause at the top'],
  phases: [['setup', 'Hinge, bell hanging', 0, 0.8, 'natural', 0.2, 'Hinge forward with a flat back and soft knees, left hand on the left thigh, the kettlebell hanging from the right hand under the shoulder.'],
    ['open', 'Rotate open', 0.8, 2.4, 'exhale', 0.85, 'Breathe out and turn the chest to the right, the straight right arm sweeping the bell out and up toward the ceiling.'],
    ['top', 'Pause open', 2.4, 2.9, 'hold', 0.7, 'Pause with the chest turned open; hips stay square, eyes follow the hand.'],
    ['close', 'Rotate back', 2.9, 4.4, 'inhale', 0.5, 'Breathe in and turn back down until the bell hangs under the shoulder again.'],
    ['reset', 'Reset', 4.4, 5.2, 'natural', 0.2, 'Pause in the hinge and repeat; switch sides after the set.']],
  mistakes: [['Twisting the hips instead of the upper back', 'Keep the hips and knees square; turn the ribcage.'], ['Bending the working arm', 'Keep it long; it moves with the chest.'], ['Rounding the lower back', 'Hold a flat back from the hips.'], ['Yanking the bell up', 'Move slowly; this is a control drill.']],
  kin: [['Hinge', 'Trunk well forward with a flat back, knees soft (clinical opinion)'], ['Trunk rotation', 'Mostly thoracic; the lumbar spine contributes only a few degrees (clinical opinion)'], ['Working arm', 'Straight, perpendicular to the shoulder line, ending pointing up and out (clinical opinion)'], ['Tempo', 'Slow and controlled (clinical opinion)']],
  sources: ['mcgill1998'],
  safety: { cautions: ['Use a light kettlebell; this is a mobility-strength drill.', 'Stop if back pain occurs; keep the hinge where the back stays flat.'], modify: ['Smaller rotation.', 'Hand on a bench instead of the thigh.'], regressions: ['Bodyweight bent-over rotation.'], progressions: ['Slower tempo with a pause.'] },
  planted: ['leg_r', 'leg_l'], still: ['pelvis'], measure: 'trunkFlexion', camera: 'threeQuarter',
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 2.4, label: 'Bell sweeps up and out' }],
}));

add('kettlebell-side-plank-reach-through', () => derive('side-plank', {
  id: 'kettlebell-side-plank-reach-through', name: 'Kettlebell Side Plank Reach Through', aliases: ['Side plank thread the needle with a kettlebell', 'Kettlebell side plank rotation', 'Side plank reach-under with a kettlebell'],
  ref: [25212, 'kettlebell-side-plank-reach-through-male', 'Kettlebell Side Plank Reach Through'], equipment: ['Kettlebell', 'Mat'], difficulty: 'Intermediate',
  muscles: { target: ['obliques*', 'glute_med_r'], synergist: ['spinal_extensors_r', 'core', 'glute_med_l', 'ant_deltoid_l', 'post_deltoid_l'], stabilizer: ['serratus_r', 'ant_deltoid_r', 'post_deltoid_r', 'infraspinatus_r', 'lats_r', 'adductors_l', 'quads*', 'forearm_flexors_l'] },
  phases: [['setup', 'On the side, hips down', 0, 1, 'natural', 0.2], ['lift', 'Lift the hips', 1, 2.2, 'exhale', 0.7], ['reach', 'Bell up to the ceiling', 2.2, 3.0, 'natural', 0.75],
    ['thread', 'Reach through under the body', 3.0, 4.6, 'exhale', 1], ['return', 'Back up to the ceiling', 4.6, 6.0, 'inhale', 0.8], ['thread2', 'Reach through again', 6.0, 7.6, 'exhale', 1],
    ['return2', 'Back up', 7.6, 8.8, 'inhale', 0.8], ['lower', 'Lower the hips', 8.8, 10.0, 'inhale', 0.4], ['reset', 'Rest', 10.0, 10.8, 'natural', 0.15]],
  level: { obliques: 0.8, glute_med: 0.6 },
  notes: { obliques: 'Hold the hips up against gravity and turn the trunk down and back up under control.', ant_deltoid_l: 'Carries the bell up to the ceiling and under the body.', post_deltoid_l: 'Brings the bell back up out of the reach-through.' },
  cues: ['Lie on the right side on the forearm, elbow under the shoulder, feet stacked, a kettlebell in the left hand resting on the hip.', 'Breathe out and lift the hips into one straight line.', 'Raise the bell straight up to the ceiling, arm long.', 'Breathe out and turn the chest toward the floor, threading the bell under the body behind the support arm; hips stay up.', 'Breathe in and turn back open, the bell back up over the shoulder.', 'Reach through again.', 'Come back up.', 'Lower the hips to the mat.', 'Rest, then repeat or switch sides.'],
  mistakes: [['Hips sagging during the reach', 'Keep the hips lifted; make the reach smaller if they drop.'], ['Turning only the arm', 'Rotate the ribcage toward the floor; the arm follows the chest.'], ['Support shoulder sinking', 'Push the forearm into the floor and keep the shoulder away from the ear.'], ['Swinging the bell', 'Move slowly and control the bell through the whole arc.']],
  kinAdd: [['Reach through', 'Chest turns toward the floor and the top hand passes under the body (clinical opinion)']],
  checks: { stillJoints: [] },
  safety: { cautions: ['Use a light kettlebell; the top arm moves it over and under the body.', 'Stop if the support shoulder or the low back hurts.'], modify: ['Knees bent and stacked (short lever).', 'Reach without the bell.'], regressions: ['Side plank.', 'Side plank reach through without a load.'], progressions: ['Heavier bell.', 'Straight-arm side plank reach through.'] },
}));

add('kettlebell-arm-bar', () => G.build({
  id: 'kettlebell-arm-bar', name: 'Kettlebell Arm Bar', aliases: ['Kettlebell armbar', 'Lying kettlebell arm bar roll', 'Kettlebell arm bar shoulder stability drill'],
  ref: gvG(17963, 'kettlebell-arm-bar-male', 'Kettlebell Arm Bar'), bodyPart: 'Waist (core) and shoulder', secondary: ['Shoulders (rotator cuff)', 'Upper back'], equipment: ['Kettlebell', 'Mat'], difficulty: 'Intermediate',
  mechanics: 'Compound (trunk rotation with a fixed vertical arm)', plane: 'Transverse', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['obliques*', 'infraspinatus_r', 'serratus_r'], synergist: ['ant_deltoid_r', 'post_deltoid_r', 'rhomboids_midtrap_r', 'triceps_r', 'core'], stabilizer: ['upper_traps_r', 'lats_r', 'glute_max_r', 'forearm_flexors_r'] },
  notes: { infraspinatus_r: 'The rotator cuff centres the shoulder under the vertical bell as the body rolls beneath it.', serratus_r: 'Keeps the shoulder blade set against the ribs with the arm locked.', obliques: 'Roll the trunk over and back under control.' },
  breathing: ['Breathe out as you roll over, breathe steadily in the hold, breathe in as you roll back.', 'About 2 s over, 2 s hold, 2 s back'],
  rx: ['2-3', '3-5 per side, 2-5 s holds', 'Slow roll, steady hold', '2 times a week or as a shoulder warm-up', 'Longer holds, then a heavier bell'],
  phases: [['setup', 'Bell pressed up', 0, 1.0, 'natural', 0.35, 'Lie on your back, right knee bent and foot flat, left leg long, left arm overhead on the floor; press the kettlebell up over the right shoulder, arm locked, bell on the back of the forearm.'],
    ['roll', 'Roll onto the left side', 1.0, 3.0, 'exhale', 0.8, 'Keep the eyes on the bell and the arm vertical; cross the right leg over and roll onto the left side.'],
    ['hold', 'Hold the arm bar', 3.0, 5.0, 'natural', 1, 'Hold with the hips turned toward the floor, the arm still vertical and the shoulder packed.'],
    ['back', 'Roll back', 5.0, 7.0, 'inhale', 0.7, 'Roll back slowly to the back, arm vertical the whole way.'],
    ['reset', 'Reset', 7.0, 7.6, 'natural', 0.35, 'Settle on the back with the bell pressed up; repeat, then switch sides.']],
  mistakes: [['Arm drifting off vertical', 'Keep the wrist stacked over the shoulder; watch the bell.'], ['Shrugging the shoulder up to the ear', 'Pull the shoulder down into its socket before you roll.'], ['Bent wrist under the bell', 'Keep the wrist straight, the handle low in the palm.'], ['Rolling fast', 'Roll slowly; the drill is about control.']],
  kin: [['Working arm', 'Vertical over the shoulder throughout, elbow locked (clinical opinion)'], ['Roll', 'Body rolls from the back onto the side, hips turned toward the floor (clinical opinion)'], ['Legs', 'Top leg crosses over, foot on the floor; bottom leg long (clinical opinion)'], ['Tempo', 'Slow (clinical opinion)']],
  sources: ['reinold2007'],
  safety: { cautions: ['Use a light kettlebell and get it into position by rolling to the side and pressing with both hands.', 'Keep your eyes on the bell; if the arm wavers, bring the bell down with both hands.', 'Stop if shoulder pain occurs.'], modify: ['Smaller roll: only to the side.'], regressions: ['Bodyweight arm bar (fist up).', 'Kettlebell floor press hold.'], progressions: ['Longer holds.', 'Turkish get-up.'] },
  still: [], measure: 'trunkFlexion', camera: 'threeQuarter',
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 1.0, to: 3.0, label: 'Bell stays over the shoulder' }],
}));

/* ---------------- write ---------------- */
const want = process.argv.slice(2);
for (const [id, fn] of Object.entries(S)) {
  if (want.length && !want.includes(id)) continue;
  const m = fn();
  const txt = JSON.stringify(require('./clean-meta')(m), null, 1);
  if (txt.includes(String.fromCharCode(0xa7))) throw new Error(`${id}: section symbol`);
  fs.writeFileSync(path.join(META, `${id}.json`), txt);
  console.log(`meta ${id}`);
}
module.exports = { S, derive, gvG, G };
