// Kettlebell Pirate Ships:
// wide stance, knees soft, one kettlebell held by the horns in both hands with the arms
// straight out in front at chest height, the bell hanging below the handle. Rotate the trunk to one side, carrying the bell
// in a wide arc with long arms (the hips turn a little over the planted feet, the ribcage turns most), pass back through the
// middle and rotate to the other side, like a ship rocking. Feet planted. Bilateral (both sides in each loop). Body from
// the lunge family (as the b7-09 band twist: pelvis yaw over planted feet plus spine rotation split mostly thoracic); the
// hands are solved in every key onto one handle on an arc in front of the chest (b7-10 twoHandsAt), and the bell is the
// free kettlebell of src/gear/b7-09-kbfree.js hanging under gravity from the handle (hold 'pass' with equal elbows).
const L = require('./lib');
const { V, Q, r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const B = require('./families/b8-39');
const { D, T } = B;

const meta = D.mkMeta('kettlebell-strong-russian-twist', {
  id: 'kettlebell-pirate-ships', name: 'Kettlebell Pirate Ships', url: '',
  aliases: ['Kettlebell pirate ship rotations', 'Standing kettlebell arc rotation', 'Kettlebell standing rainbow twist'],
  exercise: { type: 'Strength (standing trunk rotation with straight arms)', bodyPart: 'Waist (obliques)', secondaryBodyParts: ['Shoulders (front deltoid, isometric)', 'Core', 'Hips'], mechanics: 'Compound (trunk rotation with the arms held straight)', plane: 'Transverse', equipment: ['Kettlebell'],
    muscles: { target: ['obliques_r', 'obliques_l', 'core'], synergist: ['ant_deltoid_r', 'ant_deltoid_l', 'spinal_extensors_r', 'spinal_extensors_l', 'glute_med_r', 'glute_med_l'], stabilizer: ['quads_r', 'quads_l', 'glute_max_r', 'glute_max_l', 'serratus_r', 'serratus_l', 'forearm_flexors_r', 'forearm_flexors_l', 'upper_traps_r', 'upper_traps_l'] } },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 4.6, label: 'Wide arc at chest height' }],
});
const DUR = 5.4;
B.timeline(meta, DUR, [['setup', 'Arms out, bell in front', 0, 0.6], ['right', 'Rotate right', 0.6, 1.6, 'exhale'], ['back1', 'Back through the middle', 1.6, 2.6, 'inhale'], ['left', 'Rotate left', 2.6, 3.6, 'exhale'], ['back2', 'Back to the middle', 3.6, 4.6, 'inhale'], ['reset', 'Reset', 4.6, DUR]], [
  'Stand wide, knees soft. Hold the kettlebell by the horns with straight arms out in front at chest height.',
  'Brace and rotate to the right, the bell travelling in a wide arc with long arms; let the hips turn a little.',
  'Rotate back through the middle under control.',
  'Rotate to the left the same way.',
  'Return to the middle.',
  'Reset the brace and repeat.',
]);
for (const k of Object.keys(meta.activation)) if (!/^(obliques|core|spinal)/.test(k)) delete meta.activation[k];
for (const s of ['r', 'l']) { B.actFrom(meta, `ant_deltoid_${s}`, 'core', 0.7); B.actFrom(meta, `glute_med_${s}`, 'core', 0.4); B.actFrom(meta, `forearm_flexors_${s}`, 'core', 0.4); if (!meta.activation[`spinal_extensors_${s}`]) B.actFrom(meta, `spinal_extensors_${s}`, 'core', 0.4); }
// rotation sides: the obliques swap with the direction (illustrative)
{ const peak = (t1, t2) => [[0, 0.2], [0.6, 0.25], [t1, 0.75], [t2, 0.3], [2.6, 0.25], [3.6, 0.4], [4.6, 0.25], [DUR, 0.2]]; meta.activation.obliques_l = peak(1.6, 2.6); meta.activation.obliques_r = [[0, 0.2], [0.6, 0.25], [1.6, 0.4], [2.6, 0.25], [3.6, 0.75], [4.6, 0.3], [DUR, 0.2]]; }
B.actPhases(meta, { setup: 0.35, right: 1, back1: 0.6, left: 1, back2: 0.6, reset: 0.35 }, { keep: ['obliques_r', 'obliques_l'] });
meta.exercise.mistakes = [
  ['Bending the elbows to make it easier', 'Keep the arms long; the lever is the point.'],
  ['Swinging the bell with momentum', 'Rotate under control and stop the bell at the end of each arc.'],
  ['Arching or leaning back', 'Ribs down, glutes on, trunk tall.'],
  ['Knees caving as the hips turn', 'Keep the knees over the toes.'],
  ['Shrugging', 'Shoulders down, away from the ears.'],
].map(([mistake, fix], i) => ({ id: `m${i + 1}`, mistake, fix }));
meta.exercise.kinematics = [
  { measure: 'Trunk rotation', setup: '', peak: '', norm: 'About 45-70° each side, mostly thoracic (clinical opinion)', sources: [] },
  { measure: 'Arms', setup: '', peak: '', norm: 'Straight, at about chest height', sources: [] },
  { measure: 'Knee flexion', setup: '', peak: '', norm: 'Soft, about 10-20°', sources: [] },
  { measure: 'Tempo', setup: '', peak: '', norm: '', sources: [] },
];
meta.exercise.safety = Object.assign({}, meta.exercise.safety, { cautions: ['Keep the range pain-free for the low back; rotate from the upper back and hips.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], regressions: ['Lighter bell or a plate held close to the chest.', 'Smaller arcs.'], progressions: ['Heavier bell.', 'Slower arcs with a pause at each side.'] });
meta.checks = { stillJoints: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], plantedContacts: ['leg_r', 'leg_l'], floorTolerance: 0.5, measure: { name: 'shoulderLineIncl', min: 0, max: 999 } };

const F = makeFamily({ toe: 10, half: 22 });
const feet = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
const YAW = +(process.env.YAW ?? 18), ROT = +(process.env.ROT ?? 40), KN = 14, LEN = +(process.env.LEN ?? 55), DROP = +(process.env.DROP ?? 6);
const SPLIT = { spine_l5: 0.12, spine_t12: 0.44, spine_t6: 0.44 };
function body(f) { // f in [-1, 1]: turned left .. right
  const spec = F.rootY({ root: [0, 88, 0], pitch: -3, rot: { yaw: r1(-YAW * f), pitch: -3, roll: 0 }, spine: { l5: 0, t12: 0, t6: 0 }, feet }, KN);
  const p = F.pose(spec), th = ROT * f;
  for (const j of Object.keys(SPLIT)) p.ch[j] = Object.assign({}, p.ch[j], { rot: r1(th * SPLIT[j]) });
  p.ch.neck_c7 = Object.assign({}, p.ch.neck_c7, { rot: r1(-th * 0.1) }); p.ch.head_c1 = Object.assign({}, p.ch.head_c1, { rot: r1(-th * 0.1) });
  p.ch.sc_r = { protract: 10, elevate: 2 }; p.ch.sc_l = { protract: 10, elevate: 2 };
  return p;
}
const state = {}; let maxErr = 0;
function key(f) {
  const p = body(f), W = L.fk(p, F.contacts), Tq = W.spine_t6.q, mid = V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5);
  let fwd = Q.rot(Tq, [1, 0, 0]); fwd = V.norm([fwd[0], 0, fwd[2]]);
  const dir = V.norm(V.add(fwd, [0, -DROP / LEN, 0])), c = V.add(mid, V.scale(dir, LEN)), ax = V.norm(V.cross(fwd, [0, 1, 0]));
  const q = T.twoHandsAt(p, c, ax, { w: 12, fingers: dir, state });
  maxErr = Math.max(maxErr, state.err); return q;
}
const FS = [0, 0.33, 0.66, 1], poses = {};
poses.c = key(0); state.r = {}; state.l = {};
for (const f of FS.slice(1)) poses[`r${Math.round(f * 100)}`] = key(f);
state.r = {}; state.l = {};
for (const f of FS.slice(1)) poses[`l${Math.round(f * 100)}`] = key(-f);
for (const k of Object.keys(poses)) for (const s of ['r', 'l']) for (const [j, c2] of [['wrist', 'pron'], ['shoulder', 'axial'], ['shoulder', 'plane']]) { const v = poses[k].ch[`${j}_${s}`][c2], r0 = poses.c.ch[`${j}_${s}`][c2]; poses[k].ch[`${j}_${s}`][c2] = r1(v + 360 * Math.round((r0 - v) / 360)); }
const seg = (t0, t1, names) => names.map((n, i) => ({ t: +(t0 + ((t1 - t0) * (i + 1)) / names.length).toFixed(3), pose: n }));
const keyframes = [{ t: 0, pose: 'c' }, { t: 0.6, pose: 'c' }, ...seg(0.6, 1.6, ['r33', 'r66', 'r100']), ...seg(1.6, 2.6, ['r66', 'r33', 'c']), ...seg(2.6, 3.6, ['l33', 'l66', 'l100']), ...seg(3.6, 4.6, ['l66', 'l33', 'c']), { t: DUR, pose: 'c' }];
const ex = T.finishRef(T.modOf(meta, F.contacts, poses, keyframes, [D.kbFree('kb', { hold: 'pass', hang: true, band: 10 })]));
const W0 = L.fk(poses.c, F.contacts), Wr = L.fk(poses.r100, F.contacts);
const rot = (c) => c.spine_l5.rot + c.spine_t12.rot + c.spine_t6.rot;
const set = T.setKin(ex);
set('Trunk rotation', 'setup', 'Square to the front'); set('Trunk rotation', 'peak', `≈${Math.round(YAW + Math.abs(rot(poses.r100.ch)))}° each side (pelvis ${YAW}°, spine ${Math.round(Math.abs(rot(poses.r100.ch)))}°)`);
set('Arms', 'setup', `Straight (elbows ≈${Math.round(B.elbowFlex(W0, 'r'))}°), hands at ${Math.round(W0.wrist_r.p[1])} cm`); set('Arms', 'peak', 'Unchanged through the arc');
set('Knee flexion', 'setup', `≈${Math.round(B.H.kneeOf(W0, 'r'))}°`); set('Knee flexion', 'peak', `≈${Math.round(Math.max(B.H.kneeOf(Wr, 'r'), B.H.kneeOf(Wr, 'l')))}° at the side`);
set('Tempo', 'setup', 'Set 0.6 s'); set('Tempo', 'peak', '1 s to each side, 1 s back through the middle');
D.measureRange(ex, meta, { pad: 4 });
B.saveMeta(Object.assign(meta, { checks: clone(ex.checks) }));
console.log('hand err', maxErr);
const rep = D.check(ex, { planted: ['leg_r', 'leg_l'], kbs: [{ free: ex.props[0].params, skip: /^(hand|thumb|forearm)_/ }], extra: [maxErr > 1.5 && `hands off the handle ${maxErr}`] });
B.fixText(ex); B.fixMetaFile(ex);
D.finish(ex, rep, 'Kettlebell Pirate Ships');
