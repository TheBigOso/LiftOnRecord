// GYM-400: puts together the 47 machine and Smith exercises that were first modelled in Blender. An author file is one line:
//   require('./families/m47')('machine-pullover');
// It joins three things into src/exercises/<id>.json:
//  - the movement and the machine, recorded from the Blender model onto this rig: build/motion/<id>.json
//    (poses, keyframes, planted feet, phase times, solids of the machine for src/gear/studio-solids.js)
//  - the written part: m47-legs.js, m47-upper.js, m47-smith.js
//  - what is measured here on the model itself: the setup and peak angles, the tempo and the activation curves
// Fields of a written part: al search words; body, sec body parts; eq equipment; dif B/I/A; mech; pl plane S/F/T/M;
// t main muscles, s helpers, st steadying muscles, len muscles that lengthen (left and right are added unless one is named);
// n muscle notes; br [working half, returning half]; order 'down' when the lowering comes first; cue one per phase;
// mi [mistake, fix]; k reference ranges [measure, what to measure or '=setup|peak', range, source ids]; ca cautions;
// mo ways to adapt; re easier and pr harder versions; guide [joint, label]; sets, reps, rest, effort, load, prog.
const L = require('../lib');
const { R, V, Q, rig } = L;
const SPECS = { ...require('./m47-legs'), ...require('./m47-upper'), ...require('./m47-smith') };
const SOURCES = require('./m47-sources');

const CORE_ONLY = 'core', BILATERAL_IDS = new Set(L.rigDef.muscles.filter((m) => m.bilateral).map((m) => m.id));
const sides = (names) => (names || []).flatMap((n) => (n === CORE_ONLY || /_[rl]$/.test(n) ? [n] : [`${n}_r`, `${n}_l`]));
const base = (m) => m.replace(/_[rl]$/, '');
const STEADY = { core: 'Keeps the trunk steady.', forearm_flexors: 'Hold the handles.', glute_med: 'Keeps the pelvis level.', adductors: 'Keep the thighs steady.', spinal_extensors: 'Keep the back long.', calves: 'Keep the feet steady.', upper_traps: 'Steady the shoulder blades.', quads: 'Keep the legs steady.', triceps: 'Steady the elbow.' };
const deg = (v) => `≈${Math.round(v)}°`;
const NEUTRAL_ANKLE = V.angle(V.scale(rig.byId.ankle_r.offset, -1), rig.byId.toe_r.offset);

// what a reference range row measures on the model: (W at the time, W at the start, pose) -> text
const bend = (W, a, b, c) => 180 - V.angle(V.sub(W[a].p, W[b].p), V.sub(W[c].p, W[b].p));
const trunkLine = (W) => V.sub(W.neck_c7.p, W.pelvis.p);
const hipBend = (W, s) => 180 - V.angle(trunkLine(W), V.sub(W[`knee_${s}`].p, W[`hip_${s}`].p));
const MEASURE = {
  knee: (W) => deg(bend(W, 'hip_r', 'knee_r', 'ankle_r')), kneeL: (W) => deg(bend(W, 'hip_l', 'knee_l', 'ankle_l')),
  hip: (W) => deg(hipBend(W, 'r')), elbow: (W) => deg(bend(W, 'shoulder_r', 'elbow_r', 'wrist_r')),
  arm: (W) => deg(V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.scale(trunkLine(W), -1))),
  trunk: (W) => deg(V.angle(trunkLine(W), [0, 1, 0])),
  lean: (W) => { const t = trunkLine(W); return `${deg(V.angle(t, [0, 1, 0]))} ${t[0] > 0 ? 'forward' : 'back'}`; },
  ankle: (W) => { const d = NEUTRAL_ANKLE - V.angle(V.sub(W.knee_r.p, W.ankle_r.p), V.sub(W.toe_r.p, W.ankle_r.p)); return `${deg(Math.abs(d))} ${d > 0 ? 'toes up' : 'toes pointed'}`; },
  wrist: (W, W0, pose) => { const f = pose.ch.wrist_r.flex; return `${deg(Math.abs(f))} ${f > 0 ? 'bent down' : 'bent back'}`; },
  abd: (W) => { const t = V.sub(W.knee_r.p, W.hip_r.p); return `${deg(Math.atan2(t[2], -t[1]) / R.DEG)} out`; },
};
const FROM_START = { // measures of how far something has moved since the start: 'rise:joint', 'turn:joint', 'swing:from:to'
  rise: (W, W0, j) => `${(W[j].p[1] - W0[j].p[1]).toFixed(1)} cm up`,
  turn: (W, W0, j) => `${deg(2 * Math.acos(Math.min(1, Math.abs(Q.mul(Q.conj(W0[j].q), W[j].q)[0]))) / R.DEG)} from the start`,
  swing: (W, W0, a, b) => `${deg(V.angle(V.sub(W[b].p, W[a].p), V.sub(W0[b].p, W0[a].p)))} from the start`,
};

module.exports = function m47(id) {
  const s = SPECS[id], m = require(`../motion/${id}.json`);
  const phases = m.phases, n = phases.length, dur = m.duration, down = s.order === 'down', cyclic = n < 5;
  const starts = phases.map((p) => p[0]), ends = [...starts.slice(1), dur];
  if (s.cue.length !== n) throw new Error(`${id}: ${s.cue.length} cues for ${n} phases`);

  // ---- phases, breathing and tempo
  const breaths = s.breaths || (cyclic ? phases.map(() => 'natural') : down ? ['natural', 'inhale', 'hold', 'exhale', 'natural'] : ['natural', 'exhale', 'hold', 'inhale', 'natural']);
  const PHASE_ID = cyclic ? ['right', 'left'] : n === 6 ? ['setup', 'drive', 'pull', 'hold', 'lower', 'reset'] : down ? ['setup', 'lower', 'hold', 'lift', 'reset'] : ['setup', 'lift', 'hold', 'lower', 'reset'];
  const timeline = { duration: dur, fps: 60, loop: true, interpolation: 'monotoneCubic', phases: phases.map(([t, label], i) => ({ id: PHASE_ID[i], label, start: t, end: ends[i], breath: breaths[i], cue: `c${i + 1}` })) };
  const holdAt = cyclic ? starts[1] : starts[n - 3], first = holdAt - (cyclic ? 0 : starts[1]), hold = cyclic ? 0 : ends[n - 3] - holdAt, second = cyclic ? 0 : ends[n - 2] - starts[n - 2];
  const sec1 = (v) => String(Math.round(v * 10) / 10), pause = dur - starts[n - 1] + (cyclic ? 0 : starts[1]);
  const tempo = cyclic ? `${sec1(dur / 2)} s for each drive` : `${sec1(first)}-${sec1(hold)}-${sec1(second)}-${sec1(pause)} (${down ? 'down-hold-up-pause' : 'up-hold-return-pause'}, seconds)`;

  // ---- muscles
  const muscles = { target: sides(s.t), synergist: sides(s.s), stabilizer: sides(s.st) };
  if (s.len) muscles.lengthened = sides(s.len);
  const all = [...muscles.target, ...muscles.synergist, ...muscles.stabilizer, ...(muscles.lengthened || [])];
  const muscleNotes = {};
  for (const x of all) {
    if (x !== CORE_ONLY && !BILATERAL_IDS.has(base(x))) throw new Error(`${id}: no muscle ${x}`);
    muscleNotes[x] = s.n[x] || s.n[base(x)] || (base(x) === 'forearm_flexors' && id.startsWith('smith-') ? 'Hold the bar.' : STEADY[base(x)]);
    if (!muscleNotes[x]) throw new Error(`${id}: no note for ${x}`);
  }
  for (const k in s.n) if (!all.some((x) => x === k || base(x) === k)) throw new Error(`${id}: note for a muscle it does not use, ${k}`);
  const activation = {};
  const curve = (x, low, high) => {
    if (cyclic) { const r = x.endsWith('_r'), a = r ? high : low, b = r ? low : high; return base(x) === 'hip_flexors' ? [[0, b], [dur / 2, a], [dur, b]] : /_[rl]$/.test(x) ? [[0, low], [dur / 4, r ? high : low], [dur / 2, low], [(dur * 3) / 4, r ? low : high], [dur, low]] : [[0, high], [dur, high]]; }
    const [t1, t2, t3, t4] = n === 6 ? [starts[1], starts[3], starts[4], starts[5]] : [starts[1], starts[2], starts[3], starts[4]], mid = low + (high - low) * 0.7;
    return down ? [[0, low], [t1, low], [(t1 + t2) / 2, mid], [t2, high], [t3 + (t4 - t3) * 0.35, high], [t4, low], [dur, low]] : [[0, low], [t1, low], [(t1 + t2) / 2, mid], [t2, high], [t3, high], [(t3 + t4) / 2, mid], [t4, low], [dur, low]];
  };
  const round = (c) => c.map(([t, v]) => [Math.round(t * 1000) / 1000, Math.round(v * 100) / 100]);
  for (const x of muscles.target) activation[x] = round(curve(x, 0.3, 0.95));
  for (const x of muscles.synergist) activation[x] = round(curve(x, 0.2, 0.6));
  for (const x of muscles.stabilizer) activation[x] = round(curve(x, 0.15, 0.3));

  // ---- the module
  const PLANE = { S: 'Sagittal', F: 'Frontal', T: 'Transverse', M: 'Multiplanar' }, LEVEL = { B: 'Beginner', I: 'Intermediate', A: 'Advanced' };
  const one = m.side === 'right', cited = [...new Set(s.k.flatMap((k) => k.slice(3)))], smith = id.startsWith('smith-');
  const loadIs = smith ? 'Pick a bar load' : /weight stack/.test(s.eq[0]) ? 'Pick a stack weight' : 'Pick a plate load';
  const breathing = { pattern: s.breath || `Breathe out as you ${s.br[0]}, breathe in as you ${s.br[1]}.` };
  if (!cyclic) breathing.cadence = `About ${sec1(first)} s ${down ? 'down' : 'for the lift'}, ${sec1(hold)} s hold, about ${sec1(second)} s ${down ? 'up' : 'back'}`;
  const ex = {
    schemaVersion: '1.0.0', rig: { ref: L.rigDef.rigId },
    exercise: {
      id, name: s.name, aliases: s.al, type: 'Strength', bodyPart: s.body, secondaryBodyParts: s.sec, equipment: s.eq, difficulty: LEVEL[s.dif], mechanics: s.mech, plane: PLANE[s.pl],
      laterality: cyclic ? 'Bilateral, alternating' : one ? 'Unilateral' : 'Bilateral', authoredSide: m.side, muscles, breathing,
      prescription: { sets: s.sets || '2-3', reps: s.reps, effort: s.effort || 'Stop 1-3 reps short of failure (RIR 1-3, clinical opinion)', tempo, rest: s.rest || '60-90 s', frequency: 'Train each major muscle group at least twice a week (ACSM 2026)', load: `${loadIs} at which ${s.load}.`, progression: s.prog },
      cues: s.cue.map((text, i) => ({ id: `c${i + 1}`, phase: PHASE_ID[i], text })),
      mistakes: s.mi.map(([mistake, fix], i) => ({ id: `m${i + 1}`, mistake, fix })),
      kinematics: [], sources: [...cited, 'acsm2026'].map((k) => { if (!SOURCES[k]) throw new Error(`${id}: no source ${k}`); return { id: k, ...SOURCES[k] }; }),
      safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', ...s.ca, 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], modify: s.mo, regressions: s.re, progressions: s.pr },
      muscleNotes,
    },
    camera: { default: 'threeQuarter', presets: { threeQuarter: { yaw: m.yaw, pitch: 13, label: '3/4' }, side: { yaw: 0, pitch: 6, label: 'Side' }, front: { yaw: 90, pitch: 10, label: 'Front' }, back: { yaw: -130, pitch: 18, label: 'Back' }, top: { yaw: 60, pitch: 70, label: 'Top' } } },
    // a one-sided machine sits a hair off the middle, which is how the export knows to draw its mirrored twin for the other side
    props: [{ id: 'machine', kind: 'lever_machine', center: [0, 0, one ? 0.02 : 0], params: m.machine }, ...[...m.grip].map((h) => ({ id: `hand_on_machine_${h}`, kind: 'lever_machine', attach: { joint: `wrist_${h}` } }))],
    contacts: m.contacts, timeline, poses: m.poses, keyframes: m.keyframes, activation,
    guides: [{ id: 'mainPath', kind: 'path', joint: s.guide[0], from: cyclic ? 0 : starts[1], to: holdAt, label: s.guide[1] }],
  };

  // ---- measured on the model: angles at the start and at the hold, and the largest value for the library's own check
  const tl = R.buildTimeline(ex), at = (t) => { const pose = tl.pose(t); return [R.evalPose(rig, pose, ex.contacts), pose]; };
  const [W0, P0] = at(0), [W1, P1] = at(holdAt);
  const read = (key) => {
    if (key[0] === '=') return key.slice(1).split('|');
    const [fn, ...a] = key.split(':');
    return FROM_START[fn] ? ['Start position', FROM_START[fn](W1, W0, ...a)] : [MEASURE[fn](W0, W0, P0), MEASURE[fn](W1, W0, P1)];
  };
  ex.exercise.kinematics = [...s.k.map(([measure, key, norm, ...sources]) => { const [setup, peak] = read(key); return { measure, setup, peak, norm, sources }; }),
    { measure: 'Tempo', setup: cyclic ? 'Steady rhythm' : `Pause ${sec1(pause)} s between reps`, peak: cyclic ? tempo : `${sec1(first)} s ${down ? 'down' : 'up'}, ${sec1(hold)} s hold, ${sec1(second)} s ${down ? 'up' : 'back'}`, norm: 'Controlled, without jerking (clinical opinion)', sources: [] }];
  const CHECKS = { // the same measures as test/verify.mjs
    kneeFlexion: (W) => Math.max(bend(W, 'hip_r', 'knee_r', 'ankle_r'), bend(W, 'hip_l', 'knee_l', 'ankle_l')),
    trunkFlexion: (W) => V.angle(trunkLine(W), [0, 1, 0]), rootTravel: (W) => V.len(V.sub(W.pelvis.p, W0.pelvis.p)),
  };
  const range = Object.fromEntries(Object.keys(CHECKS).map((k) => [k, [Infinity, -Infinity]]));
  for (let i = 0; i <= 200; i++) { const [W] = at((dur * i) / 200); for (const k in CHECKS) { const v = CHECKS[k](W), r = range[k]; r[0] = Math.min(r[0], v); r[1] = Math.max(r[1], v); } }
  const name = ['rootTravel', 'trunkFlexion', 'kneeFlexion'].sort((a, b) => (range[b][1] - range[b][0]) - (range[a][1] - range[a][0]))[0], peak = range[name][1];
  ex.checks = { plantedContacts: m.planted, stillJoints: m.still, measure: { name, min: Math.floor(peak - 3), max: Math.ceil(peak + 3) }, floorTolerance: 0.5 };
  console.log(`${s.name}: wrote ${L.write(ex)} (${name} up to ${peak.toFixed(1)})`);
};
