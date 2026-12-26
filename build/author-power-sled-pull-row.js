// Power Sled Pull Row: facing a power sled (prop
// kind 'sled', type power_sled, style drag: strap handles to the sled's front ring), knees bent and hips hinged a little,
// holding the handle at waist height. Row: the hands pull from the arms long to beside the waist, elbows driving back,
// dragging the sled 30 cm toward the body; then short shuffle steps back while the arms reach long again (the hands, and so
// the sled, stay put), ready for the next row. Keys: the b4-power.js walking gait (short steps, knees bent, trunk pitched)
// played backward in time, arms re-solved onto the handle every key; the sled follows the hands along the floor and the
// loop restarts at the start mark. Bilateral. Family build/families/b8-06.js (gear-g3lower.js sled helpers).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const P = require('./families/b4-power');
const G = require('./families/gear-g3lower');
const GL = require('./families/gear-lever');
const EQ = require('./families/equip');
const F = require('./families/b8-06');
const ID = 'power-sled-pull-row';
const STEP = 15, HY = +(process.env.HY ?? 100), REACH = +(process.env.RE ?? 48), ROWX = +(process.env.RX ?? 18);
const Fm = P.makeFamily({ toe: 6, half: 10 });
const { keys: gk, travel } = P.gait(Fm, { step: STEP, period: 0.62, knee: 26, pitch: -14, sc: { protract: 4, elevate: 0 }, lift: 5 });
const arm = { w: (W) => [W.shoulder_r.p[0] + 30, HY, W.shoulder_r.p[2] - 6], elbow: (W) => V.add(W.shoulder_r.p, [-6, -20, 6]), thumb: [0, 0, -1], elbowW: 0.3 };
const TP = 1.6; // forward-time push (reversed: the row) before the steps
const keys = gk.map((k) => Object.assign(k, { arm, t: +(k.t + TP).toFixed(3) }));
let { poses, keyframes } = P.chain(Fm, keys);
for (const k of keyframes) void k;
for (const k in poses) delete poses[k].__spec;
const D0 = keyframes[keyframes.length - 1].t + 0.4; keyframes.push({ t: +D0.toFixed(3), pose: keyframes[keyframes.length - 1].pose });
// forward time: 0..TP the stand pose with the arms going from rowed (ROWX ahead of the shoulders) to long (REACH ahead)
const W0 = L.fk(poses.stand, Fm.contacts), sx0 = (W0.shoulder_r.p[0] + W0.shoulder_l.p[0]) / 2, XE = r1(sx0 + REACH);
const pushN = 2, pushKeys = [];
for (let i = 0; i <= pushN; i++) { const nm = `push${i}`; poses[nm] = clone(poses.stand); pushKeys.push({ t: +(0.3 + (TP - 0.4) * i / pushN).toFixed(3), pose: nm }); }
keyframes = [{ t: 0, pose: 'push0' }, ...pushKeys, ...keyframes.filter((k) => k.t >= TP - 1e-6)];
keyframes = keyframes.filter((k, i, a) => i === 0 || k.t > a[i - 1].t + 1e-6);
// reverse time: the steps become short steps back (arms reaching long), the push becomes the row
const D = +D0.toFixed(3);
keyframes = keyframes.map((k) => ({ t: +(D - k.t).toFixed(3), pose: k.pose })).reverse();
const tStep = +(D - TP).toFixed(3), tRow0 = +(D - TP + 0.1).toFixed(3), tRow1 = +(D - 0.3).toFixed(3);
// hands' x at reversed time t: fixed over the sled line while stepping back, then the row (cosine) to ROWX ahead of the shoulders
const hxAt = (t) => { const tf = D - t; if (tf >= TP - 0.1) return XE; if (tf <= 0.3) return r1(sx0 + ROWX); const u = (tf - 0.3) / (TP - 0.4); return r1(sx0 + ROWX + (REACH - ROWX) * (0.5 - 0.5 * Math.cos(Math.PI * u))); };
// dense resample of the reversed loop, then both arms solved onto the handle at every sample (seeded from the previous)
{ const tmp = { timeline: { duration: D }, keyframes, poses, contacts: Fm.contacts }; const rs = G.resample(tmp, +(process.env.DT ?? 0.07)); poses = rs.poses; keyframes = rs.keyframes; }
let prev = null, worst = 0;
const GUESS = [[-30, 30, 0, 90, 90], [0, 30, 0, 90, 60], [20, 50, 0, 90, 40], [60, 60, 0, 90, 20], [80, 60, -60, 90, 10]];
for (const k of keyframes) {
  let p = poses[k.pose]; const W = L.fk(p, Fm.contacts), hx = hxAt(k.t);
  for (const sd of ['r', 'l']) {
    const g = [hx, HY, r1(W.pelvis.p[2] + (sd === 'r' ? 11 : -11))];
    const Sh = W[`shoulder_${sd}`].p, dx = g[0] - Sh[0], elbow = V.add(Sh, V.scale(V.norm([(dx - 30) * 0.6, -20, sd === 'r' ? 8 : -8]), L.UA));
    const start = clone(p); if (prev) for (const j of [`shoulder_${sd}`, `elbow_${sd}`, `wrist_${sd}`]) start.ch[j] = clone(prev.ch[j]);
    const o = { axis: [0, 0, 1], palm: [0, -1, 0], dirW: 0.4, elbow, elbowW: 0.3, contacts: Fm.contacts, grip: 'handle' };
    let q = G.armTo(start, sd, g, { ...o, iters: 250, guesses: prev ? null : GUESS });
    if (q.__err > 0.6) q = G.armTo(start, sd, g, { ...o, iters: 300, guesses: GUESS });
    worst = Math.max(worst, q.__err); delete q.__err; p = q;
  }
  poses[k.pose] = G.round(p); prev = p;
}
const meta = F.meta({
  id: ID, name: 'Power Sled Pull Row', base: 'power-sled-rear-drag', url: F.gv('videos', 18599, 'power-sled-pull-row-female'),
  aliases: ['Sled row', 'Power sled strap row', 'Sled pull and row'], difficulty: 'Intermediate', bodyPart: 'Back',
  equipment: ['Power sled (plate-loaded)', 'Drag strap with handle'],
  set: {
    'timeline.duration': D,
    'timeline.phases': [{ id: 'stepBack', label: 'Step back, arms long', start: 0, end: tStep, breath: 'inhale', cue: 'c1' }, { id: 'row', label: 'Row the sled in', start: tStep, end: tRow1, breath: 'exhale', cue: 'c2' }, { id: 'hold', label: 'Elbows back', start: tRow1, end: D, breath: 'natural', cue: 'c3' }],
    'exercise.cues': [{ id: 'c1', phase: 'stepBack', text: 'Facing the sled, knees bent and hips back, take short steps back while the arms reach long; keep the strap taut.' }, { id: 'c2', phase: 'row', text: 'Brace and row the handle to the waist, elbows driving back and shoulder blades squeezing: the sled slides toward you.' }, { id: 'c3', phase: 'hold', text: 'Elbows back, chest up; then step back again.' }],
    'exercise.muscles': { target: ['lats_r', 'lats_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l'], synergist: ['post_deltoid_r', 'post_deltoid_l', 'biceps_r', 'biceps_l', 'forearm_flexors_r', 'forearm_flexors_l'], stabilizer: ['spinal_extensors_r', 'spinal_extensors_l', 'glute_max_r', 'glute_max_l', 'quads_r', 'quads_l', 'core'] },
    'exercise.muscleNotes': { lats_r: 'Pull the arm back to the side in the row.', lats_l: 'Pull the arm back to the side in the row.', rhomboids_midtrap_r: 'Squeeze the shoulder blades together at the end of the row.', rhomboids_midtrap_l: 'Squeeze the shoulder blades together at the end of the row.', post_deltoid_r: 'Drives the elbow back.', post_deltoid_l: 'Drives the elbow back.', biceps_r: 'Bend the elbow.', biceps_l: 'Bend the elbow.', forearm_flexors_r: 'Hold the handle.', forearm_flexors_l: 'Hold the handle.', spinal_extensors_r: 'Hold the hinged trunk steady.', spinal_extensors_l: 'Hold the hinged trunk steady.', glute_max_r: 'Brace the hips against the pull.', glute_max_l: 'Brace the hips against the pull.', quads_r: 'Hold the bent-knee stance and drive the steps.', quads_l: 'Hold the bent-knee stance and drive the steps.', core: 'Braces the trunk against the sled.' },
    activation: Object.fromEntries([['lats', 0.15, 0.8], ['rhomboids_midtrap', 0.15, 0.8], ['post_deltoid', 0.12, 0.65], ['biceps', 0.12, 0.6], ['forearm_flexors', 0.35, 0.55], ['spinal_extensors', 0.3, 0.45], ['glute_max', 0.2, 0.35], ['quads', 0.25, 0.35], ['core', 0.3, 0.45]].flatMap(([m, lo, hi]) => (m === 'core' ? [m] : [`${m}_r`, `${m}_l`]).map((k) => [k, [[0, lo], [tStep, lo], [+((tStep + tRow1) / 2).toFixed(3), +(lo + (hi - lo) * 0.7).toFixed(3)], [tRow1, hi], [D, +(lo + (hi - lo) * 0.3).toFixed(3)]]]))),
    guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: tStep, to: tRow1, label: 'Hands row to the waist' }],
    'checks.measure': { name: 'rootTravel', min: 20, max: 40 },
    'exercise.safety.cautions': ['Clear the path behind you and use a surface the sled slides on evenly.', 'Keep the back flat in the hinge; let the legs absorb the pull.', 'Start with a light sled to learn the row.', 'Stop if sharp pain, numbness, tingling or giving-way occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'],
    'exercise.safety.regressions': ['Lighter sled.', 'Band row.'], 'exercise.safety.progressions': ['Heavier sled.', 'Longer distance.'],
  },
  mistakes: [['Pulling with the lower back', 'Stay hinged with a flat back; row with the arms and shoulder blades.'], ['Letting the strap go slack', 'Step back far enough that the arms are long before each row.'], ['Shrugging', 'Drive the elbows back, shoulders down.'], ['Standing up tall', 'Keep the knees bent and the hips back.']],
  kin: [['Row', 'Hands from the arms long to beside the waist, elbows behind the trunk (clinical opinion)'], ['Stance', 'Knees bent, hips hinged a little, back flat (clinical opinion)'], ['Steps', 'Short steps back between rows (clinical opinion)'], ['Sled', 'Strap handle held at a constant height; the sled follows the hands'], ['Tempo', 'Brisk row, steady steps (clinical opinion)']],
});
const ex = H.module_(meta, Fm.contacts, poses, keyframes);
const Wst = L.fk(poses[keyframes[0].pose], Fm.contacts), g0 = V.scale(V.add(EQ.gripPoint(Wst, 'r', 'handle').p, EQ.gripPoint(Wst, 'l', 'handle').p), 0.5);
const S = G.sled('power_sled', { o: [r1(g0[0]), r1(g0[1])], range: [-400, 400], sled: { style: 'drag' }, follow: { grip: 'handle', side: 'both' }, dirDeg: 0 });
S.prop.size = [r1(2 * (Math.abs(g0[0]) + 230)), 90, 90];
ex.props = [S.prop, ...GL.handProps()];
const rep = G.sledTrack(ex, S, { planted: ['leg_r', 'leg_l'], skip: { car: /^(hand|thumb|forearm)_/ } });
const set = H.setKin(ex), Wr = L.fk(poses[keyframes[keyframes.length - 1].pose], Fm.contacts), We = L.fk(poses[keyframes[0].pose], Fm.contacts), C = require('./families/eq-cable'), d = (v) => `≈${Math.round(v)}°`;
set('Row', 'setup', `Arms long, elbows ${d(C.elbowAng(We))}`); set('Row', 'peak', `Elbows ${d(C.elbowAng(Wr))}, hands ${r1(ROWX)} cm ahead of the shoulders`);
set('Stance', 'setup', `Knees ${d(H.kneeOf(Wst, 'r'))}, trunk ${d(P.trunkLean(Wst))} from vertical`); set('Stance', 'peak', 'Unchanged');
set('Steps', 'setup', 'Feet together'); set('Steps', 'peak', `${STEP} cm steps, ${travel} cm back per loop`);
set('Sled', 'setup', `Handle ${r1(g0[1])} cm high`); set('Sled', 'peak', `Rowed ${r1(REACH - ROWX)} cm toward the body; hands within ${rep.sled.offLine} cm of the handle line`);
set('Tempo', 'setup', `${r1(tStep)} s of steps`); set('Tempo', 'peak', `${r1(tRow1 - tStep)} s row, ${r1(D - tRow1)} s hold`);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)} (${keyframes.length} keys, ${D} s)\n  hand err ${worst.toFixed(2)} travel ${travel}\n  ${JSON.stringify({ floor: rep.floor, slide: rep.slide, sled: rep.sled })}`);
G.sledGate(ID, rep, { maxOff: 1.0, minCar: -1.0 });
if (worst > 1) { console.error('FAIL: hands off the handle'); process.exitCode = 1; }
void tRow0;
