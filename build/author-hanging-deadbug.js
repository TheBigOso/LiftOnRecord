// Hanging Deadbug: dead hang
// from a pull-up bar, overhand grip a little wider than the shoulders, shoulder blades set down. Raise both knees into a
// tabletop (hips and knees about 90 degrees) with the pelvis tucked, then, keeping the trunk still, extend the right leg
// long and straight in front while the left stays tucked; return it, then extend the left leg. Lower to the hang at the
// end of the set (here: once per loop). Bilateral, alternating. Built from author-hanging-leg-hip-raise.js (same bar,
// grip, planted hands and root solve keeping the arms at length and the centre of mass under the hands) with the two legs
// set separately.
const L = require('./lib');
const { R, V, Q, rig, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const HB = require('./families/b5-barkb');
const HB8 = require('./families/b8-59');
const meta = HB8.meta({
  id: 'hanging-deadbug', name: 'Hanging Deadbug', url: '',
  aliases: ['Hanging dead bug', 'Hanging alternating leg extension', 'Hanging tabletop leg extension'],
  bodyPart: 'Hips (hip flexors)', secondary: ['Waist (abdominals)', 'Forearms (grip)'], equipment: ['Pull-up bar'], difficulty: 'Advanced',
  mechanics: 'Isometric hip and trunk flexion in a hang with alternating knee extension', plane: 'Sagittal', laterality: 'Bilateral, alternating', side: 'bilateral',
  muscles: { target: ['hip_flexors*', 'core'], synergist: ['obliques*', 'quads*'], stabilizer: ['forearm_flexors*', 'lats*', 'serratus*', 'triceps*', 'rhomboids_midtrap*'] },
  notes: { hip_flexors: 'Hold the thighs up and lift the extended leg, a longer lever on each side (Andersson 1997 for hanging leg raises).', core: 'Keeps the pelvis tucked and the trunk still while one leg extends (anti-extension; Escamilla 2006).', quads: 'Straighten the extending knee.', forearm_flexors: 'Hold the hang.' },
  breathing: ['Breathe out as each leg extends, breathe in as it returns.', 'About 1 s out, 1 s back per leg'],
  rx: ['2-3', '6-10 per leg', 'Controlled', '2 times a week', 'Pause with the leg extended, then extend both legs (hanging leg raise)'],
  phases: [['setup', 'Dead hang', 0, 0.6, 'natural', 0.2, 'Hang from the bar, grip a little wider than the shoulders, shoulder blades pulled down.'],
    ['tuck', 'Knees up', 0.6, 1.5, 'exhale', 0.7, 'Raise both knees to a tabletop and tuck the pelvis.'],
    ['extR', 'Right leg out', 1.5, 2.6, 'exhale', 1, 'Keeping the trunk still, extend the right leg long in front; the left stays tucked.'],
    ['backR', 'Right leg back', 2.6, 3.4, 'inhale', 0.7, 'Bring the right knee back to the tabletop.'],
    ['extL', 'Left leg out', 3.4, 4.5, 'exhale', 1, 'Extend the left leg long in front; the right stays tucked.'],
    ['backL', 'Left leg back', 4.5, 5.3, 'inhale', 0.7, 'Bring the left knee back to the tabletop.'],
    ['down', 'Lower', 5.3, 6.3, 'inhale', 0.25, 'Lower both legs to the hang without swinging.']],
  mistakes: [['Swinging', 'Set the shoulders and move the legs slowly; pause in the tabletop.'], ['Letting the pelvis drop as the leg extends', 'Keep the pelvis tucked; extend the leg only as low as you can hold.'], ['Shrugging into the ears', 'Keep the shoulder blades pulled down.']],
  kin: [['Hip flexion', 'Tabletop about 90 degrees; the extending leg stays near horizontal (clinical opinion; Andersson 1997)', ['andersson1997']], ['Knees', 'Tucked about 90 degrees, the extending knee straightens (clinical opinion)', []], ['Body swing', 'Trunk stays still under the bar (clinical opinion)', []], ['Tempo', 'Controlled (clinical opinion)', ['escamilla2006']]],
  sources: ['andersson1997', 'escamilla2006'],
  safety: { cautions: ['Shoulder pain in the hang: use straps or skip.', 'Grip fatigue: shorter sets.'], modify: ['Smaller leg extension (knee only partly straight).'], regressions: ['Hanging knee raise.', 'Lying dead bug.'], progressions: ['Hanging leg raise.', 'Pause 2 s with the leg extended.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 50, pitch: 10, label: '3/4' } },
  guides: [{ id: 'anklePath', kind: 'path', joint: 'ankle_r', from: 1.5, to: 2.6, label: 'Right leg extends' }],
  planted: ['arm_r', 'arm_l'], measure: 'hipFlexion',
});

const env = (k, d) => +(process.env[k] ?? d);
const BAR_H = env('BAR_H', 214);          // bar centre height (cm): straight legs clear the floor in the dead hang
const GZ = env('GZ', 25);                 // grip point |z| (cm): hands a little wider than the shoulder joints (|z| 20)
const PB = EQ.pullupBar({ height: BAR_H, width: 120 });
const bar = PB.bar;
const G = HB.overhandGrip({ bar, barH: BAR_H, gz: GZ, tilt: 5 });
const { WT, contacts, grip } = G;

// Keys. hip/knee/ankle: legs (both the same); spine flex per segment (+ = flexion: the pelvis curls up); sc: shoulder
// blades; shX: shoulder joint x relative to the hands (- = behind the bar); flex: elbow (arms nearly straight)
const T = { hip: 92, knee: 92, ankle: -15 }, EXT = { hip: 84, knee: 6, ankle: -20 };
const legs = (r, l) => ({ r, l });
const KEY = {
  hang: { legs: legs({ hip: 3, knee: 8, ankle: -12 }, { hip: 3, knee: 8, ankle: -12 }), spine: [0, 0, 0], neck: [0, 0], sc: { protract: 4, elevate: 22 }, shX: null, flex: 6 },
  set: { legs: legs({ hip: 6, knee: 10, ankle: -12 }, { hip: 6, knee: 10, ankle: -12 }), spine: [0, 0, 0], neck: [0, 0], sc: { protract: 0, elevate: 8 }, shX: null, flex: 6 },
  t1: { legs: legs({ hip: 48, knee: 55, ankle: -14 }, { hip: 48, knee: 55, ankle: -14 }), spine: [4, 2, 0], neck: [2, 2], sc: { protract: 0, elevate: 5 }, shX: -3, flex: 7 },
  tuck: { legs: legs(T, T), spine: [10, 6, 2], neck: [4, 4], sc: { protract: 0, elevate: 3 }, shX: -6, flex: 8 },
  eR1: { legs: legs({ hip: 88, knee: 50, ankle: -18 }, T), spine: [10, 6, 2], neck: [4, 4], sc: { protract: 0, elevate: 3 }, shX: -7, flex: 8 },
  extR: { legs: legs(EXT, T), spine: [11, 6, 2], neck: [4, 4], sc: { protract: 0, elevate: 3 }, shX: -8, flex: 9 },
  eL1: { legs: legs(T, { hip: 88, knee: 50, ankle: -18 }), spine: [10, 6, 2], neck: [4, 4], sc: { protract: 0, elevate: 3 }, shX: -7, flex: 8 },
  extL: { legs: legs(T, EXT), spine: [11, 6, 2], neck: [4, 4], sc: { protract: 0, elevate: 3 }, shX: -8, flex: 9 },
};
const st = L.POSES.standing();
function bodyPose(k, root = [0, 100, 0], pitch = 0) {
  const p = clone(st.pose); delete p.ik;
  p.root.pos = root.slice(); p.root.rot = { pitch };
  ['spine_l5', 'spine_t12', 'spine_t6'].forEach((j, i) => { p.ch[j] = { rot: 0, latFlex: 0, flex: k.spine[i] }; });
  p.ch.neck_c7 = { rot: 0, flex: k.neck[0] }; p.ch.head_c1 = { rot: 0, flex: k.neck[1] };
  p.ch.sc_r = clone(k.sc); p.ch.sc_l = clone(k.sc);
  for (const s of ['r', 'l']) { const g = k.legs[s]; p.ch[`hip_${s}`] = { flex: r1(g.hip), abd: 1, rot: 0 }; p.ch[`knee_${s}`] = { flex: r1(g.knee) }; p.ch[`ankle_${s}`] = { dorsi: r1(g.ankle) }; }
  p.ch.shoulder_r = { plane: 20, elev: 170, axial: 0 }; p.ch.shoulder_l = clone(p.ch.shoulder_r); p.ch.elbow_r = { flex: k.flex }; p.ch.elbow_l = { flex: k.flex };
  return p;
}
// root (x, y, pitch): arm length, shoulder x, centre of mass under the hands
function placeKey(k) {
  const want = L.reach(k.flex);
  const objs = [
    (W) => [(V.len(V.sub(W.shoulder_r.p, WT.r)) - want) * 3, k.shX == null ? 0 : (W.shoulder_r.p[0] - (WT.r[0] + k.shX)) * 2, (HB.comX(W) - WT.r[0]) * 2, Math.max(0, W.shoulder_r.p[1] - WT.r[1] + 20) * 5],
    (W, q) => [k.shX == null ? q.root.rot.pitch * 0.5 : 0], // dead hang: body vertical, the shoulders find their place
  ];
  const s = L.solvePose(bodyPose(k, [0, 110, 0], 0), ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], objs, { iters: 400 });
  return s;
}
const poses = {}, place = {};
const solveNamed = (n, k) => { const s = placeKey(k); place[n] = { cost: +s.cost.toFixed(4), pitch: s.pose.root.rot.pitch }; poses[n] = G.fitArms(s.pose, k.flex); };
for (const [n, k] of Object.entries(KEY)) solveNamed(n, k);
// in-between keys: solved from blended key settings (so the hands stay planted and the balance holds between keys)
const lerpN = (a, b, f) => (a == null || b == null ? null : a + (b - a) * f);
function lerpKey(a, b, f) {
  const o = { spine: a.spine.map((v, i) => v + (b.spine[i] - v) * f), neck: a.neck.map((v, i) => v + (b.neck[i] - v) * f), sc: { protract: lerpN(a.sc.protract, b.sc.protract, f), elevate: lerpN(a.sc.elevate, b.sc.elevate, f) } };
  o.flex = lerpN(a.flex, b.flex, f); o.legs = {}; for (const s of ['r', 'l']) { o.legs[s] = {}; for (const c of ['hip', 'knee', 'ankle']) o.legs[s][c] = lerpN(a.legs[s][c], b.legs[s][c], f); }
  o.shX = a.shX == null && b.shX == null ? null : lerpN(a.shX ?? 0, b.shX ?? 0, f);
  return o;
}
const SEQ = [['hang', 0], ['hang', 0.6], ['set', 0.8], ['t1', 1.15], ['tuck', 1.5], ['eR1', 2.0], ['extR', 2.4], ['extR', 2.6], ['eR1', 3.0], ['tuck', 3.4], ['eL1', 3.9], ['extL', 4.3], ['extL', 4.5], ['eL1', 4.9], ['tuck', 5.3], ['t1', 5.7], ['set', 6.05], ['hang', 6.3]];
const keyframes = [];
SEQ.forEach(([n, t], i) => {
  if (i > 0 && SEQ[i - 1][0] !== n) {
    const [pn, pt] = SEQ[i - 1], nm = [pn, n].sort().join('_');
    if (!poses[nm]) solveNamed(nm, lerpKey(KEY[pn], KEY[n], 0.5));
    keyframes.push({ t: +((pt + t) / 2).toFixed(3), pose: nm });
  }
  keyframes.push({ t, pose: n });
});

const ex = HB8.assemble(meta, { contacts, poses, keyframes, props: [PB.prop] });
for (const p of Object.values(ex.poses)) p.ik = { arm_r: { target: WT.r, weight: 1 }, arm_l: { target: WT.l, weight: 1 } };

// Self-check over the loop
const barA = V.sub(bar.c, [0, 0, 60]), barB = V.add(bar.c, [0, 0, 60]);
const barClear = (W) => EQ.segmentClear(W, barA, barB, bar.r, { skip: /^(hand|thumb)_/, n: 24 });
const tl = R.buildTimeline(ex), Dur = ex.timeline.duration;
const rep = { slide: 0, floor: 1e9, floorAt: null, bar: 1e9, barAt: null, gripErr: 0, comX: 0 };
for (let i = 0; i <= 1080; i++) {
  const t = (i / 1080) * Dur, W = R.evalPose(rig, tl.pose(t), ex.contacts);
  for (const s of ['r', 'l']) { rep.slide = Math.max(rep.slide, V.len(V.sub(W[`wrist_${s}`].p, WT[s]))); rep.gripErr = Math.max(rep.gripErr, V.len(V.sub(EQ.gripPoint(W, s).p, grip[s]))); }
  const f = L.shapeMinY(W); if (f.y < rep.floor) { rep.floor = f.y; rep.floorAt = [f.id, +t.toFixed(2)]; }
  const c = barClear(W); if (c.d < rep.bar) { rep.bar = c.d; rep.barAt = [c.id, +t.toFixed(2)]; }
  rep.comX = Math.max(rep.comX, Math.abs(HB.comX(W) - WT.r[0]));
}
const viol = HB.limitViolations(ex);
for (const k of ['slide', 'floor', 'bar', 'gripErr', 'comX']) rep[k] = +rep[k].toFixed(3);
const Wh = L.fk(poses.hang, contacts), Wt = L.fk(poses.extR, contacts);
const legAng = (W) => Math.round(Math.atan2(W.ankle_r.p[1] - W.hip_r.p[1], Math.abs(W.ankle_r.p[0] - W.hip_r.p[0])) / R.DEG);
const trunkBack = (W) => Math.round(Math.atan2(W.pelvis.p[0] - W.neck_c7.p[0], W.neck_c7.p[1] - W.pelvis.p[1]) / R.DEG);
HB8.kin(ex, {
  'Hip flexion': [`≈${KEY.hang.legs.r.hip}° in the dead hang`, `Tabletop ≈${T.hip}°; extended leg ≈${EXT.hip}° (${legAng(Wt)}° from horizontal)`],
  Knees: ['Nearly straight in the hang', `Tucked ≈${T.knee}°, the extending knee ≈${EXT.knee}°`],
  'Body swing': ['Body hangs under the hands', `Trunk ${trunkBack(Wt)}° back from vertical with a leg out; centre of mass within ${rep.comX.toFixed(1)} cm of the hands`],
  Tempo: ['Hang 0.6 s', 'Knees up 0.9 s; each leg about 0.9 s out, 0.2 s hold, 0.8 s back; lower 1 s'],
});
HB8.finish(ex, meta, { pad: 4, extra: { place, rep, viol }, fails: [rep.slide > 0.05 && 'hands slide', rep.floor < 0 && 'feet touch the floor', rep.bar < 0.5 && 'body through the bar', viol.length && 'joint limits'].filter(Boolean) });
