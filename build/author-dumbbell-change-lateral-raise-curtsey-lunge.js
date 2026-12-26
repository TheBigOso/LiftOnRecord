// Dumbbell Change Lateral Raise Curtsey Lunge: stand tall with a light
// dumbbell in each hand at the sides. Step the right foot back and across behind the left (curtsy lunge) and raise both
// dumbbells out to the sides to shoulder height as you lower; lower the dumbbells as you drive up and step back in; then
// the same with the left foot stepping back ("change" = alternate legs). Bilateral loop (right then left).
// Curtsy lunge from author-dumbbell-curtsy-lunge.js (lunge family); the left half is the mirror of the right half
// (b4-squats2 mirrorPose); lateral raise arms solved with the b7-15 armTo.
const L = require('./lib');
const { V, r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const B = require('./families/b3-legs');
const K = require('./families/b4-squats2');
const H = require('./families/b7-15');

const m = H.meta({
  id: 'dumbbell-change-lateral-raise-curtsey-lunge', name: 'Dumbbell Change Lateral Raise Curtsey Lunge', url: '',
  aliases: ['Alternating curtsy lunge with lateral raise', 'Curtsy lunge lateral raise', 'Dumbbell curtsy lunge to lateral raise'],
  bodyPart: 'Thighs (quadriceps, glutes)', secondary: ['Hips (glute medius)', 'Shoulders (side deltoid)', 'Core'], equipment: ['Dumbbell (two)'], difficulty: 'Intermediate',
  mechanics: 'Compound (curtsy lunge plus lateral raise)', plane: 'Multiplanar', laterality: 'Alternating', side: 'bilateral',
  muscles: { target: ['quads*', 'glute_max*', 'glute_med*', 'lat_deltoid*'], synergist: ['adductors*', 'hamstrings*', 'calves*', 'ant_deltoid*', 'upper_traps*'], stabilizer: ['core', 'obliques*', 'spinal_extensors*', 'forearm_flexors*', 'serratus*'] },
  notes: { quads: 'Front-leg knee extensor in each lunge (clinical opinion).', glute_med: 'The crossed-back step loads the front-leg glute medius to hold the pelvis level (clinical opinion; Boren 2011 for gluteal exercise EMG).',
    glute_max: 'Front-leg hip extensor (clinical opinion).', lat_deltoid: 'The lateral raise is mainly lateral deltoid work (Coratella 2020).' },
  breathing: ['Breathe in as you step back and raise, breathe out as you drive up and lower the dumbbells.', 'About 2 s down, 1.5 s up and back in per side'],
  rx: ['3', '8-10 each side (alternating)', '2-0-1-0', '2 times a week', 'Light dumbbells (the raise limits the load); progress reps, then load.'],
  phases: [['setup', 'Stand tall, dumbbells at the sides', 0, 0.4, 'natural', 0.15, 'Feet hip width, a light dumbbell in each hand at the sides.'],
    ['downR', 'Right foot back across, raise', 0.4, 2.2, 'inhale', 0.7, 'Step the right foot back behind the left, lower and raise the dumbbells out to shoulder height.'],
    ['upR', 'Drive up, lower the dumbbells', 2.2, 4.0, 'exhale', 0.6, 'Drive through the left heel, lower the dumbbells and step back in.'],
    ['downL', 'Left foot back across, raise', 4.0, 5.8, 'inhale', 0.7, 'Now the left foot steps back behind the right; raise as you lower.'],
    ['upL', 'Drive up, lower the dumbbells', 5.8, 7.6, 'exhale', 0.6, 'Drive through the right heel, lower the dumbbells, step in.'],
    ['reset', 'Reset', 7.6, 8.0, 'natural', 0.15, 'Stand tall and reset.']],
  mistakes: [['Hips twisting open', 'Keep the hips square to the front as the foot crosses behind.'], ['Front knee caving in', 'Push the front knee out over the toes.'],
    ['Swinging the dumbbells up', 'Use light dumbbells and raise with control to shoulder height.'], ['Shrugging during the raise', 'Keep the shoulders down.']],
  kin: [['Step', 'Back and across behind the front heel (common coaching)', []], ['Front knee', 'About 90 degrees at the bottom (clinical opinion)', []], ['Shoulder abduction', 'To about shoulder height, about 80-90 degrees (Coratella 2020 lateral raise)', ['coratella2020']],
    ['Trunk inclination', 'Upright with a slight forward lean (clinical opinion)', []], ['Tempo', 'Controlled, about 2 s down and 1.5 s up per side (clinical opinion)', []]],
  sources: ['coratella2020', 'boren2011'],
  safety: { modify: ['Knee or hip discomfort: shorten the crossing step.', 'Shoulder pain: skip the raise.'], regressions: ['Alternating curtsy lunge with hands on the hips.'], progressions: ['Heavier dumbbells for the lunge (dumbbells at the sides, no raise).'] },
  camera: 'front', cameraOver: { front: { yaw: 70, pitch: 10, label: 'Front' }, threeQuarter: { yaw: 40, pitch: 14, label: '3/4' } },
  guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_l', normBand: [85, 100], label: 'Front knee about 90' }],
  planted: ['leg_l', 'ball_r', 'leg_r', 'ball_l'], still: [], measure: 'kneeFlexion',
});

const F = makeFamily({ toe: 6, half: 9 });
const BX = -60, BZ = -27;
const HANG = { out: 9 };
let g = null, armErr = 0;
// arms: e = 0 hanging at the sides (b3-legs armsHang), e > 0 raised out to the side to e degrees, palms down, elbows soft
const armsFor = (e) => (p) => {
  if (e <= 0) { const q = B.armsHang(p, HANG); delete q.__armCost; return q; }
  const q0 = clone(p); q0.ch.sc_r = q0.ch.sc_l = { protract: 0, elevate: r1(4 * (e / 80) ** 2) };
  const W = L.fk(q0), S = W.shoulder_r.p, a = e * Math.PI / 180, fw = Math.sin(15 * Math.PI / 180), len = L.reach(12);
  const d = V.norm([fw * Math.sin(a), -Math.cos(a), Math.sin(a)]);
  const q = H.armTo(q0, { wrist: V.add(S, V.scale(d, len)), palm: V.norm([0, -Math.sin(a), -Math.cos(a)]), thumb: [1, 0, 0] }, g || { plane: 20, elev: e, axial: 0, flex: 12, pron: 90 });
  armErr = Math.max(armErr, q.__err.wrist); g = H.guessOf(q);
  return H.mirrorRL(q);
};
const P = (s, e = 0) => F.pose(Object.assign(clone(s), { arms: armsFor(e) }));
const flat = (x, z, o = {}) => Object.assign({ c: 'flat', x, z }, o);
const LEFT = flat(0, -9);
const stand = F.stand({ r: flat(0, 9), l: LEFT }, { knee: 4 });
const onLeft = (rf, x, z, knee, pitch = -4) => F.rootY({ root: [x, 85, z], pitch, spine: { l5: -1, t12: 0, t6: 0 }, feet: { l: LEFT, r: rf } }, knee, 'l');
const split = (x, z, knee, pitch) => F.rootY({ root: [x, 80, z], pitch, spine: { l5: -2, t12: 0, t6: 0 }, feet: { l: LEFT, r: { c: 'ball', x: BX, z: BZ } } }, knee, 'l');
const base = (x, z, pitch) => ({ root: [x, 80, z], pitch, spine: { l5: -2, t12: 0, t6: 0 }, feet: { l: LEFT, r: { c: 'ball', x: BX, z: BZ } } });
const S = { top: F.solveRoot(base(-20, -10, -6), { knee: 30, side: 'l', paths: ['root.0', 'root.1'], extra: [(W) => [(F.kneeOf(W, 'r') - 38) * 0.5]] }), bottom: split(-25, -12, 92, -10) };
const at = (f) => { const s = clone(S.top); s.root = S.top.root.map((v, i) => r1(v + (S.bottom.root[i] - v) * f)); s.pitch = r1(S.top.pitch + (S.bottom.pitch - S.top.pitch) * f); return s; };
const R = {
  stand: P(stand),
  lift: P(onLeft(flat(-6, 5, { lift: 5, w: 0 }), 0, -1.5, 8)),
  reach: P(onLeft({ c: 'ball', x: -40, z: -14, lift: 7, w: 0 }, -9, -5, 14, -6), 12),
  touch: P(Object.assign(clone(S.top), { feet: { l: LEFT, r: { c: 'ball', x: BX, z: BZ, w: 0 } } }), 22),
  topDown: P(S.top, 30), d33: P(at(0.33), 50), d66: P(at(0.66), 68), bottom: P(S.bottom, 80), settle: P(at(0.985), 80), r50: P(at(0.5), 45),
  topUp: P(S.top, 14),
  unload: P(Object.assign(clone(S.top), { root: [r1(S.top.root[0] + 4), S.top.root[1], S.top.root[2]], feet: { l: LEFT, r: { c: 'ball', x: BX + 3, z: BZ + 1, lift: 2, w: 0 } } })),
  swingIn: P(onLeft(flat(-32, -6, { lift: 8, w: 0 }), -5, -3, 12, -7)),
  preLand: P(onLeft(flat(0, 9, { lift: 0.8, w: 0 }), 0, -1, 6)),
};
const poses = { stand: R.stand };
for (const [k, p] of Object.entries(R)) { if (k === 'stand') continue; poses[`${k}R`] = p; poses[`${k}L`] = K.mirrorPose(p); }
const half = [['lift', 0.2], ['reach', 0.45], ['touch', 0.65], ['topDown', 0.8], ['d33', 1.15], ['d66', 1.5], ['bottom', 1.8], ['settle', 1.95], ['bottom', 2.1], ['r50', 2.5], ['topUp', 2.85],
  ['unload', 3.05], ['swingIn', 3.3], ['preLand', 3.5]];
const keyframes = [{ t: 0, pose: 'stand' }, { t: 0.4, pose: 'stand' }];
for (const [k, t] of half) keyframes.push({ t: r1(0.4 + t), pose: `${k}R` });
keyframes.push({ t: 4.0, pose: 'stand' });
for (const [k, t] of half) keyframes.push({ t: r1(4.0 + t), pose: `${k}L` });
keyframes.push({ t: 7.6, pose: 'stand' }, { t: 8.0, pose: 'stand' });
// keyframe times must stay distinct: nudge the repeated bottom
keyframes.forEach((k, i) => { if (i && k.t <= keyframes[i - 1].t) k.t = +(keyframes[i - 1].t + 0.05).toFixed(2); });
const ex = H.assemble(m, { contacts: F.contacts, poses, keyframes, props: [B.heldProp('r'), B.heldProp('l')] });
const rep = K.scan(ex, { holds: [{ side: 'r' }, { side: 'l' }], planted: ['leg_l', 'ball_r', 'leg_r', 'ball_l'] });
const Wb = F.fk(poses.bottomR), Ws = F.fk(poses.stand);
const abd = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
H.kin(ex, {
  Step: ['Feet hip width (18 cm)', `Ball of the stepping foot ${-BX} cm behind and ${-BZ - 9} cm past the front ankle (crossing the midline)`],
  'Front knee': [`≈${Math.round(F.kneeOf(Ws, 'l'))}° standing`, `≈${Math.round(F.kneeOf(Wb, 'l'))}°`],
  'Shoulder abduction': [`≈${Math.round(abd(Ws))}° (dumbbells at the sides)`, `≈${Math.round(abd(Wb))}° at the bottom of the lunge`],
  'Trunk inclination': [`≈${Math.round(F.trunkLean(Ws))}°`, `≈${Math.round(F.trunkLean(Wb))}°`],
  Tempo: ['Stand 0.4 s', 'Per side: step back 0.65 s, 1.15 s down with the raise, 0.3 s pause, 0.75 s up, step in 0.65 s'],
});
H.finish(ex, m, { pad: 6, extra: { clear: rep.clear, dbFloor: rep.dbFloor, jump: rep.jump, armErr: r1(armErr) }, fails: rep.clear.d < -0.5 || armErr > 2 ? ['dumbbell clearance or arm solve'] : [] });
