// Machine Kneeling Reverse Hyperextension:
// prone on the pad of a reverse-hyper station (a flat bench pad,
// head toward +X past the far end, hands gripping the pad edges), hips just past the near end. Start "kneeling": both legs
// hang with the thighs nearly vertical and the knees bent about 85 degrees, the knees resting on a low pad. A roller on a
// plate-loaded lever (prop kind 'lever_machine', leg_curl_lying preset re-fitted: arm outside the right leg, pivot on the
// hip joint axis) sits across the backs of both thighs just above the knees. Squeeze the glutes and lift both bent legs
// by extending the hips until the thighs are level with the body, pause, then lower the knees back to the pad. The knee
// angle stays fixed, so the roller rides one spot on the thighs and the lever's arc is exact. Body poses after
// author-reverse-hyper-on-flat-bench.js (bench, trunk, arms); lever by gear-g3lower.js leverFromBase. Bilateral.
const L = require('./lib');
const { r1, clone } = L;
const H = require('./families/hips');
const GL3 = require('./families/gear-g3lower');
const F = require('./families/b8-32');
const ID = 'lever-kneeling-reverse-hyperextension', BASE = 'reverse-hyper-on-flat-bench';
const KNEE = 85;
const meta = F.meta({
  id: ID, name: 'Machine Kneeling Reverse Hyperextension', aliases: ['Kneeling reverse hyper machine', 'Bent-knee lever reverse hyper', 'Machine kneeling hip extension'],
  ref: F.gv(6096, 'lever-kneeling-reverse-hyperextension-female', 'Machine Kneeling Reverse Hyperextension', 'animated-gifs'),
  bodyPart: 'Hips (glutes)', secondary: ['Thighs (hamstrings)', 'Back (lower back)'], equipment: ['Reverse hyperextension station with a plate-loaded lever roller and knee pad'],
  difficulty: 'Intermediate', mechanics: 'Isolation (hip extension, knees bent)', plane: 'Sagittal', laterality: 'Bilateral, symmetric',
  muscles: { target: ['glute_max*'], synergist: ['hamstrings*', 'spinal_extensors*'], stabilizer: ['core', 'forearm_flexors*', 'lats*'] },
  notes: { glute_max: 'Prime mover: extends the hips against the roller; the bent knees take much of the hamstrings out (clinical opinion).', hamstrings: 'Help extend the hips (less than with straight legs).', spinal_extensors: 'Hold the pelvis and low back as the legs reach level (Callaghan 1998 for spine loads).', core: 'Keeps the trunk still on the pad.', forearm_flexors: 'Grip the pad.', lats: 'Hold the trunk on the pad.' },
  breathing: ['Breathe out as the legs lift, breathe in as they lower.', 'About 1.2 s up, short pause, 1.6 s down'],
  rx: ['2-4', '10-15', '1.2-0.6-1.6-0.6 (up-hold-down-rest, seconds)', '1-2 times a week', 'Add reps, then load the lever'],
  phases: [
    ['setup', 'Knees on the pad', 'natural', 0.3, 'Lie face down on the pad with the hips just past its end, hands holding the pad; legs hang with the knees bent and resting on the low pad, the roller across the backs of the thighs.'],
    ['raise', 'Lift the legs', 'exhale', 0.9, 'Squeeze the glutes and lift both bent legs by extending the hips.'],
    ['hold', 'Thighs level', 'hold', 1, 'Pause with the thighs level with the body; do not arch past it.'],
    ['lower', 'Lower', 'inhale', 0.5, 'Lower the knees back toward the pad under control.'],
    ['reset', 'Knees on the pad', 'natural', 0.3, 'Touch the knees down lightly, then repeat.'],
  ],
  mistakes: [['Arching the low back at the top', 'Stop with the thighs level with the body.'], ['Swinging the legs', 'Lift and lower under control; pause at the top.'], ['Straightening the knees', 'Keep the knee bend fixed so the glutes do the work.'], ['Lifting the chest off the pad', 'Keep the trunk still and hold the pad.']],
  kin: [['Hip extension', 'From flexed (knees on the pad) to the thighs about level with the body (clinical opinion)'], ['Knee', 'Fixed bend of about 80-90 degrees (from the exercise name)'], ['Trunk', 'Still on the pad (clinical opinion); spine loads in extension exercises (Callaghan 1998)', ['callaghan1998']], ['Lever', 'Roller on the backs of the thighs, lever pivot on the hip axis (machine design)'], ['Tempo', 'Controlled, with a pause at the top (clinical opinion)']],
  sources: ['callaghan1998', 'macadam2019'],
  safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'Low back pain: shorten the top of the range; no arching past level.'], modify: ['Smaller range.'], regressions: ['Reverse hyper on a flat bench (body weight).', 'Glute bridge.'], progressions: ['More load on the lever.', 'Pause 2 s at the top.'] },
  camera: 'threeQuarter', planted: [], still: ['spine_t6', 'pelvis'], measure: 'hipFlexion',
  guides: [{ id: 'kneePath', kind: 'path', joint: 'knee_r', from: 0.6, to: 1.8, label: 'Knees lift on an arc about the hips' }],
}, BASE);
// body module (no lever yet): base poses with the knees fixed at KNEE
const base = clone(require(`../src/exercises/${BASE}.json`));
const ex0 = F.attach(base, meta);
for (const p of Object.values(ex0.poses)) { p.ch.knee_r = { flex: KNEE }; p.ch.knee_l = { flex: KNEE }; p.ch.ankle_r = { dorsi: -20 }; p.ch.ankle_l = { dorsi: -20 }; p.ch.hip_r.flex = r1(Math.max(p.ch.hip_r.flex, -4)); p.ch.hip_l.flex = r1(Math.max(p.ch.hip_l.flex, -4)); }
ex0.poses.bottom.ch.hip_r.flex = 82; ex0.poses.bottom.ch.hip_l.flex = 82;
L.write(ex0);
delete require.cache[require.resolve(`../src/exercises/${ID}.json`)];
const W0 = L.fk(ex0.poses.bottom, ex0.contacts), knee = W0.knee_r.p;
const kneePad = { c: [r1(knee[0] - 2), r1((knee[1] - 4.6) / 2), 0], size: [16, r1(knee[1] - 4.6), 40], kind: 'box' };
const out = GL3.leverFromBase(ID, ID, {
  type: 'leg_curl_lying', correct: false, noHands: true,
  follow: { joints: ['hip_r', 'knee_r'], t: 0.72, off: -10.5 },
  fit: { x: [-60, 20], y: [-10, 60] },
  params: { armZ: 26, endKind: 'roller', endSize: [40, 5], range: [-120, 10], seat: null, back: null, load: 'plates', stack: null, plateAt: 0.5, pads: [kneePad] },
  skipClear: /^(hand|thumb|forearm)_/, partSkip: { pads: /^(foot|toe|shank|calf)_/ },
  gate: { maxOffArc: 1.0, minClear: -1.5 },
});
const ex = out.ex, set = H.setKin(ex), tl = L.R.buildTimeline(ex), topP = tl.pose(2.1), Wt = L.fk(topP, ex.contacts);
set('Hip extension', 'setup', `Hip flexion ${F.d(82)} with the knees on the pad`); set('Hip extension', 'peak', `Thighs about level (hip flexion ${F.d(topP.ch.hip_r.flex)})`);
set('Knee', 'setup', `${F.d(KNEE)} (fixed)`); set('Knee', 'peak', 'Unchanged');
set('Trunk', 'setup', 'Prone on the pad, hands holding its edges'); set('Trunk', 'peak', 'Unchanged');
set('Lever', 'setup', `Roller across the backs of the thighs just above the knees; lever pivot on the hip axis (${out.M.P.pivot.slice(0, 2).map(r1)})`); set('Lever', 'peak', `Lever swings ${r1(out.rep.arms.arm.range[1] - out.rep.arms.arm.range[0])}°`);
set('Tempo', 'setup', 'Knees on the pad 0.6 s'); set('Tempo', 'peak', '1.2 s up, 0.6 s hold, 1.6 s down');
F.setMeasure(ex, 'hipFlexion');
const rep = F.check(ID, ex);
console.log(`  rewrote ${L.write(ex)} ${JSON.stringify(rep)} knee y ${r1(knee[1])} hip ${W0.hip_r.p.map(r1)}`);
