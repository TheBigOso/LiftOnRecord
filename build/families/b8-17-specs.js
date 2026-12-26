// Batch 8, package b8-17: per-exercise specs (source module, remix mode, texts) shared by the meta generator and the
// authors. `node build/families/b8-17-specs.js meta [id ...]` writes build/meta/<id>.json; build/author-<id>.js calls
// make(id). Helpers in build/families/b8-17.js. movement reference pages are a movement reference only (none could be read from
// this environment): every movement follows the exercise name and standard coaching.
const fs = require('fs');
const path = require('path');
const L = require('../lib');
const { R, V, Q, r1, clone } = L;
const H = require('./hips');
const B = require('./b8-17');

const DB = (id, side, size = [32, 12, 12]) => ({ id, kind: 'dumbbell', size, attach: { joint: `wrist_${side}`, grip: 'handle' } });
const SPECS = {};
const add = (id, s) => { SPECS[id] = Object.assign({ id }, s); };
const kinRow = (measure, setup, peak, norm = 'Clinical opinion', sources = []) => ({ measure, setup, peak, norm, sources });

/* ======================= alternating versions of bilateral modules ======================= */
add('dumbbell-prone-alternate-hammer-curl', {
  mode: 'alt', src: 'dumbbell-prone-incline-curl', ta: 0.8, tb: 4.6, setup: 0.8, gap: 0.4, end: 0.6,
  arm: (p) => B.pronAdd(p, 78),
  name: 'Dumbbell Prone Alternate Hammer Curl', url: '',
  aliases: ['Prone incline alternating hammer curl', 'Chest-supported alternate hammer curl', 'Incline prone neutral-grip curl (alternating)'],
  bodyPart: 'Forearms (brachioradialis) and upper arms', laterality: 'Alternating', difficulty: 'Intermediate',
  cues: { setup: 'Set the back pad to about 45 degrees. Lie chest-down with the chin just over the top, feet on the floor behind, arms hanging straight down, thumbs forward (neutral grip).',
    lift: 'Breathe out and curl the {side} dumbbell toward the shoulder, thumb up; the upper arm stays vertical.', top: 'Squeeze at the top; the {other} arm keeps hanging still.',
    lower: 'Breathe in and lower the {side} dumbbell slowly to a straight arm.', switch: 'Both arms hanging, then switch.', reset: 'Both arms hanging; repeat, starting with the right.' },
  kin: { 'Forearm rotation': ['≈96° (thumb up, neutral)', '≈85° (thumb up through the curl)'], Tempo: ['Hang 0.8 s', '1.2 s up, 0.3 s squeeze, 2.3 s down per arm, 0.4 s between arms'] },
  kinNorm: { 'Forearm rotation': 'Neutral (hammer) grip shifts work toward the brachioradialis compared with the supinated curl (Coratella 2023)' },
  extraKin: [kinRow('Alternation', 'Both arms hanging', 'One arm curls while the other hangs still')],
  mistakes: [{ id: 'm1', mistake: 'Twisting the trunk off the pad as the arm curls', fix: 'Keep the chest and both hips on the pad; lighten the load.' },
    { id: 'm2', mistake: 'Letting the working elbow drift forward', fix: 'Keep the upper arm hanging vertical; only the forearm moves.' },
    { id: 'm3', mistake: 'Rotating the palm forward', fix: 'Keep the thumb leading, palm facing in, all the way up and down.' }],
  prescription: { sets: '2-3', reps: '8-12 per arm' },
});
add('dumbbell-standing-alternate-vertical-front-raises', {
  mode: 'alt', src: 'dumbbell-front-raise', ta: 0.6, tb: 4.8, setup: 0.6, gap: 0.3, end: 0.6,
  arm: (p) => B.pronAdd(p, -88),
  name: 'Dumbbell Standing Alternate Vertical Front Raises', url: '',
  aliases: ['Alternating neutral-grip front raise', 'Alternate hammer front raise', 'Standing alternating thumbs-up front raise'],
  laterality: 'Alternating',
  cues: { setup: 'Stand tall, feet hip width, dumbbells beside the front of the thighs, palms facing in so the dumbbells stand vertical, elbows soft.',
    raise: 'Breathe out and raise the {side} dumbbell straight forward, thumb up, dumbbell vertical.', top: 'Stop at shoulder height; no leaning back, the {other} arm stays down.',
    lower: 'Lower the {side} dumbbell slowly in about 2 s.', switch: 'Pause at the thighs, then switch.', reset: 'Both dumbbells at the thighs; repeat.' },
  kin: { Grip: ['Neutral (palms in, dumbbells vertical)', 'Neutral throughout'], Tempo: ['Pause 0.6 s', '1.8 s up, 0.4 s pause, 2 s down per arm, 0.3 s between arms'] },
  kinNorm: { Grip: 'Neutral (thumbs-up) front raise; Coratella 2020 tested the frontal raise with a neutral humerus' },
  extraKin: [kinRow('Alternation', 'Both dumbbells at the thighs', 'One arm raises while the other stays down')],
  prescription: { reps: '10-15 per arm' },
});
add('dumbbell-incline-alternate-press', {
  mode: 'alt', src: 'incline-dumbbell-press', ta: 0.8, tb: 4.3, setup: 0.8, gap: 0.3, end: 0.6,
  name: 'Dumbbell Incline Alternate Press', url: '',
  aliases: ['Alternating incline dumbbell press', 'Incline alternate dumbbell bench press'], laterality: 'Alternating',
  cues: { setup: 'Back pad at 30 degrees, glutes in the crease, upper back and head on the pad, feet planted; both dumbbells pressed up over the upper chest.',
    lower: 'Breathe in and lower the {side} dumbbell under control, elbow 45-60 degrees from the side; the {other} arm stays locked out.', bottom: 'Dumbbell beside the chest, feel the stretch, no bounce.',
    press: 'Breathe out and press the {side} dumbbell back up over the shoulder.', switch: 'Both arms up, then switch.', reset: 'Both arms up, shoulder blades pinned; repeat.' },
  kin: { Tempo: ['Pause 0.8 s at the top', '2 s down, 0.3 s pause, 1.2 s up per arm, 0.3 s between arms'] },
  extraKin: [kinRow('Alternation', 'Both dumbbells pressed up', 'One arm lowers and presses while the other holds at the top')],
  mistakes: [{ id: 'm1', mistake: 'Letting the top arm drift down or out', fix: 'Keep the holding arm straight over the shoulder.' },
    { id: 'm2', mistake: 'Rolling the trunk toward the working side', fix: 'Keep both shoulder blades pinned on the pad.' },
    { id: 'm3', mistake: 'Bouncing at the bottom', fix: 'Pause briefly beside the chest, then press.' }],
  prescription: { reps: '8-12 per arm' },
});
add('dumbbell-standing-alternate-overhead-press', {
  mode: 'alt', src: 'standing-dumbbell-overhead-press', ta: 0.8, tb: 4.7, setup: 0.8, gap: 0.3, end: 0.6,
  name: 'Dumbbell Standing Alternate Overhead Press', url: '',
  aliases: ['Standing alternating dumbbell shoulder press', 'Alternate standing military press'], laterality: 'Alternating',
  cues: { setup: 'Stand tall, feet hip width, knees soft, ribs down; both dumbbells at shoulder height, palms forward, elbows under the wrists.',
    press: 'Breathe out and press the {side} dumbbell up and slightly in; no side lean.', top: 'Arm nearly straight overhead; the {other} dumbbell stays at the shoulder.',
    lower: 'Lower the {side} dumbbell in about 2 s to shoulder height.', switch: 'Both at the shoulders, then switch.', reset: 'Brace again and repeat.' },
  kin: { Tempo: ['Pause 0.8 s at the shoulders', '1.5 s up, 0.4 s at the top, 2 s down per arm, 0.3 s between arms'] },
  extraKin: [kinRow('Alternation', 'Both dumbbells at the shoulders', 'One arm presses while the other holds at the shoulder')],
  mistakes: [{ id: 'm1', mistake: 'Leaning away from the pressing arm', fix: 'Brace the trunk and glutes; lighten the load.' },
    { id: 'm2', mistake: 'Letting the resting dumbbell sag', fix: 'Keep it at shoulder height, elbow under the wrist.' },
    { id: 'm3', mistake: 'Arching the low back', fix: 'Ribs down, glutes lightly squeezed.' }],
  prescription: { reps: '8-12 per arm' },
});

/* ======================= preacher bench (g3-benches.preacher) ======================= */
const PREACH = 'dumbbell-hammer-preacher-curl';
// the single-arm preacher builder run with this package's id (it writes src/exercises/<id>.json, overwritten afterwards)
function preacherSrc(id, grip, tl) {
  const G = require('./g3-benches');
  const m = clone(B.loadMeta(PREACH)); m.exercise.id = id;
  if (tl) m.timeline = tl;
  const log = console.log; console.log = () => {};
  try { return G.preacher(m, { item: 'dumbbell', grip }); } finally { console.log = log; }
}
const pronWord = (v) => (v < 25 ? 'palm up' : v < 65 ? 'semi-supinated' : v < 120 ? 'neutral, thumb up' : 'palm down');
function pronRows(ex, a, b) {
  H.setKin(ex)('Forearm rotation', 'setup', `${r1(a)}° (${pronWord(a)})`); H.setKin(ex)('Forearm rotation', 'peak', `${r1(b)}° (${pronWord(b)})`);
}
add('dumbbell-alternate-preacher-curl', {
  mode: 'alt', srcMeta: PREACH, srcEx: () => preacherSrc('dumbbell-alternate-preacher-curl', 'under'), ta: 0.6, tb: 4.5, setup: 0.6, gap: 0.3, end: 0.6,
  props: (src) => [src.props[0], DB('dbR', 'r', [30, 11, 11]), DB('dbL', 'l', [30, 11, 11])],
  name: 'Dumbbell Alternate Preacher Curl', url: '',
  aliases: ['Alternating dumbbell preacher curl', 'Two-dumbbell alternate preacher curl'], laterality: 'Alternating', equipment: ['Preacher bench', 'Dumbbells'],
  cues: { setup: 'Sit at the preacher bench, both upper arms flat on the pad, a dumbbell in each hand, palms up, arms nearly straight.',
    lift: 'Breathe out and curl the {side} dumbbell up, elbow on the pad; the {other} arm stays long.', top: 'Squeeze with the forearm about vertical.',
    lower: 'Breathe in and lower the {side} dumbbell slowly until the arm is nearly straight.', switch: 'Both arms long, then switch.', reset: 'Stop just short of locking out; repeat.' },
  muscles: { target: ['biceps_r', 'biceps_l'], synergist: ['forearm_flexors_r', 'forearm_flexors_l', 'forearm_extensors_r', 'forearm_extensors_l'], stabilizer: ['ant_deltoid_r', 'ant_deltoid_l', 'core'], lengthened: ['biceps_r', 'biceps_l'] },
  notes: { biceps_r: 'Prime mover (elbow flexion, supinated grip); the pad fixes the upper arm so the shoulder cannot help.', biceps_l: 'Prime mover on the left rep.' },
  kin: { Tempo: ['Arms long 0.6 s', '1.2 s up, 0.3 s squeeze, 2.4 s down per arm, 0.3 s between arms'] },
  extraKin: [kinRow('Alternation', 'Both arms long on the pad', 'One arm curls while the other stays long')],
  mistakes: [{ id: 'm1', mistake: 'Lifting the elbow off the pad', fix: 'Keep the upper arm on the pad.' }, { id: 'm2', mistake: 'Dropping the dumbbell at the bottom', fix: 'Lower in 2-3 s and stop short of locking out.' },
    { id: 'm3', mistake: 'Shifting the trunk toward the working arm', fix: 'Chest stays square on the pad.' }],
  prescription: { sets: '3', reps: '8-12 per arm' },
  metaFix: (sm) => { sm.exercise.bodyPart = 'Upper arms (biceps)'; },
  after: (ex) => { pronRows(ex, ex.poses.rest.ch.wrist_r.pron, ex.poses.R_squeeze.ch.wrist_r.pron); },
});
add('dumbbell-one-arm-reverse-preacher-curl', {
  mode: 'custom', src: PREACH,
  name: 'Dumbbell One Arm Reverse Preacher Curl', url: '',
  aliases: ['Single-arm reverse-grip preacher curl', 'One-arm overhand dumbbell preacher curl'], bodyPart: 'Forearms (brachioradialis) and upper arms',
  cues: { setup: 'Sit at the preacher bench, the working upper arm flat on the pad, the dumbbell in an overhand grip (palm down); the other hand rests on the pad.',
    lift: 'Breathe out and curl up with the palm facing down, knuckles leading, elbow on the pad.', top: 'Squeeze with the forearm about vertical, wrist straight.',
    lower: 'Breathe in and lower slowly until the arm is nearly straight.', reset: 'Stop just short of locking out; repeat.' },
  muscles: { target: ['forearm_extensors_r', 'biceps_r'], synergist: ['forearm_flexors_r'], stabilizer: ['ant_deltoid_r', 'core'], lengthened: ['biceps_r'] },
  notes: { forearm_extensors_r: 'The overhand (pronated) grip loads the brachioradialis and wrist extensors more than a palms-up curl.', biceps_r: 'Still flexes the elbow, but the pronated forearm puts it at a mechanical disadvantage.' },
  kinNorm: { 'Forearm rotation': 'Overhand (pronated) grip: the brachioradialis takes a larger share of elbow flexion than in the supinated curl (Coratella 2023)' },
  mistakes: [{ id: 'm1', mistake: 'Letting the wrist drop or curl', fix: 'Keep the wrist straight, knuckles in line with the forearm.' }, { id: 'm2', mistake: 'Lifting the elbow off the pad', fix: 'Keep the upper arm on the pad.' },
    { id: 'm3', mistake: 'Going too heavy', fix: 'Use about half the weight of a palms-up curl.' }],
  make: (meta) => {
    const G = require('./g3-benches');
    const ex = G.preacher(meta, { item: 'dumbbell', grip: 'over' });
    pronRows(ex, ex.poses.c0.ch.wrist_r.pron, ex.poses.squeeze.ch.wrist_r.pron);
    return finish(ex, {});
  },
});
const ZTL = { duration: 5.8, fps: 60, loop: true, interpolation: 'monotoneCubic', phases: [
  { id: 'setup', label: 'Arm long, palm up', start: 0, end: 0.6, breath: 'natural', cue: 'c1' }, { id: 'lift', label: 'Curl up, palm up', start: 0.6, end: 1.8, breath: 'exhale', cue: 'c2' },
  { id: 'top', label: 'Turn the palm down', start: 1.8, end: 2.5, breath: 'hold', cue: 'c3' }, { id: 'lower', label: 'Lower, palm down', start: 2.5, end: 4.9, breath: 'inhale', cue: 'c4' },
  { id: 'reset', label: 'Turn the palm up', start: 4.9, end: 5.8, breath: 'natural', cue: 'c5' }] };
add('dumbbell-one-arm-zottman-preacher-curl', {
  mode: 'custom', src: PREACH, srcTimeline: ZTL,
  name: 'Dumbbell One Arm Zottman Preacher Curl', url: '',
  aliases: ['Single-arm Zottman preacher curl', 'One-arm preacher Zottman curl'], bodyPart: 'Upper arms (biceps) and forearms',
  cues: { setup: 'Sit at the preacher bench, the working upper arm flat on the pad, dumbbell palm up; the other hand rests on the pad.',
    lift: 'Breathe out and curl up palm up, elbow on the pad.', top: 'At the top, turn the palm down.', lower: 'Breathe in and lower slowly with the palm down.', reset: 'At the bottom, turn the palm back up; repeat.' },
  muscles: { target: ['biceps_r', 'forearm_extensors_r'], synergist: ['forearm_flexors_r'], stabilizer: ['ant_deltoid_r', 'core'], lengthened: ['biceps_r'] },
  notes: { biceps_r: 'Prime mover on the way up (supinated grip).', forearm_extensors_r: 'Brachioradialis and wrist extensors control the palm-down lowering.' },
  kin: { Tempo: ['Arm long 0.6 s', '1.2 s up palm up, 0.7 s turn, 2.4 s down palm down, 0.9 s turn back'] },
  kinNorm: { 'Forearm rotation': 'Zottman: supinated on the way up, pronated on the way down (clinical opinion)' },
  mistakes: [{ id: 'm1', mistake: 'Turning the palm halfway through the rep', fix: 'Turn only at the top and at the bottom.' }, { id: 'm2', mistake: 'Lifting the elbow off the pad', fix: 'Keep the upper arm on the pad.' },
    { id: 'm3', mistake: 'Dropping the palm-down lowering', fix: 'Lower in 2-3 s; the lowering is the forearm work.' }],
  metaFix: (sm) => { const k = ZTL.duration / sm.timeline.duration; sm.timeline = clone(ZTL); for (const c of Object.values(sm.activation)) for (const p of c) p[0] = +(p[0] * k).toFixed(3); for (const g of sm.guides || []) { if (g.from != null) g.from = +(g.from * k).toFixed(3); if (g.to != null) g.to = +(g.to * k).toFixed(3); } },
  make: (meta) => {
    const up = preacherSrc(meta.exercise.id, 'under', ZTL), dn = preacherSrc(meta.exercise.id, 'over', ZTL);
    const poses = {}; for (const [n, p] of Object.entries(up.poses)) poses[`U_${n}`] = p; for (const [n, p] of Object.entries(dn.poses)) poses[`O_${n}`] = p;
    const ph = Object.fromEntries(ZTL.phases.map((p) => [p.id, p]));
    const keyframes = up.keyframes.map((k) => {
      if (k.t <= ph.lift.end + 1e-6) return { t: k.t, pose: `U_${k.pose}` };
      if (k.t <= ph.top.end + 1e-6) return { t: k.t, pose: k.t < ph.top.end - 1e-6 ? 'U_squeeze' : 'O_c9' };
      if (k.t <= ph.lower.end + 1e-6) return /^c(9|10)$|squeeze/.test(k.pose) ? null : { t: k.t, pose: `O_${k.pose}` };
      return { t: k.t, pose: k.t < ZTL.duration - 1e-6 ? `O_${k.pose}` : `U_${k.pose}` };
    });
    // turns: palm up held to the top, turn during the top phase; palm down to the bottom, turn during the reset
    const kf = keyframes.filter((k) => k && !(k.t > ph.top.start + 1e-6 && k.t < ph.top.end - 1e-6) && !(k.t > ph.lower.end + 1e-6 && k.t < ZTL.duration - 1e-6));
    kf.push({ t: ph.top.start + 0.1, pose: 'U_squeeze' }, { t: ph.reset.start + 0.1, pose: 'O_c0' });
    kf.sort((a, b) => a.t - b.t);
    const ref = clone(poses.U_c9); ref.ch.wrist_r.pron = 180; B.unwrapTo(poses.O_c9, ref); for (const n of Object.keys(poses)) if (n.startsWith('O_') && n !== 'O_c9') B.unwrapTo(poses[n], poses.O_c9);
    const ex = H.module_(meta, up.contacts, poses, kf.map((k) => ({ t: +k.t.toFixed(3), pose: k.pose })));
    ex.props = clone(up.props); ex.exercise.kinematics = clone(up.exercise.kinematics); ex.checks.measure = clone(up.checks.measure);
    for (const [p, [a, b]] of Object.entries(SPECS[meta.exercise.id].kin)) H.setKin(ex)(p, a ? 'setup' : 'setup', a), H.setKin(ex)(p, 'peak', b);
    pronRows(ex, poses.U_c0.ch.wrist_r.pron, poses.O_c9.ch.wrist_r.pron);
    H.setKin(ex)('Forearm rotation', 'peak', `${r1(poses.O_c9.ch.wrist_r.pron)}° (palm down) from the top turn to the bottom`);
    return finish(ex, {});
  },
});

/* ======================= one-arm versions (free left arm) ======================= */
// left arm channels solved once on the rest pose, copied into every pose; the left dumbbell is dropped
function oneArmPoses(src, restName, leftSpec) {
  const rest = src.poses[restName], W = L.fk(rest, src.contacts);
  const q = B.placeLeft(rest, leftSpec(W, rest));
  if (q.__err.wrist > 1.5) console.error(`free arm off target ${JSON.stringify(q.__err)}`);
  const poses = {}; for (const [n, p] of Object.entries(src.poses)) { poses[n] = B.copyArm(clone(p), q, 'l', 'l'); B.unwrapTo(poses[n], rest); }
  return poses;
}
const dropLeftDb = (src) => src.props.filter((p) => !(p.attach && p.attach.joint === 'wrist_l' && !p.attach.with));
// left hand flat on the top of the left thigh, a little behind the knee
const handOnThigh = (k = 0.72, up = 9.5, out = 0) => (W) => {
  const p = V.lerp(W.hip_l.p, W.knee_l.p, k);
  return { wrist: V.add(p, [-2, up, -out]), palm: [0, -1, 0], thumb: [0.2, 0, 1], guess: { plane: 40, elev: 30, axial: 20, flex: 60, pron: 150 } };
};
add('dumbbell-seated-one-arm-arnold-press', {
  mode: 'one', src: 'dumbbell-arnold-press',
  poses: (src) => oneArmPoses(src, 'start', handOnThigh(0.7, 9.5, 2)), props: dropLeftDb,
  name: 'Dumbbell Seated One Arm Arnold Press', url: '',
  aliases: ['Single-arm seated Arnold press', 'One-arm Arnold press'], laterality: 'Unilateral', authoredSide: 'right',
  cues: { setup: 'Sit tall on the bench, back on the pad, feet flat. One dumbbell in front of the right shoulder, palm facing you, elbow in front; the left hand rests on the left thigh.',
    press: 'Breathe out and press up, opening the elbow out to the side and turning the palm forward as the dumbbell rises.', top: 'Arm nearly straight overhead, palm forward; no lean to the left.',
    lower: 'Lower slowly, turning the palm back toward you as the elbow comes in front.', reset: 'Dumbbell back in front of the shoulder; finish the set, then switch arms.' },
  extraKin: [kinRow('Free arm', 'Left hand resting on the left thigh', 'Unchanged')],
  mistakes: [{ id: 'm1', mistake: 'Leaning away from the pressing arm', fix: 'Keep both shoulders level and the back on the pad.' }, { id: 'm2', mistake: 'Turning the palm too early or too late', fix: 'Rotate smoothly through the whole press.' },
    { id: 'm3', mistake: 'Arching off the pad', fix: 'Brace the trunk; lighten the load.' }],
  prescription: { sets: '2-3 per arm', reps: '8-12' },
});
add('dumbbell-reverse-grip-incline-bench-two-arm-row', {
  mode: 'same', src: 'chest-supported-dumbbell-row',
  poses: (src) => { const o = {}; for (const [n, p] of Object.entries(src.poses)) o[n] = B.pronAdd(clone(p), -75); return o; },
  name: 'Dumbbell Reverse Grip Incline Bench Two Arm Row', url: '',
  aliases: ['Reverse-grip chest-supported dumbbell row', 'Underhand incline dumbbell row', 'Supinated incline bench row'],
  cues: { setup: 'Set the bench to about 40 degrees; chest on the pad, chin over the top, balls of the feet behind. Arms hang straight with the palms facing forward (underhand).',
    pull: 'Breathe out and row both dumbbells to the lower ribs, palms forward, elbows close and back.', squeeze: 'Squeeze the shoulder blades; chest stays on the pad.', lower: 'Breathe in and lower slowly to straight arms.', reset: 'Arms long, repeat.' },
  extraKin: [kinRow('Grip', 'Underhand (palms forward, wrist pron ≈6°)', 'Underhand through the pull', 'An underhand grip keeps the elbows closer to the sides and adds biceps work (clinical opinion)')],
  notes: { biceps_r: 'Works harder than in the neutral-grip row because the forearm is supinated.', biceps_l: 'Works harder than in the neutral-grip row because the forearm is supinated.' },
});
add('dumbbell-reverse-grip-incline-bench-one-arm-row', {
  mode: 'one', src: 'chest-supported-dumbbell-row',
  poses: (src) => { const o = {}; for (const [n, p] of Object.entries(src.poses)) { o[n] = B.pronAdd(clone(p), -75, ['r']); B.copyArm(o[n], src.poses.r0, 'l', 'l'); } return o; }, props: dropLeftDb,
  name: 'Dumbbell Reverse Grip Incline Bench One Arm Row', url: '',
  aliases: ['Single-arm underhand incline row', 'One-arm reverse-grip chest-supported row'], laterality: 'Unilateral', authoredSide: 'right',
  cues: { setup: 'Set the bench to about 40 degrees; chest on the pad, chin over the top, balls of the feet behind. The right arm hangs with the dumbbell, palm forward (underhand); the left arm hangs relaxed.',
    pull: 'Breathe out and row the dumbbell to the lower ribs, palm forward, elbow close and back.', squeeze: 'Squeeze the shoulder blade; chest and hips stay square on the pad.', lower: 'Breathe in and lower slowly to a straight arm.', reset: 'Finish the set, then switch arms.' },
  extraKin: [kinRow('Grip', 'Underhand (palm forward)', 'Underhand through the pull'), kinRow('Free arm', 'Left arm hanging relaxed beside the pad', 'Unchanged')],
  prescription: { sets: '3 per arm' },
});
add('dumbbell-standing-one-arm-concentration-curl', {
  mode: 'one', src: 'barbell-standing-concentration-curl', srcMeta: 'barbell-standing-concentration-curl',
  poses: (src) => oneArmPoses(src, 'c0', (W) => { const p = V.lerp(W.knee_l.p, W.hip_l.p, 0.22); return { wrist: V.add(p, [7.5, 4, -2]), palm: [-0.8, -0.6, 0], thumb: [0, 0, 1], guess: { plane: 60, elev: 60, axial: 0, flex: 20, pron: 120 } }; }),
  props: () => [DB('db', 'r')],
  name: 'Dumbbell Standing One Arm Concentration Curl', url: '',
  aliases: ['Standing dumbbell concentration curl', 'Bent-over one-arm concentration curl', 'Hanging-arm dumbbell curl'], laterality: 'Unilateral', authoredSide: 'right', equipment: ['Dumbbell'],
  cues: { setup: 'Feet wider than hips, knees bent, hinge forward until the trunk is well inclined. The right arm hangs straight down with the dumbbell, palm forward; the left hand braces on the left thigh.',
    lift: 'Breathe out and curl the dumbbell toward the shoulder; the upper arm stays hanging vertical.', top: 'Squeeze the biceps at the top.', lower: 'Breathe in and lower slowly to a straight arm.', reset: 'Finish the set, then switch arms.' },
  muscles: { target: ['biceps_r'], synergist: ['forearm_flexors_r'], stabilizer: ['spinal_extensors_r', 'spinal_extensors_l', 'core', 'glute_max_r', 'glute_max_l'], lengthened: ['biceps_r'] },
  extraKin: [kinRow('Free arm', 'Left hand braced on the left thigh above the knee', 'Unchanged')],
  mistakes: [{ id: 'm1', mistake: 'Swinging the upper arm forward', fix: 'Keep the upper arm hanging straight down; only the forearm moves.' }, { id: 'm2', mistake: 'Rounding the back', fix: 'Hinge at the hips with a flat back and lean on the free hand.' },
    { id: 'm3', mistake: 'Dropping the dumbbell at the bottom', fix: 'Lower in about 2 s.' }],
  prescription: { sets: '2-3 per arm', reps: '8-12' },
});
add('dumbbell-over-bench-one-arm-reverse-wrist-curl', {
  mode: 'custom', src: 'dumbbell-over-bench-one-arm-neutral-wrist-curl',
  name: 'Dumbbell Over Bench One Arm Reverse Wrist Curl', url: '',
  aliases: ['Single-arm reverse wrist curl over a bench', 'One-arm palms-down wrist extension over a bench'],
  cues: { setup: 'Kneel facing the side of a flat bench and lean forward from the hips. Lay the right forearm across the pad, palm down, wrist just past the far edge; rest the left forearm beside it.',
    curl: 'Breathe out and lift the knuckles up, bending only at the wrist.', top: 'Hold the top briefly; the forearm stays on the bench.', lower: 'Breathe in and lower slowly until the hand hangs down.', reset: 'Keep a firm grip at the bottom; repeat, then switch arms.' },
  muscles: { target: ['forearm_extensors_r'], synergist: ['forearm_flexors_r'], stabilizer: ['biceps_r', 'core'], lengthened: ['forearm_extensors_r'] },
  notes: { forearm_extensors_r: 'Prime mover: the wrist extensors lift the hand against the load (palm down).', forearm_flexors_r: 'Grip only.' },
  metaFix: (sm) => { const k = sm.exercise.kinematics.find((r) => r.measure.startsWith('Wrist deviation')); k.measure = 'Wrist flexion/extension'; k.norm = 'Wrist extension range about 60-70 degrees in healthy adults (clinical norm); the load stays light'; },
  make: (meta) => {
    const F6 = require('./b6-05');
    const LOW = 42, HIGH = -46, mid = (f) => Math.round(LOW + (HIGH - LOW) * f);
    const { ex } = F6.wristCurl(meta, {
      base: 'kneel', baseOpt: { lean: 44.5, uaFwd: 12, palm: 'down', over: 4, dz: -2 }, channel: 'flex', sides: ['r'], held: ['r'], free: true,
      keys: [[0, LOW], [0.5, LOW], [1.0, mid(0.5)], [1.5, HIGH], [1.9, HIGH - 2], [2.75, mid(0.5)], [3.6, LOW], [4.0, LOW]],
      wristRow: 'Wrist flexion', wristText: (lo, hi) => [F6.degTxt.flex(hi), `${F6.degTxt.flex(lo)} (arc ≈${Math.round(hi - lo)}°)`],
      tempo: ['Bottom 0.5 s', '1 s up, 0.4 s hold, 1.7 s down, 0.4 s at the bottom'], label: meta.exercise.name,
    });
    return ex;
  },
});
/* ---------------- decline bench, one arm (g3-benches.declineArms, then the left hand moved onto the belly) ---------------- */
function bellyHand(ex) {
  const p0 = ex.poses[Object.keys(ex.poses)[0]], W = L.fk(p0, ex.contacts), F3 = require('./b3-shoulders');
  const ab = L.rig.shapes.find((s) => s.id === 'abdomen'), n = V.norm(Q.rot(W.spine_t12.q, [1, 0, 0]));
  const c0 = V.add(W.spine_t12.p, [0, 0, -7]); let d = 0; for (let i = 0; i < 60 && F3.shapeDist(W, ab, V.add(c0, V.scale(n, d))) < 2.2; i++) d += 0.5;
  const q = B.placeLeft(p0, { wrist: V.add(V.add(c0, V.scale(n, d)), [0, 0, 0]), palm: V.scale(n, -1), thumb: V.norm(Q.rot(W.spine_t12.q, [0, 1, 0])), guess: { plane: 80, elev: 30, axial: 40, flex: 100, pron: 90 } });
  for (const [k, p] of Object.entries(ex.poses)) { B.copyArm(p, q, 'l', 'l'); B.unwrapTo(p, p0); }
  ex.props = ex.props.filter((pr) => !(pr.attach && pr.attach.joint === 'wrist_l'));
  return q.__err;
}
function declineOne(meta, keys, rows) {
  const G = require('./g3-benches');
  const names = Object.keys(keys({ gripReach: () => 50, S: [0, 0, 0], up: [0, 1, 0], Z: [0, 0, 1], head: [-1, 0, 0], T6: () => [0, 0, 0], chestTop: 0 }));
  const FS = names.map((n, i) => i / (names.length - 1));
  const log = console.log; console.log = () => {};
  let ex; try { ex = G.declineArms(meta, { item: 'dumbbells', keys, kf: G.kfDownUp(meta, names, FS), rows }); } finally { console.log = log; }
  const e = bellyHand(ex); console.log('belly hand', JSON.stringify(e));
  ex.checks.measure = { name: 'trunkFlexion' };
  return finish(ex, { skip: /^(hand|thumb|forearm)_l$/ });
}
add('dumbbell-decline-one-arm-fly', {
  mode: 'custom', src: 'dumbbell-decline-fly',
  name: 'Dumbbell Decline One Arm Fly', url: '',
  aliases: ['Single-arm decline dumbbell fly', 'One-arm decline chest fly'], laterality: 'Unilateral', authoredSide: 'right', equipment: ['Decline bench', 'Dumbbell'],
  cues: { setup: 'Lie on a decline bench, head low, feet hooked under the roller. One dumbbell up over the lower chest, palm in, elbow soft; the left hand rests on the belly.',
    lower: 'Breathe in and open the arm out to the side in a wide arc, elbow soft and fixed, until the upper arm is about level with the body.', bottom: 'Feel the chest stretch; keep the hips and shoulders square on the bench.',
    press: 'Breathe out and sweep the dumbbell back up over the lower chest.', reset: 'Pause at the top; finish the set, then switch arms.' },
  extraKin: [kinRow('Free arm', 'Left hand resting on the belly', 'Unchanged')],
  mistakes: [{ id: 'm1', mistake: 'Rolling toward the working arm', fix: 'Keep both shoulder blades on the bench; lighten the load.' }, { id: 'm2', mistake: 'Bending the elbow into a press', fix: 'Keep the same soft elbow bend throughout.' },
    { id: 'm3', mistake: 'Dropping the arm too deep', fix: 'Stop when the upper arm is about level with the body.' }],
  prescription: { sets: '2-3 per arm' },
  make: (meta) => {
    const G = require('./g3-benches');
    const FSf = [0, 0.25, 0.5, 0.75, 1], TH = 78, names = FSf.map((f, i) => `k${i}`);
    const keys = (c) => { const out = {}, feet = V.scale(c.head, -1); FSf.forEach((f, i) => { const th = TH * f * R.DEG, flex = 14 + 16 * f, d = c.gripReach(flex);
      const dir = V.add(V.scale(c.up, Math.cos(th)), V.scale(c.Z, Math.sin(th)));
      const g0 = V.add(V.add(V.add(c.S, V.scale(dir, d)), V.scale(c.Z, -8 * (1 - f))), V.scale(feet, 4)), g = V.add(c.S, V.scale(V.norm(V.sub(g0, c.S)), d));
      const palm = V.norm(V.add(V.scale(c.Z, -Math.cos(th)), V.scale(c.up, Math.sin(th))));
      out[names[i]] = { g, palm, thumb: G.perpTo(c.head, palm) }; }); return out; };
    const rows = (set, c, poses, W) => {
      const ha = (Wx) => V.angle(V.sub(Wx.elbow_r.p, Wx.shoulder_r.p), [0, 1, 0]);
      set('Shoulder horizontal abduction', 'setup', `Arm ${G.dg(ha(W('k0')))} from vertical over the chest`); set('Shoulder horizontal abduction', 'peak', `${G.dg(ha(W('k4')))} from vertical at the bottom of the arc`);
      set('Elbow', 'setup', G.dg(poses.k0.ch.elbow_r.flex)); set('Elbow', 'peak', G.dg(poses.k4.ch.elbow_r.flex));
      set('Decline', 'setup', '25° decline, head low, feet hooked'); set('Decline', 'peak', 'Body still on the board'); set('Free arm', 'setup', 'Left hand resting on the belly'); set('Free arm', 'peak', 'Unchanged');
    };
    return declineOne(meta, keys, rows);
  },
});
add('dumbbell-decline-one-arm-hammer-press', {
  mode: 'custom', src: 'cable-decline-press',
  name: 'Dumbbell Decline One Arm Hammer Press', url: '',
  aliases: ['Single-arm decline neutral-grip press', 'One-arm decline hammer press'], laterality: 'Unilateral', authoredSide: 'right', equipment: ['Decline bench', 'Dumbbell'],
  bodyPart: 'Upper arms (triceps) and chest', difficulty: 'Intermediate',
  muscles: { target: ['triceps_r', 'pec_r'], synergist: ['ant_deltoid_r'], stabilizer: ['serratus_r', 'core', 'forearm_flexors_r', 'obliques_l'], lengthened: ['pec_r'] },
  notes: { triceps_r: 'Prime mover: extends the elbow; the neutral grip with the elbow tucked shifts work toward the triceps.', pec_r: 'Lower (sternocostal) fibres work strongly in the decline position.', ant_deltoid_r: 'Assists the press.', obliques_l: 'Resists the twist of the one-sided load.' },
  cues: { setup: 'Lie on a decline bench, head low, feet hooked under the roller. One dumbbell pressed up over the lower chest, palm in (thumb toward the head); the left hand rests on the belly.',
    lower: 'Breathe in and lower the dumbbell beside the lower chest, elbow tucked close to the side, palm in.', bottom: 'Pause just above the chest; no bounce.', press: 'Breathe out and press straight back up until the arm is nearly straight.', reset: 'Pause at the top; finish the set, then switch arms.' },
  kinDrop: ['Hand path'],
  extraKin: [kinRow('Hand path', '', ''), kinRow('Free arm', 'Left hand resting on the belly', 'Unchanged')],
  mistakes: [{ id: 'm1', mistake: 'Flaring the elbow out', fix: 'Keep the elbow close to the side and the palm facing in.' }, { id: 'm2', mistake: 'Rolling toward the working arm', fix: 'Keep both shoulder blades on the bench.' },
    { id: 'm3', mistake: 'Locking out hard', fix: 'Stop just short of a locked elbow.' }],
  prescription: { sets: '3 per arm', reps: '8-12' },
  make: (meta) => {
    const G = require('./g3-benches');
    const FSp = [0, 0.25, 0.5, 0.75, 1], names = FSp.map((f, i) => `k${i}`);
    const keys = (c) => {
      const out = {}, bot = c.T6([c.chestTop + 10, -12, 0]); bot[2] = 21;
      const dTop = c.gripReach(8), dx = bot[0] - c.S[0], zt = 17, top = [bot[0], c.S[1] + Math.sqrt(Math.max(1, dTop * dTop - dx * dx - (zt - c.S[2]) ** 2)), zt];
      FSp.forEach((f, i) => { const g = V.lerp(top, bot, f), E = V.add(g, [-6, -L.FA * 0.85, 7]); out[names[i]] = { g, palm: [0, 0, -1], thumb: c.head, elbow: f > 0.3 ? E : undefined, wElbow: 0.5 }; });
      return out;
    };
    const rows = (set, c, poses, W) => {
      const el = (Wx) => 180 - V.angle(V.sub(Wx.shoulder_r.p, Wx.elbow_r.p), V.sub(Wx.wrist_r.p, Wx.elbow_r.p));
      set('Elbow flexion', 'setup', `${G.dg(el(W('k0')))} at the top`); set('Elbow flexion', 'peak', `${G.dg(el(W('k4')))} at the bottom`);
      set('Hand path', 'setup', 'Dumbbell over the lower chest, palm in'); set('Hand path', 'peak', 'Beside the lower chest, elbow tucked');
      set('Decline', 'setup', '25° decline, head low, feet hooked'); set('Decline', 'peak', 'Body still on the board'); set('Free arm', 'setup', 'Left hand resting on the belly'); set('Free arm', 'peak', 'Unchanged');
    };
    return declineOne(meta, keys, rows);
  },
});

/* ======================= chest-supported arcs (incline bench, chest on the pad; body of chest-supported-dumbbell-row) ======================= */
// pseudo source module: arm keys a0..aN solved on an arc (at(f, S) -> { wrist, palm, thumb, sc }), the left arm mirrored;
// timeline, activation and guides of `tmeta` (phases setup, raise, top, lower, reset); kinematics rows `kin(ctx)`
const ease = (u) => u * u * (3 - 2 * u);
const inv = (y) => { let a = 0, b = 1; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (ease(m) < y) a = m; else b = m; } return (a + b) / 2; };
const _arcCache = {};
function arcSrc(key, opt) {
  const { tmeta, FS = [0, 0.2, 0.4, 0.6, 0.8, 1], at, guess, kin } = opt;
  if (_arcCache[key]) return clone(_arcCache[key]);
  const F3 = require('./b3-shoulders');
  const row = B.loadEx('chest-supported-dumbbell-row'), body = clone(row.poses.r0), contacts = row.contacts;
  const tm = B.loadMeta(tmeta), ph = Object.fromEntries(tm.timeline.phases.map((p) => [p.id, p]));
  const poses = {}; let g = guess, err = 0;
  FS.forEach((f, i) => {
    const p = clone(body), k0 = at(f, null);
    if (k0.sc) { p.ch.sc_r = clone(k0.sc); p.ch.sc_l = clone(k0.sc); }
    const S = L.fk(p, contacts).shoulder_r.p, k = at(f, S);
    const q = F3.solveArm(p, { wrist: k.wrist, palm: k.palm, thumb: k.thumb, wPalm: 4, wThumb: 2, elbow: k.elbow, wElbow: k.wElbow ?? 0.6, guess: g });
    err = Math.max(err, q.__err.wrist); g = F3.armGuess(q); F3.mirrorArm(q);
    if (i) B.unwrapTo(q, poses[`a${i - 1}`]);
    poses[`a${i}`] = q;
  });
  const N = FS.length - 1, kf = [{ t: 0, pose: 'a0' }, { t: ph.raise.start, pose: 'a0' }];
  FS.forEach((f, i) => { if (i) kf.push({ t: B.f3(ph.raise.start + (ph.raise.end - ph.raise.start) * inv(f)), pose: `a${i}` }); });
  kf.push({ t: ph.lower.start, pose: `a${N}` });
  for (let i = N - 1; i >= 0; i--) kf.push({ t: B.f3(ph.lower.start + (ph.lower.end - ph.lower.start) * inv(1 - FS[i])), pose: `a${i}` });
  kf.push({ t: tm.timeline.duration, pose: 'a0' });
  let activation = tm.activation;
  if (opt.actTop) { // load torque grows toward the top here (arm moving toward horizontal against gravity): peak at the top
    activation = {}; const mid = (p) => (p.start + p.end) / 2;
    for (const [m, c] of Object.entries(tm.activation)) { const lo = Math.min(...c.map((x) => x[1])), hi = Math.max(...c.map((x) => x[1])), at = (f) => +(lo + (hi - lo) * f).toFixed(3);
      activation[m] = [[0, lo], [ph.raise.start, lo], [B.f3(mid(ph.raise)), at(0.55)], [ph.raise.end, hi], [ph.lower.start, at(0.95)], [B.f3(mid(ph.lower)), at(0.5)], [ph.lower.end, lo], [tm.timeline.duration, lo]]; }
  }
  const ex = { exercise: { kinematics: [] }, poses, keyframes: kf, contacts, timeline: tm.timeline, activation, guides: tm.guides, checks: { plantedContacts: ['leg_r', 'leg_l'], measure: { name: 'trunkFlexion', min: 0, max: 90 }, floorTolerance: 0.5 },
    props: [row.props[0], DB('dbR', 'r'), DB('dbL', 'l')], camera: row.camera };
  const Wb = L.fk(poses.a0, contacts), Wt = L.fk(poses[`a${N}`], contacts);
  ex.exercise.kinematics = kin({ Wb, Wt, pb: poses.a0, pt: poses[`a${N}`] });
  if (err > 1) console.error(`${key}: arc wrist error ${r1(err)} cm`);
  _arcCache[key] = ex;
  return clone(ex);
}
const elbowDeg = (W, s = 'r') => 180 - V.angle(V.sub(W[`shoulder_${s}`].p, W[`elbow_${s}`].p), V.sub(W[`wrist_${s}`].p, W[`elbow_${s}`].p));
const armFromDown = (W, s = 'r') => V.angle(V.sub(W[`elbow_${s}`].p, W[`shoulder_${s}`].p), [0, -1, 0]);
const armFromTrunk = (W, s = 'r') => V.angle(V.sub(W[`elbow_${s}`].p, W[`shoulder_${s}`].p), V.sub(W.pelvis.p, W.neck_c7.p));
// reverse fly: the arm sweeps from hanging to out to the side in the vertical plane through the shoulder (world down and lateral)
const flyArc = (neutral) => (f, S) => {
  const th = 84 * f * R.DEG, flex = 16, d = [0, -Math.cos(th), Math.sin(th)];
  const sc = { protract: r1(6 - 20 * f), elevate: r1(-1 + 3 * f) };
  if (!S) return { sc };
  const wrist = V.add(V.add(S, V.scale(d, L.reach(flex))), [3, 0, 0]);
  return neutral ? { sc, wrist, palm: [0, -Math.sin(th), -Math.cos(th)], thumb: [1, 0, 0] } : { sc, wrist, palm: [-1, 0, 0], thumb: [0, Math.sin(th), Math.cos(th) * -1] };
};
const flyKin = (grip) => ({ Wb, Wt }) => [
  kinRow('Bench angle', '40° back pad; chest on the pad, chin over the top', 'Unchanged (the trunk does not move)'),
  kinRow('Shoulder horizontal abduction', `Arm ≈${Math.round(armFromDown(Wb))}° from hanging`, `≈${Math.round(armFromDown(Wt))}° from hanging (about level with the back)`, 'Raise to about shoulder level; the posterior deltoid works hardest in horizontal abduction (Schoenfeld 2013)', []),
  kinRow('Elbow flexion', `≈${Math.round(elbowDeg(Wb))}°`, `≈${Math.round(elbowDeg(Wt))}° (soft, fixed)`, 'Slight, constant bend (clinical opinion)'),
  kinRow('Grip', grip[0], grip[1], grip[2]),
  kinRow('Tempo', 'Pause 0.8 s with the arms hanging', '1.5 s up, 0.5 s squeeze, 2 s down per arm'),
];
const FLY_MUSCLES = { target: ['post_deltoid_r', 'post_deltoid_l'], synergist: ['rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'infraspinatus_r', 'infraspinatus_l', 'lat_deltoid_r', 'lat_deltoid_l'], stabilizer: ['core', 'spinal_extensors_r', 'spinal_extensors_l'] };
const flyCommon = (neutral) => ({
  mode: 'alt', srcMeta: 'dumbbell-rear-delt-fly', ta: 0.8, tb: 4.8, setup: 0.8, gap: 0.3, end: 0.6,
  srcEx: () => arcSrc(neutral ? 'flyN' : 'flyP', { tmeta: 'dumbbell-rear-delt-fly', at: flyArc(neutral), guess: { plane: 90, elev: 50, axial: neutral ? 0 : -60, flex: 16, pron: 90 },
    kin: flyKin(neutral ? ['Neutral (palms facing in, thumbs forward)', 'Palm turns down, thumb forward', 'Neutral grip reverse fly (Schoenfeld 2013 used a neutral-grip bent-over fly)'] : ['Overhand (palms facing back)', 'Palm facing back, thumb down at the top', 'A pronated grip adds internal rotation; the posterior deltoid stays the prime mover (clinical opinion)']) }),
  laterality: 'Alternating', equipment: ['Dumbbells', 'Adjustable bench'], muscles: FLY_MUSCLES, camera: { default: 'threeQuarter', presets: { threeQuarter: { yaw: 40, pitch: 16, label: '3/4' }, front: { yaw: 90, pitch: 8, label: 'Front' }, side: { yaw: 0, pitch: 6, label: 'Side' }, back: { yaw: -120, pitch: 18, label: 'Back' }, top: { yaw: 70, pitch: 70, label: 'Top' } } },
  extraKin: [kinRow('Alternation', 'Both arms hanging', 'One arm sweeps out while the other hangs')],
  mistakes: [{ id: 'm1', mistake: 'Lifting the chest off the pad', fix: 'Keep the chest on the pad; lighten the load.' }, { id: 'm2', mistake: 'Bending the elbow into a row', fix: 'Keep a soft, fixed elbow; the arm swings out, it does not pull back.' },
    { id: 'm3', mistake: 'Shrugging toward the ears', fix: 'Keep the shoulder down and the neck long.' }],
  prescription: { sets: '2-3', reps: '10-15 per arm' },
  safety: { regressions: ['Lighter dumbbells.', 'Both arms together.'], progressions: ['Slower 3 s lowering.', 'Pause 1 s at the top.'] },
  notes: { post_deltoid_r: 'Prime mover (horizontal abduction); the chest support removes the low-back work of the bent-over fly.', post_deltoid_l: 'Prime mover on the left rep.' },
});
add('dumbbell-incline-alternate-reverse-fly', Object.assign(flyCommon(false), {
  name: 'Dumbbell Incline Alternate Reverse Fly', url: '',
  aliases: ['Chest-supported alternating rear delt fly', 'Incline prone alternate reverse fly'], bodyPart: 'Shoulders (posterior deltoid)',
  cues: { setup: 'Set the bench to about 40 degrees; lie chest-down with the chin over the top, balls of the feet behind. Arms hang straight with the palms facing back (overhand).',
    raise: 'Breathe out and sweep the {side} arm out to the side, elbow soft, until it is about level with the back.', top: 'Squeeze the rear shoulder; the {other} arm keeps hanging.',
    lower: 'Lower the {side} arm slowly in about 2 s.', switch: 'Both arms hanging, then switch.', reset: 'Both arms hanging; repeat.' },
}));
add('dumbbell-incline-alternate-neutral-grip-reverse-fly', Object.assign(flyCommon(true), {
  name: 'Dumbbell Incline Alternate Neutral Grip Reverse Fly', url: '',
  aliases: ['Chest-supported alternating neutral-grip rear delt fly', 'Incline prone alternate hammer-grip reverse fly'], bodyPart: 'Shoulders (posterior deltoid)',
  cues: { setup: 'Set the bench to about 40 degrees; lie chest-down with the chin over the top, balls of the feet behind. Arms hang straight with the palms facing in (neutral).',
    raise: 'Breathe out and sweep the {side} arm out to the side, thumb leading forward, until it is about level with the back.', top: 'Squeeze the rear shoulder; the {other} arm keeps hanging.',
    lower: 'Lower the {side} arm slowly in about 2 s.', switch: 'Both arms hanging, then switch.', reset: 'Both arms hanging; repeat.' },
}));
// chest-supported front raise: the arm rises forward (toward the head end) in the sagittal plane, palm down
const raiseArc = (f, S) => {
  const th = 100 * f * R.DEG, flex = 10, d = [Math.sin(th), -Math.cos(th), 0];
  const sc = { protract: r1(6 + 4 * f), elevate: r1(8 * f) };
  if (!S) return { sc };
  return { sc, wrist: V.add(V.add(S, V.scale(d, L.reach(flex))), [0, 0, 3]), palm: [-Math.cos(th), -Math.sin(th), 0], thumb: [0, 0, -1] };
};
add('dumbbell-incline-one-arm-front-raise-with-chest-support', {
  mode: 'one', srcMeta: 'incline-dumbbell-front-raise',
  srcEx: () => arcSrc('raise', { tmeta: 'incline-dumbbell-front-raise', at: raiseArc, actTop: true, guess: { plane: 90, elev: 50, axial: -60, flex: 10, pron: 150 },
    kin: ({ Wb, Wt }) => [kinRow('Bench angle', '40° back pad; chest on the pad, chin over the top', 'Unchanged'),
      kinRow('Shoulder flexion', `Arm hanging, ≈${Math.round(armFromTrunk(Wb))}° from the trunk line`, `≈${Math.round(armFromTrunk(Wt))}° from the trunk line (≈${Math.round(armFromDown(Wt))}° from hanging)`, 'The chest support removes momentum; the anterior deltoid works through the upper range (clinical opinion)'),
      kinRow('Elbow flexion', `≈${Math.round(elbowDeg(Wb))}°`, `≈${Math.round(elbowDeg(Wt))}° (soft, fixed)`), kinRow('Grip', 'Overhand (palm facing back)', 'Palm down at the top'),
      kinRow('Tempo', 'Pause 0.6 s', '2 s up, 0.4 s pause, 2.2 s down')] }),
  poses: (src) => { const o = {}; for (const [n, p] of Object.entries(src.poses)) o[n] = B.copyArm(clone(p), src.poses.a0, 'l', 'l'); return o; }, props: dropLeftDb,
  name: 'Dumbbell Incline One Arm Front Raise with Chest Support', url: '',
  aliases: ['Chest-supported single-arm front raise', 'Prone incline one-arm front raise'], laterality: 'Unilateral', authoredSide: 'right', equipment: ['Dumbbell', 'Adjustable bench'],
  muscles: { target: ['ant_deltoid_r'], synergist: ['pec_r', 'serratus_r', 'lat_deltoid_r', 'upper_traps_r'], stabilizer: ['core', 'spinal_extensors_r', 'spinal_extensors_l'] },
  cues: { setup: 'Set the bench to about 40 degrees; lie chest-down with the chin over the top, balls of the feet behind. The right arm hangs with the dumbbell, palm facing back; the left arm hangs relaxed.',
    raise: 'Breathe out and raise the dumbbell forward past the head line, elbow soft, palm down.', top: 'Pause with the arm a little above level; chest stays on the pad.', lower: 'Lower slowly in about 2 s to hanging.', reset: 'Finish the set, then switch arms.' },
  extraKin: [kinRow('Free arm', 'Left arm hanging relaxed beside the pad', 'Unchanged')],
  mistakes: [{ id: 'm1', mistake: 'Lifting the chest off the pad to swing the weight', fix: 'Keep the chest on the pad; lighten the load.' }, { id: 'm2', mistake: 'Shrugging', fix: 'Keep the shoulder down, neck long.' },
    { id: 'm3', mistake: 'Dropping the arm fast', fix: 'Lower in about 2 s.' }],
  prescription: { sets: '2-3 per arm', reps: '10-15' },
  camera: { default: 'threeQuarter', presets: { threeQuarter: { yaw: 40, pitch: 14, label: '3/4' }, front: { yaw: 90, pitch: 8, label: 'Front' }, side: { yaw: 0, pitch: 6, label: 'Side' }, back: { yaw: -120, pitch: 18, label: 'Back' }, top: { yaw: 70, pitch: 70, label: 'Top' } } },
});

/* ======================= combos and other bodies ======================= */
// right arm of `src` (shoulder-relative world vectors to the elbow and wrist, palm and thumb, scapula channels) moved onto
// the body `dst`; the left arm mirrored
function transferArm(dst, dstC, srcP, srcC, guess, { dx = [0, 0, 0] } = {}) {
  const F3 = require('./b3-shoulders');
  const Ws = L.fk(srcP, srcC), p = clone(dst);
  p.ch.sc_r = clone(srcP.ch.sc_r); p.ch.sc_l = clone(srcP.ch.sc_r);
  const Sd = L.fk(p, dstC).shoulder_r.p, Ss = Ws.shoulder_r.p;
  const q = F3.solveArm(p, { wrist: V.add(V.add(Sd, V.sub(Ws.wrist_r.p, Ss)), dx), elbow: V.add(Sd, V.sub(Ws.elbow_r.p, Ss)), wElbow: 1.2, palm: Q.rot(Ws.wrist_r.q, [1, 0, 0]), thumb: Q.rot(Ws.wrist_r.q, [0, 0, 1]), wPalm: 3, wThumb: 2, guess: guess || F3.armGuess(srcP) });
  const err = q.__err; F3.mirrorArm(q); q.__err = err; return q;
}
// activation spliced from parts [{ act, from: [a, b], to: [c, d] }]; a muscle missing from a part keeps its value from
// the previous part's end (or 0.05)
function actSplice(parts, D) {
  const ms = new Set(parts.flatMap((p) => Object.keys(p.act))), out = {};
  for (const m of ms) {
    const pts = []; let last = 0.05;
    for (const p of parts) {
      const c = p.act[m], [a, b] = p.from, [c0, d0] = p.to, k = (d0 - c0) / (b - a);
      if (!c) { pts.push([c0, last], [d0, last]); continue; }
      const ts = [a, ...c.map((x) => x[0]).filter((t) => t > a + 1e-6 && t < b - 1e-6), b];
      for (const t of ts) pts.push([B.f3(c0 + (t - a) * k), +B.curveAt(c, t).toFixed(3)]);
      last = B.curveAt(c, b);
    }
    pts.unshift([0, pts[0][1]]); pts.push([D, pts[0][1]]);
    const o = []; for (const q of pts.sort((x, y) => x[0] - y[0])) { if (o.length && Math.abs(o[o.length - 1][0] - q[0]) < 1e-6) { o[o.length - 1] = q; continue; } o.push(q); }
    out[m] = o;
  }
  return out;
}
const ph5 = (list) => { const phases = list.map(([id, label, start, end, breath], i) => ({ id, label, start, end, breath, cue: `c${i + 1}` })); return phases; };

// RDL down, row at the bottom, RDL up
const RDLTL = ph5([['setup', 'Stand tall', 0, 0.8, 'natural'], ['lower', 'Hinge back (RDL)', 0.8, 3.0, 'inhale'], ['row', 'Row', 3.0, 4.1, 'exhale'], ['squeeze', 'Squeeze', 4.1, 4.4, 'hold'],
  ['rowLower', 'Lower the row', 4.4, 5.9, 'inhale'], ['rise', 'Hips forward, stand', 5.9, 7.2, 'exhale'], ['reset', 'Tall, reset', 7.2, 8.2, 'natural']]);
function rdlRowSrc() {
  const rdl = B.loadEx('dumbbell-romanian-deadlift'), row = B.loadEx('dumbbell-bent-over-row');
  const poses = {}; for (const n of ['h0', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'h7']) poses[n] = clone(rdl.poses[n]);
  let g = require('./b3-shoulders').armGuess(rdl.poses.h7), err = 0;
  g = require('./b3-shoulders').armGuess(row.poses.r0);
  for (const n of ['r0', 'r1', 'r2', 'r3', 'r4', 'r5']) { const q = transferArm(rdl.poses.h7, rdl.contacts, row.poses[n], row.contacts, g); err = Math.max(err, q.__err.wrist); delete q.__err; g = require('./b3-shoulders').armGuess(q); B.unwrapTo(q, poses.h7); poses[`R${n}`] = q; }
  const ph = Object.fromEntries(RDLTL.map((p) => [p.id, p]));
  const kf = [];
  for (const k of rdl.keyframes) if (k.t <= 3.0 + 1e-6) kf.push({ t: k.t, pose: k.pose });
  const rk = row.keyframes.filter((k) => k.t >= 0.8 - 1e-6 && k.t <= 4.3 + 1e-6);
  for (const k of rk) kf.push({ t: B.f3(3.3 + (k.t - 0.8) * (5.6 - 3.3) / 3.5), pose: `R${k.pose}` });
  kf.push({ t: ph.rise.start + 0.1, pose: 'h7' });
  for (const k of rdl.keyframes) if (k.t >= 3.3 - 1e-6) kf.push({ t: B.f3(ph.rise.start + 0.1 + (k.t - 3.3) * ((ph.reset.end - (ph.rise.start + 0.1)) / (6 - 3.3))), pose: k.pose });
  kf.sort((a, b) => a.t - b.t);
  const act = actSplice([{ act: rdl.activation, from: [0, 3.0], to: [0, 3.0] }, { act: row.activation, from: [0.8, 4.3], to: [3.3, 5.6] }, { act: rdl.activation, from: [3.3, 6], to: [5.9, 8.2] }], 8.2);
  if (err > 1.5) console.error(`rdl-row transfer error ${r1(err)}`);
  return { exercise: { kinematics: [] }, poses, keyframes: kf, contacts: rdl.contacts, props: clone(rdl.props), timeline: { duration: 8.2, fps: 60, loop: true, interpolation: 'monotoneCubic', phases: RDLTL }, activation: act, guides: [], checks: clone(rdl.checks), camera: rdl.camera, _err: err };
}
add('dumbbell-rdl-and-bent-over-row', {
  mode: 'same', srcMeta: 'dumbbell-romanian-deadlift', srcEx: rdlRowSrc,
  name: 'Dumbbell RDL and Bent over Row', url: '',
  aliases: ['Romanian deadlift to bent-over row', 'Dumbbell RDL row combo', 'Hinge and row complex'], bodyPart: 'Back and hamstrings', mechanics: 'Compound (hip hinge plus row)', difficulty: 'Intermediate',
  muscles: { target: ['hamstrings_r', 'hamstrings_l', 'glute_max_r', 'glute_max_l', 'lats_r', 'lats_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l'], synergist: ['spinal_extensors_r', 'spinal_extensors_l', 'post_deltoid_r', 'post_deltoid_l', 'biceps_r', 'biceps_l', 'adductors_r', 'adductors_l'], stabilizer: ['forearm_flexors_r', 'forearm_flexors_l', 'upper_traps_r', 'upper_traps_l', 'core'], lengthened: ['hamstrings_r', 'hamstrings_l'] },
  notes: { lats_r: 'Prime mover of the row at the bottom of the hinge.', lats_l: 'Prime mover of the row at the bottom of the hinge.', rhomboids_midtrap_r: 'Retract the shoulder blade at the top of the row.', rhomboids_midtrap_l: 'Retract the shoulder blade at the top of the row.' },
  cues: { setup: 'Stand tall, feet hip width, a dumbbell in each hand in front of the thighs, palms in.', lower: 'Breathe in and push the hips back with soft knees and a flat back; slide the dumbbells down to mid-shin.',
    row: 'Hold the hinge and row both dumbbells to the lower ribs, elbows back.', squeeze: 'Squeeze the shoulder blades together.', rowLower: 'Lower the dumbbells to straight arms; keep the back flat.',
    rise: 'Drive the hips forward and stand tall.', reset: 'Stand tall, brace, repeat.' },
  kinDrop: ['Tempo'],
  extraKin: [kinRow('Row at the bottom', 'Arms hanging below the shoulders at the bottom of the hinge', 'Dumbbells to the lower ribs, elbows past the trunk', 'Row from the hinge with a flat back (clinical opinion)'), kinRow('Tempo', 'Stand 0.8 s', '2.2 s down, 1.1 s row, 0.3 s squeeze, 1.5 s lower, 1.3 s up')],
  mistakes: [{ id: 'm1', mistake: 'Rounding the back at the bottom', fix: 'Hinge only as far as the back stays flat; brace before the row.' }, { id: 'm2', mistake: 'Standing up during the row', fix: 'Hold the hinge angle still while you row.' },
    { id: 'm3', mistake: 'Jerking the dumbbells up', fix: 'Row smoothly and lower under control.' }],
  prescription: { sets: '3', reps: '6-10' },
  metaFix: (sm, src) => { sm.timeline = src.timeline; sm.exercise.cues = src.timeline.phases.map((p) => ({ id: p.cue, phase: p.id, text: SPECS['dumbbell-rdl-and-bent-over-row'].cues[p.id] })); sm.activation = src.activation; sm.guides = []; },
});
// reverse fly, then a row, from the same hinge
function flyRowSrc() {
  const fly = B.loadEx('dumbbell-bent-over-reverse-fly-to-hammer-curl'), row = B.loadEx('dumbbell-bent-over-row');
  const poses = {}; for (const n of ['k0', 'f1', 'f2', 'f3', 'f4']) poses[n] = clone(fly.poses[n]);
  let g = require('./b3-shoulders').armGuess(row.poses.r0), err = 0;
  for (const n of ['r0', 'r1', 'r2', 'r3', 'r4', 'r5']) { const q = transferArm(fly.poses.k0, fly.contacts, row.poses[n], row.contacts, g); err = Math.max(err, q.__err.wrist); delete q.__err; g = require('./b3-shoulders').armGuess(q); B.unwrapTo(q, poses.k0); poses[`R${n}`] = q; }
  const kf = fly.keyframes.filter((k) => k.t <= 3.6 + 1e-6).map((k) => ({ t: k.t, pose: k.pose }));
  const rk = row.keyframes.filter((k) => k.t >= 0.8 - 1e-6 && k.t <= 4.3 + 1e-6);
  for (const k of rk) kf.push({ t: B.f3(3.9 + (k.t - 0.8) * (6.6 - 3.9) / 3.5), pose: `R${k.pose}` });
  kf.push({ t: 6.9, pose: 'k0' });
  const phases = ph5([['setup', 'Hinge, arms hanging', 0, 0.6, 'natural'], ['fly', 'Reverse fly', 0.6, 2.0, 'exhale'], ['flyLower', 'Lower the fly', 2.0, 3.6, 'inhale'], ['row', 'Row', 3.6, 4.9, 'exhale'], ['rowLower', 'Lower the row', 4.9, 6.9, 'inhale']]);
  const act = actSplice([{ act: fly.activation, from: [0, 3.6], to: [0, 3.6] }, { act: row.activation, from: [0.8, 4.3], to: [3.9, 6.6] }], 6.9);
  for (const m of ['biceps_r', 'biceps_l']) if (act[m]) act[m] = act[m].map(([t, v]) => [t, t < 3.6 ? Math.min(v, 0.15) : v]);
  if (err > 1.5) console.error(`fly-row transfer error ${r1(err)}`);
  return { exercise: { kinematics: clone(fly.exercise.kinematics) }, poses, keyframes: kf, contacts: fly.contacts, props: clone(fly.props), timeline: { duration: 6.9, fps: 60, loop: true, interpolation: 'monotoneCubic', phases }, activation: act, guides: [], checks: clone(fly.checks), camera: fly.camera, _err: err };
}
add('dumbbell-rear-delt-fly-and-row', {
  mode: 'same', srcMeta: 'dumbbell-bent-over-reverse-fly-to-hammer-curl', srcEx: flyRowSrc,
  name: 'Dumbbell Rear Delt Fly and Row', url: '',
  aliases: ['Bent-over reverse fly to row', 'Rear delt fly row combo'], bodyPart: 'Shoulders (posterior deltoid) and upper back',
  muscles: { target: ['post_deltoid_r', 'post_deltoid_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'lats_r', 'lats_l'], synergist: ['lat_deltoid_r', 'lat_deltoid_l', 'infraspinatus_r', 'infraspinatus_l', 'biceps_r', 'biceps_l', 'forearm_flexors_r', 'forearm_flexors_l'], stabilizer: ['spinal_extensors_r', 'spinal_extensors_l', 'hamstrings_r', 'hamstrings_l', 'glute_max_r', 'glute_max_l', 'core'] },
  notes: { lats_r: 'Prime mover of the row.', lats_l: 'Prime mover of the row.', biceps_r: 'Assists the row (elbow flexion).', biceps_l: 'Assists the row (elbow flexion).' },
  cues: { setup: 'Feet hip width, knees soft, hinge until the trunk is well inclined with a flat back; dumbbells hanging, palms in.', fly: 'Breathe out and sweep both arms out to the sides, elbows soft, to about back level.',
    flyLower: 'Lower slowly to hanging.', row: 'Breathe out and row both dumbbells to the lower ribs, elbows back.', rowLower: 'Lower slowly to straight arms; that is one rep.' },
  kinDrop: ['Elbow flexion (curl)', 'Tempo'],
  extraKin: [kinRow('Row', 'Arms hanging', 'Dumbbells to the lower ribs, elbows past the trunk'), kinRow('Tempo', 'Hang 0.6 s', '1.4 s fly up, 1.6 s down, 1.3 s row up, 2 s down')],
  mistakes: [{ id: 'm1', mistake: 'Turning the fly into a row', fix: 'Keep the elbows soft and fixed for the fly; bend them only for the row.' }, { id: 'm2', mistake: 'Standing up as you tire', fix: 'Hold the same hinge for both movements.' },
    { id: 'm3', mistake: 'Shrugging', fix: 'Keep the shoulders down and the neck long.' }],
  metaFix: (sm, src) => { sm.timeline = src.timeline; sm.exercise.cues = src.timeline.phases.map((p) => ({ id: p.cue, phase: p.id, text: SPECS['dumbbell-rear-delt-fly-and-row'].cues[p.id] })); sm.activation = src.activation; sm.guides = []; },
});
// half-kneeling diagonal lift and chop with one dumbbell held in both hands (body and hand path of cable-half-kneeling-lift)
add('dumbbell-half-kneeling-lift-and-chop', {
  mode: 'same', src: 'cable-half-kneeling-lift',
  props: (src) => [src.props[0], { id: 'db', kind: 'dumbbell', size: [16, 10, 10], attach: { joint: 'wrist_r', with: 'wrist_l', grip: 'handle' } }],
  name: 'Dumbbell Half Kneeling Lift and Chop', url: '',
  aliases: ['Half-kneeling dumbbell lift and chop', 'Half-kneeling diagonal dumbbell lift'], equipment: ['Dumbbell', 'Mat'],
  phaseLabels: { lift: 'Lift (low to high)', hold: 'Hold high', return: 'Chop (high to low)' },
  cues: { setup: 'Half kneel on the mat, right knee down, left foot flat in front, trunk tall. Hold one light dumbbell between both hands, low beside the right hip.',
    lift: 'Breathe out and lift the dumbbell diagonally across the body to above the left shoulder; hips and chest stay square.', hold: 'Hold high briefly; do not lean or turn.',
    return: 'Breathe in and chop it back down the same diagonal to the right hip, under control.', reset: 'Dumbbell low by the hip; repeat, then switch sides.' },
  kin: { Cable: ['One light dumbbell held between both palms', 'Hands keep the same spacing (≈20 cm)'] },
  mistakes: [{ id: 'm1', mistake: 'Turning the trunk with the dumbbell', fix: 'Keep the chest and hips facing forward; only the arms travel.' }, { id: 'm2', mistake: 'Leaning back at the top', fix: 'Brace and squeeze the glute of the down knee.' },
    { id: 'm3', mistake: 'Dropping the chop', fix: 'Lower along the same line in about 2 s.' }],
  metaFix: (sm) => { const k = sm.exercise.kinematics.find((r) => r.measure === 'Cable'); if (k) { k.measure = 'Load'; k.norm = 'Light load; the anti-rotation demand comes from the diagonal path (clinical opinion)'; } },
});
// one-sided starfish crunch with a dumbbell in the reaching (right) hand: side A of starfish-crunch-beginner
add('dumbbell-single-arm-starfish-crunch-beginner', {
  mode: 'same', src: 'starfish-crunch-beginner',
  srcEx: () => {
    const e = B.loadEx('starfish-crunch-beginner'), D0 = 3.9;
    e.keyframes = e.keyframes.filter((k) => k.t <= 3.3 + 1e-6); e.keyframes.push({ t: D0, pose: 'star' });
    e.timeline = Object.assign(clone(e.timeline), { duration: D0, phases: [e.timeline.phases[0], e.timeline.phases[1], Object.assign(clone(e.timeline.phases[2]), { end: 3.3 }), { id: 'reset', label: 'Rest in the star', start: 3.3, end: D0, breath: 'natural', cue: 'c4' }] });
    const act = {}; for (const [m, c] of Object.entries(e.activation)) { const v0 = B.curveAt(c, 0); act[m] = c.filter(([t]) => t <= 3.3 + 1e-6).concat([[D0, v0]]); }
    e.activation = act; e.guides = (e.guides || []).filter((g) => (g.to ?? 0) <= 3.3);
    return e;
  },
  props: (src) => [...src.props, DB('db', 'r', [26, 10, 10])],
  fix: (ex) => console.log('dbFix', JSON.stringify(dbFix(ex, [['star', 'down'], ['up', 'reach', 'hold']], { size: { length: 26, diameter: 10 } }))),
  name: 'Dumbbell Single Arm Starfish Crunch (beginner)', url: '',
  aliases: ['Weighted one-sided starfish crunch', 'Dumbbell star crunch (bent knee)'], laterality: 'Unilateral', authoredSide: 'right', equipment: ['Dumbbell', 'Exercise mat'],
  cues: { setup: 'Lie in a star: legs straight and apart, arms overhead in a wide V; a light dumbbell in the right hand.', reachA: 'Breathe out, curl up and turn, reaching the dumbbell across to the left shin as the left knee bends in.',
    lowerA: 'Breathe in and lower back to the star, arm and leg long again.', reset: 'Rest briefly; finish the set on this side, then switch.' },
  kin: { Arms: ['Overhead in a wide V; dumbbell in the right hand', 'Right hand carries the dumbbell to the left shin; left arm stays on the mat'] },
  prescription: { sets: '2-3 per side', reps: '8-12' },
  metaFix: (sm, src) => { sm.timeline = src.timeline; sm.exercise.cues = src.timeline.phases.map((p) => ({ id: p.cue, phase: p.id, text: SPECS['dumbbell-single-arm-starfish-crunch-beginner'].cues[p.id] })); sm.activation = src.activation; },
});

// nudge the right arm of the listed poses (shoulder elevation, then forearm turn) until the held dumbbell clears the floor
// and the body by `min` cm
function dbFix(ex, groups, { size, min = 0.5, elev = [0, 3, -3, 6, -6, 9, -9, 12, -12, 15, 18], pron = [0, 20, -20, 40, -40, 60, -60, 80, -80, 100, -100] } = {}) {
  const F3 = require('./b3-shoulders'), Dm = require('./dumbbell');
  const BODY = L.rig.shapes.filter((x) => !/^(eye|brow|hand_r|thumb_r|forearm_r)/.test(x.id));
  const score = (p) => { const W = L.fk(p, ex.contacts); let m = Dm.dumbbellMinY(W, 'r', 'handle', size); for (const pt of F3.dbPoints(W, 'r')) for (const sh of BODY) m = Math.min(m, F3.shapeDist(W, sh, pt)); return m; };
  const out = {};
  for (const names of groups) { // one shared nudge per group of poses (so the interpolation between them stays clear)
    let best = null;
    search: for (const de of elev) for (const dp of pron) {
      const ps = names.map((n) => { const p = clone(ex.poses[n]); p.ch.shoulder_r.elev = r1(p.ch.shoulder_r.elev + de); p.ch.wrist_r.pron = r1(p.ch.wrist_r.pron + dp); return p; });
      const sc = Math.min(...ps.map(score));
      if (sc >= min) { best = { ps, de, dp, sc }; break search; }
      if (!best || sc > best.sc) best = { ps, de, dp, sc, bad: true };
    }
    names.forEach((n, i) => { ex.poses[n] = best.ps[i]; });
    out[names.join('+')] = { de: best.de, dp: best.dp, sc: r1(best.sc), ok: !best.bad };
  }
  return out;
}
// hammer curl with an arm blaster (src/gear/b8-17-blaster.js): the upper arms pinned at the bottom-pose channels, so the
// forearms hinge about fixed elbows resting against the blaster wings
const BLASTER = { id: 'blaster', kind: 'dumbbell', size: [60, 6, 6], params: { shape: 'armBlaster', x: 18.5, xw: 3, y: -4, half: 21, h: 6, strapMid: [18.5, 22, 11], strapTop: [-2, 32.5, 8] }, attach: { joint: 'spine_t12', offset: [0, 0, 0] } };
add('dumbbell-hammer-curls-with-arm-blaster', {
  mode: 'same', src: 'dumbbell-hammer-curl',
  poses: (src) => { const o = {}, b = src.poses.bottom; for (const [n, p] of Object.entries(src.poses)) { const q = clone(p); for (const j of ['shoulder_r', 'shoulder_l', 'sc_r', 'sc_l']) q.ch[j] = clone(b.ch[j]); o[n] = q; } return o; },
  props: (src) => [...clone(src.props), clone(BLASTER)],
  name: 'Dumbbell Hammer Curls (with arm blaster)', url: '',
  aliases: ['Arm blaster hammer curl', 'Hammer curl with arm blaster', 'Elbow-locked dumbbell hammer curl'], equipment: ['Dumbbells', 'Arm blaster'],
  bodyPart: 'Forearms (brachioradialis) and upper arms',
  cues: { setup: 'Stand tall with the arm blaster hung from the neck at elbow height, elbows resting against it; dumbbells at the sides, thumbs forward (neutral grip).',
    lift: 'Breathe out and curl both dumbbells up, thumbs on top; the elbows stay pressed into the blaster.', top: 'Squeeze with the forearms near vertical; no shrug.',
    lower: 'Breathe in and lower slowly to straight arms, elbows still on the blaster.', reset: 'Arms long; repeat.' },
  extraKin: [kinRow('Arm blaster', 'Plate across the front of the trunk at elbow height; elbows rest against its wings', 'Upper arms do not move (shoulder channels held constant)', 'The blaster removes shoulder flexion and swing, so the elbow flexors do all the work (clinical opinion)')],
  mistakes: [{ id: 'm1', mistake: 'Leaning back to start the weight', fix: 'Stand tall; the blaster only works if the trunk stays still.' }, { id: 'm2', mistake: 'Lifting the elbows off the blaster', fix: 'Keep the elbows pressed into the wings all the way up and down.' },
    { id: 'm3', mistake: 'Turning the palms up', fix: 'Keep the thumbs on top throughout.' }],
  after: (ex) => { H.setKin(ex)('Upper arm', 'peak', 'Unchanged: the blaster pins the upper arms'); blasterCheck(ex); },
});
// arm blaster plate (sampled points, spine_t12 frame) against the body over the loop
function blasterCheck(ex) {
  const F3 = require('./b3-shoulders'), P = ex.props.find((p) => p.params && p.params.shape === 'armBlaster').params, tl = R.buildTimeline(ex);
  const xAt = (z) => P.x - (P.x - P.xw) * (z / P.half) ** 2; let m = { d: 1e9 };
  for (let i = 0; i <= 60; i++) {
    const t = (i / 60) * ex.timeline.duration, W = R.evalPose(L.rig, tl.pose(t), ex.contacts), J = W.spine_t12;
    for (let z = -P.half; z <= P.half + 1e-6; z += P.half / 8) for (const dy of [-P.h / 2, 0, P.h / 2]) { const pt = V.add(J.p, Q.rot(J.q, [xAt(z), P.y + dy, z])); for (const sh of L.rig.shapes) { const d = F3.shapeDist(W, sh, pt); if (d < m.d) m = { d: r1(d), id: sh.id, z: r1(z), t: B.f3(t) }; } }
  }
  console.log('blaster clearance', JSON.stringify(m));
}

// lying floor single-arm hammer press with a hollow-body raise (legs and upper back off the mat) on every press: body
// blended from hollow-hold rest -> hold, right arm from dumbbell-lying-on-floor-hammer-press bottom -> top, left arm on the mat
const HPT = ph5([['setup', 'Lying, dumbbell at the chest', 0, 0.6, 'natural'], ['press', 'Press and raise', 0.6, 1.8, 'exhale'], ['top', 'Hold the hollow', 1.8, 2.3, 'hold'], ['lower', 'Lower everything', 2.3, 4.3, 'inhale'], ['reset', 'Rest on the mat', 4.3, 5.0, 'natural']]);
function hollowPressSrc() {
  const ho = B.loadEx('hollow-hold'), pr = B.loadEx('dumbbell-lying-on-floor-hammer-press');
  const lerp = (a, b, f) => a + (b - a) * f;
  const blend = (f) => { const p = clone(ho.poses.rest), h = ho.poses.hold; p.root.pos = p.root.pos.map((v, i) => r1(lerp(v, h.root.pos[i], f))); p.root.rot.pitch = r1(lerp(p.root.rot.pitch, h.root.rot.pitch, f));
    for (const j in p.ch) for (const c in p.ch[j]) if (h.ch[j] && typeof h.ch[j][c] === 'number') p.ch[j][c] = r1(lerp(p.ch[j][c], h.ch[j][c], f)); return p; };
  // left arm on the mat, about 40 degrees out from the side, palm down
  const rest = blend(0), W = L.fk(rest), feet = V.norm([W.pelvis.p[0] - W.neck_c7.p[0], 0, 0]);
  let wT = null;
  const leftAt = (y, body = rest, guess = { plane: 10, elev: 40, axial: 0, flex: 6, pron: 90 }) => { const d = V.norm(V.add(V.scale(feet, Math.cos(40 * R.DEG)), [0, 0, -Math.sin(40 * R.DEG)])); const w = V.add(W.shoulder_l.p, V.scale(d, L.reach(6))); w[1] = y; wT = w; return B.placeLeft(body, { wrist: w, palm: [0, -1, 0], guess }); };
  const armLow = (q) => { const Wq = L.fk(q); let m = 1e9; for (const sh of L.rig.shapes) if (/_l$/.test(sh.id) && /^(upperarm|biceps|triceps|forearm|hand|thumb|elbow)/.test(sh.id)) { const g = R.shapeWorld(Wq, sh); const y = g.kind === 'capsule' ? Math.min(g.a[1] - g.r[0], g.b[1] - g.r[1]) : g.c[1] - Math.hypot(g.axes[0][1], g.axes[1][1], g.axes[2][1]); m = Math.min(m, y); } return m; };
  let y = W.shoulder_l.p[1], left = leftAt(y);
  for (let i = 0; i < 30; i++) { const m = armLow(left); if (Math.abs(m - 0.3) < 0.05) break; y -= m - 0.3; left = leftAt(y); }
  const arms = ['bottom', 'up1', 'up2', 'up3', 'up4', 'up5', 'top'], poses = {};
  // the left hand stays planted on the mat while the upper back curls up (arm re-solved per pose onto the same point)
  const F3 = require('./b3-shoulders'); let gl = F3.armGuess(B.copyArm(clone(rest), left, 'l', 'r'));
  arms.forEach((a, i) => { const p = blend(i / (arms.length - 1)); const q = i ? B.placeLeft(p, { wrist: wT, palm: [0, -1, 0], guess: gl }) : left; gl = F3.armGuess(B.copyArm(clone(p), q, 'l', 'r')); B.copyArm(p, pr.poses[a], 'r', 'r'); B.copyArm(p, q, 'l', 'l'); poses[`k${i}`] = p; });
  const N = arms.length - 1, kf = [{ t: 0, pose: 'k0' }, { t: 0.6, pose: 'k0' }];
  for (let i = 1; i <= N; i++) kf.push({ t: B.f3(0.6 + 1.2 * inv(i / N)), pose: `k${i}` });
  kf.push({ t: 2.3, pose: `k${N}` }); for (let i = N - 1; i >= 0; i--) kf.push({ t: B.f3(2.3 + 2.0 * inv(1 - i / N)), pose: `k${i}` }); kf.push({ t: 5.0, pose: 'k0' });
  // activation: pressing muscles (right side) from the floor press, trunk and hip flexors from the hollow hold, both on the press
  const act = {}, shape = (lo, hi) => [[0, lo], [0.6, lo], [1.4, B.f3(lo + (hi - lo) * 0.8)], [1.8, hi], [2.3, B.f3(hi * 0.95)], [3.3, B.f3(lo + (hi - lo) * 0.5)], [4.3, lo], [5.0, lo]];
  const range = (c) => [Math.min(...c.map((x) => x[1])), Math.max(...c.map((x) => x[1]))];
  for (const [m, c] of Object.entries(pr.activation)) if (!/_l$/.test(m)) act[m] = shape(...range(c));
  for (const [m, c] of Object.entries(ho.activation)) { const [lo, hi] = range(c); act[m] = act[m] ? shape(Math.min(lo, act[m][0][1]), Math.max(hi, act[m][3][1])) : shape(lo, hi); }
  return { exercise: { kinematics: [] }, poses, keyframes: kf, contacts: [], props: [clone(pr.props[0]), DB('db', 'r')], timeline: { duration: 5.0, fps: 60, loop: true, interpolation: 'monotoneCubic', phases: HPT },
    activation: act, guides: [], checks: { plantedContacts: [], stillJoints: [], measure: { name: 'hipFlexion' }, floorTolerance: 0.5 }, camera: pr.camera, _left: left.__err };
}
add('dumbbell-lying-floor-single-arm-hammer-press-with-legs-and-upper-back-raise', {
  mode: 'same', srcMeta: 'dumbbell-lying-on-floor-hammer-press', srcEx: hollowPressSrc, gate: { floor: -0.45 },
  name: 'Dumbbell Lying Floor Single Arm Hammer Press with Legs and Upper Back Raise', url: '',
  aliases: ['Single-arm floor hammer press with hollow raise', 'Hollow-body one-arm floor press', 'Floor press crunch with leg raise'], bodyPart: 'Waist (abs) and chest', laterality: 'Unilateral', authoredSide: 'right',
  mechanics: 'Compound (press plus trunk and hip flexion)', difficulty: 'Intermediate', plane: 'Sagittal', equipment: ['Dumbbell', 'Mat'],
  muscles: { target: ['core', 'pec_r', 'triceps_r'], synergist: ['hip_flexors_r', 'hip_flexors_l', 'obliques_r', 'obliques_l', 'ant_deltoid_r'], stabilizer: ['quads_r', 'quads_l', 'serratus_r', 'forearm_flexors_r', 'infraspinatus_r'] },
  notes: { core: 'Rectus abdominis curls the upper back off the mat and holds the hollow position (Escamilla 2006 style crunch).', hip_flexors_r: 'Lift the straight legs.', hip_flexors_l: 'Lift the straight legs.', pec_r: 'Presses the dumbbell up with the neutral grip.', triceps_r: 'Extends the elbow; the neutral grip with tucked elbow favours it.' },
  cues: { setup: 'Lie on the mat, legs long, a dumbbell in the right hand beside the chest with a neutral grip (palm in), upper arm on the floor; the left arm rests on the mat out to the side.',
    press: 'Breathe out: press the dumbbell up while lifting both straight legs and curling the upper back off the mat.', top: 'Hold the hollow briefly, low back pressed into the mat, arm straight over the shoulder.',
    lower: 'Breathe in and lower the dumbbell, legs and upper back together under control.', reset: 'Rest on the mat for a moment; finish the set, then switch arms.' },
  kinFrom: 'dumbbell-lying-on-floor-hammer-press', kinDrop: ['Knee flexion', 'Tempo', 'Elbow tuck', 'Range of motion'],
  extraKin: [kinRow('Hollow raise', 'Lying flat, legs long', 'Hip flexion about 18 degrees (legs off the mat) and the upper back curled up (spine flexion about 44 degrees summed)', 'Low back stays on the mat (clinical opinion)'),
    kinRow('Free arm', 'Left arm on the mat about 40 degrees out from the side', 'Unchanged'), kinRow('Tempo', 'Rest 0.6 s', '1.2 s up together, 0.5 s hold, 2 s down, 0.7 s rest')],
  mistakes: [{ id: 'm1', mistake: 'Arching the low back as the legs lift', fix: 'Press the low back into the mat; lift the legs less high.' }, { id: 'm2', mistake: 'Pulling on the neck', fix: 'Lead with the chest; keep the chin slightly tucked.' },
    { id: 'm3', mistake: 'Letting the dumbbell drift over the face', fix: 'Press straight up over the shoulder.' }],
  prescription: { sets: '2-3 per arm', reps: '8-12', tempo: '1.2 s up, 0.5 s hold, 2 s down' },
  metaFix: (sm, src) => { sm.timeline = src.timeline; sm.activation = src.activation; sm.guides = []; sm.exercise.cues = src.timeline.phases.map((p) => ({ id: p.cue, phase: p.id, text: SPECS['dumbbell-lying-floor-single-arm-hammer-press-with-legs-and-upper-back-raise'].cues[p.id] })); },
});

// bear plank (knees hovering) on two dumbbells, alternating rows: body and feet of bear-plank-kickback raised so the hands
// grip 18 cm dumbbells, hand contacts and timeline of dumbbell-renegade-row
function bearRowSrc() {
  const F3 = require('./b3-shoulders');
  const kb = B.loadEx('bear-plank-kickback'), rr = B.loadEx('dumbbell-renegade-row');
  const contacts = [clone(kb.contacts.find((c) => c.id === 'leg_r')), clone(kb.contacts.find((c) => c.id === 'leg_l')), clone(rr.contacts.find((c) => c.id === 'hold_r')), clone(rr.contacts.find((c) => c.id === 'hold_l'))];
  const bear = clone(kb.poses.bear), HY = 17.6, dy = HY - bear.ik.arm_r.target[1];
  bear.root.pos[1] = r1(bear.root.pos[1] + dy);
  const hx = bear.ik.arm_r.target[0], hz = bear.ik.arm_r.target[2];
  bear.ik = { leg_r: clone(kb.poses.bear.ik.leg_r), leg_l: clone(kb.poses.bear.ik.leg_l), hold_r: { target: [hx, HY, hz], weight: 1 }, hold_l: { target: [hx, HY, -hz], weight: 1 } };
  const W = L.fk(bear, contacts);
  const q0 = F3.solveArm(bear, { wrist: W.wrist_r.p, elbow: W.elbow_r.p, wElbow: 2, palm: Q.rot(W.wrist_r.q, [1, 0, 0]), thumb: Q.rot(W.wrist_r.q, [0, 0, 1]), guess: { plane: 85, elev: 80, axial: -40, flex: 8, pron: 90 } });
  const e0 = q0.__err;
  const S = W.shoulder_r.p, w0 = W.wrist_r.p, top = [S[0] - 14, S[1] - 14, S[2] + 4];
  const FS = [0, 0.2, 0.4, 0.6, 0.8, 1], keys = []; let g = F3.armGuess(q0), err = 0;
  FS.forEach((f, i) => {
    if (!i) { keys.push(q0); return; }
    const k = ease(f), w = V.add(V.lerp(w0, top, k), [0, 6 * Math.sin(Math.PI * k), 0]);
    const elbow = F3.elbowFor(S, w, [-0.6, 1, 0.35]);
    const q = F3.solveArm(bear, { wrist: w, elbow, wElbow: 0.8, palm: [0, 0, -1], thumb: [1, 0, 0], wPalm: 2, wThumb: 1, guess: g });
    err = Math.max(err, q.__err.wrist); g = F3.armGuess(q); B.unwrapTo(q, keys[i - 1]); keys.push(q);
  });
  const poses = { rest: B.copyArm(B.copyArm(clone(bear), q0, 'r', 'r'), q0, 'r', 'l') };
  keys.forEach((k, i) => {
    const r = clone(poses.rest); B.copyArm(r, k, 'r', 'r'); r.ik.hold_r.weight = 0; poses[`R${i}`] = r;
    const l = clone(poses.rest); B.copyArm(l, k, 'r', 'l'); l.ik.hold_l.weight = 0; poses[`L${i}`] = l;
  });
  const ph = Object.fromEntries(rr.timeline.phases.map((p) => [p.id, p])), N = FS.length - 1, kf = [{ t: 0, pose: 'rest' }];
  for (const s of ['R', 'L']) {
    const up = ph[`row${s}`], top2 = ph[`top${s}`], dn = ph[`lower${s}`];
    kf.push({ t: up.start, pose: 'rest' }, { t: B.f3(up.start + 0.15), pose: `${s}0` });
    for (let i = 1; i <= N; i++) kf.push({ t: B.f3(up.start + 0.15 + (up.end - up.start - 0.15) * inv(FS[i])), pose: `${s}${i}` });
    kf.push({ t: top2.end, pose: `${s}${N}` });
    for (let i = N - 1; i >= 0; i--) kf.push({ t: B.f3(dn.start + (dn.end - dn.start - 0.15) * inv(1 - FS[i])), pose: `${s}${i}` });
    kf.push({ t: dn.end, pose: 'rest' });
  }
  kf.push({ t: rr.timeline.duration, pose: 'rest' });
  if (err > 1 || e0.wrist > 0.5) console.error(`bear row arm error ${r1(err)} rest ${JSON.stringify(e0)}`);
  return { exercise: { kinematics: [] }, poses, keyframes: kf, contacts, props: [clone(kb.props[0]), DB('dbR', 'r', [30, 18, 18]), DB('dbL', 'l', [30, 18, 18])], timeline: rr.timeline, activation: rr.activation, guides: rr.guides || [],
    checks: { stillJoints: ['ankle_r', 'ankle_l', 'pelvis'], plantedContacts: ['leg_r', 'leg_l', 'hold_r', 'hold_l'], measure: { name: 'trunkFlexion' }, floorTolerance: 0.5 }, camera: rr.camera };
}
add('dumbbell-bear-plank-alternating-row', {
  mode: 'same', srcMeta: 'dumbbell-renegade-row', srcEx: bearRowSrc, gate: { dbFloor: -0.05, floor: -0.45 }, dbSize: { length: 30, diameter: 18 },
  name: 'Dumbbell Bear Plank Alternating Row', url: '',
  aliases: ['Bear plank renegade row', 'Bear hold dumbbell row', 'Hovering-knee alternating row'], bodyPart: 'Waist (core) and back',
  cues: { setup: 'On hands and toes with the knees bent and hovering just off the floor, hands gripping two dumbbells under the shoulders, back flat.',
    rowR: 'Breathe out and row the right dumbbell to the ribs; hips stay level, knees stay hovering.', topR: 'Brief squeeze at the top; no twist.', lowerR: 'Lower it back to the floor under control.',
    switch: 'Reset both hands on the dumbbells.', rowL: 'Row the left dumbbell to the ribs, hips level.', topL: 'Brief squeeze; no twist.', lowerL: 'Lower it back under control.', reset: 'Hold the bear position, then repeat.' },
  kinDrop: ['Body line', 'Foot width'],
  extraKin: [kinRow('Bear position', 'Hips over the knees, knees hovering, back flat, hands on dumbbells under the shoulders', 'Unchanged while each arm rows', 'Quadruped hover with a neutral spine (clinical opinion)')],
  mistakes: [{ id: 'm1', mistake: 'Twisting the hips as the dumbbell comes up', fix: 'Widen the feet a little and brace; row more slowly.' }, { id: 'm2', mistake: 'Letting the knees touch down', fix: 'Keep them hovering a few centimetres off the floor.' },
    { id: 'm3', mistake: 'Rounding or sagging the back', fix: 'Keep a flat back from head to tailbone.' }],
  metaFix: (sm) => { sm.exercise.difficulty = 'Intermediate'; },
});

/* ======================= build ======================= */
function srcOf(s, meta) { return s.srcEx ? s.srcEx(meta) : B.loadEx(s.src); }
function altOf(s, src) { return B.alt(src, { ta: s.ta, tb: s.tb, setup: s.setup, gap: s.gap, end: s.end, arm: s.arm, body: s.body }); }

function refOf(s) {
  const num = (s.url.match(/\/(\d+)-/) || [])[1], kind = /animated-gifs/.test(s.url) ? 'Animated GIF' : 'Video';
  return { source: '', productRef: num, title: s.name, url: s.url, listing: `${kind} (title and number from the catalog link; the page could not be read from this environment, so the movement follows the exercise name and standard coaching)`, note: '' };
}
function metaFor(id) {
  const s = SPECS[id];
  const sm = clone(B.loadMeta(s.srcMeta || s.src)), x = sm.exercise;
  const src = srcOf(s, null);
  x.id = id; x.name = s.name; x.aliases = s.aliases; x.reference = refOf(s);
  for (const k of ['bodyPart', 'laterality', 'difficulty', 'mechanics', 'plane', 'equipment', 'secondaryBodyParts']) if (s[k]) x[k] = s[k];
  x.sources = x.sources.map((so) => (so.id === 'movement-reference' ? { id: 'movement-reference', title: `${s.name} (movement reference only)`, url: s.url } : so));
  if (!x.sources.find((so) => so.id === 'movement-reference')) x.sources.unshift({ id: 'movement-reference', title: `${s.name} (movement reference only)`, url: s.url });
  x.kinematics = clone((s.kinFrom ? B.loadEx(s.kinFrom) : src).exercise.kinematics);
  if (s.kinDrop) x.kinematics = x.kinematics.filter((k) => !s.kinDrop.some((p) => k.measure.startsWith(p)));
  for (const [p, [a, b]] of Object.entries(s.kin || {})) { const k = x.kinematics.find((r) => r.measure.startsWith(p)); if (!k) throw new Error(`${id}: no kinematics row ${p}`); k.setup = a; k.peak = b; }
  for (const [p, n] of Object.entries(s.kinNorm || {})) { const k = x.kinematics.find((r) => r.measure.startsWith(p)); k.norm = n; }
  if (s.extraKin) x.kinematics.push(...s.extraKin);
  if (s.mistakes) x.mistakes = s.mistakes;
  if (s.prescription) Object.assign(x.prescription, s.prescription);
  if (s.breathing) Object.assign(x.breathing, s.breathing);
  if (s.safety) for (const [k, v] of Object.entries(s.safety)) x.safety[k] = v;
  if (s.muscles) x.muscles = s.muscles;
  if (s.mode === 'alt') {
    const A = altOf(s, src), tl = B.altTimeline(src, A, s.cues, s.labels);
    sm.timeline = tl.timeline; x.cues = tl.cues;
    sm.activation = B.altActivation(clone(src.activation), A); sm.guides = B.altGuides(src.guides, A);
    if (/Bilateral|Unilateral/.test(x.laterality)) x.laterality = 'Alternating';
  } else {
    sm.timeline = clone(src.timeline);
    if (s.cues) x.cues = sm.timeline.phases.map((p, i) => ({ id: p.cue || `c${i + 1}`, phase: p.id, text: s.cues[p.id] || (x.cues.find((c) => c.phase === p.id) || {}).text || p.label }));
    if (s.phaseLabels) for (const p of sm.timeline.phases) if (s.phaseLabels[p.id]) p.label = s.phaseLabels[p.id];
    sm.activation = clone(src.activation); sm.guides = clone(src.guides || []);
    if (s.mode === 'one') { x.muscles = B.oneMuscles(x.muscles); sm.activation = B.oneActivation(sm.activation, x.muscles); }
  }
  if (x.muscleNotes) { const all = new Set(Object.values(x.muscles).flat()); for (const k of Object.keys(x.muscleNotes)) if (!all.has(k)) delete x.muscleNotes[k]; }
  if (s.notes) Object.assign(x.muscleNotes || (x.muscleNotes = {}), s.notes);
  if (s.metaFix) s.metaFix(sm, src);
  sm.checks = clone(src.checks);
  sm.camera = s.camera || src.camera;
  sm.props = [];
  const txt = JSON.stringify(sm);
  if (txt.includes(String.fromCharCode(167))) throw new Error(`${id}: section symbol in meta`);
  fs.writeFileSync(path.join(__dirname, `../meta/${id}.json`), JSON.stringify(require('../clean-meta')(sm), null, 1));
  return sm;
}

function make(id) {
  const s = SPECS[id], meta = B.loadMeta(id);
  if (s.make) return s.make(meta, s);
  const src = srcOf(s, meta);
  let poses, keyframes;
  if (s.mode === 'alt') ({ poses, keyframes } = altOf(s, src));
  else { poses = s.poses ? s.poses(src) : clone(src.poses); keyframes = clone(src.keyframes); }
  const ex = H.module_(meta, src.contacts, poses, keyframes);
  ex.props = s.props ? s.props(src) : clone(src.props);
  ex.checks.measure = clone(src.checks.measure || { name: 'trunkFlexion' });
  if (s.fix) s.fix(ex);
  return finish(ex, s);
}
function finish(ex, s) {
  const id = ex.exercise.id;
  const rep = B.scan(ex, { held: ex.props.filter((p) => p.kind === 'dumbbell' && p.attach && /^wrist_/.test(p.attach.joint) && !p.attach.with).map((p) => p.attach.joint.slice(-1)), skip: s.skip, size: s.dbSize });
  const peak = ex.checks.measure ? B.setMeasure(ex, s.margin ?? 4) : null;
  if (s.after) s.after(ex, rep);
  console.log(`${ex.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ peak, ...rep })}`);
  B.gate(id, rep, s.gate || {});
  return ex;
}

module.exports = { SPECS, make, metaFor, finish, add, DB, kinRow };
if (require.main === module && process.argv[2] === 'meta') {
  const ids = process.argv.slice(3).length ? process.argv.slice(3) : Object.keys(SPECS);
  for (const id of ids) { metaFor(id); console.log('meta', id); }
}
