// Dumbbell Push-up Front Raise:
// high plank with each hand gripping a hex dumbbell resting on the floor under the shoulder (overhand grip, handles
// across), feet wider
// than the hips. One push-up (chest lowered to just above the handles), then the right dumbbell is lifted and raised
// straight forward to shoulder height (palm down) while the left hand presses down, lowered back, a second push-up, then the
// left arm. Each hand is planted while its dumbbell is on the floor. Alternating loop. Built from
// author-dumbbell-lateral-raise-plank.js (push family plank, b4-hinges alternate) with the raise arc in the sagittal plane.
const L = require('./lib');
const { V, r1, clone } = L;
const { makePush } = require('./families/push');
const B = require('./families/b3-back');
const HG = require('./families/b4-hinges');
const DBH = require('./families/dumbbell');
const H = require('./families/b7-15');
const ENV = {};

const m = H.meta({
  id: 'dumbbell-push-up-front-raise', name: 'Dumbbell Push-up Front Raise', url: '', // b7-15.meta reads the number from a videos/ URL; the real link (animated-gifs/) is put back below
  aliases: ['Push-up to front raise', 'Plank push-up with dumbbell front raise', 'Dumbbell push-up and reach'],
  bodyPart: 'Chest (pectorals)', secondary: ['Shoulders (front deltoid)', 'Upper arms (triceps)', 'Waist (core, anti-rotation)'], equipment: ['Dumbbell (two, hex)'], difficulty: 'Advanced',
  mechanics: 'Compound (push-up plus a plank front raise)', plane: 'Sagittal', laterality: 'Alternating', side: 'bilateral',
  muscles: { target: ['pec*', 'ant_deltoid*', 'core'], synergist: ['triceps*', 'serratus*', 'obliques*', 'lat_deltoid*'], stabilizer: ['upper_traps*', 'quads*', 'glute_max*', 'glute_med*', 'forearm_flexors*'] },
  notes: { pec: 'Main mover of the push-up (clinical opinion).', ant_deltoid: 'Helps the push-up and lifts the raising arm forward (clinical opinion).', core: 'Holds the plank and resists rotation while one arm is off the floor (clinical opinion; Schoenfeld 2014 on plank variations).',
    obliques: 'Anti-rotation work during the raise (clinical opinion).', serratus: 'Keeps the support shoulder blade on the ribs (clinical opinion).' },
  breathing: ['Breathe in as you lower, out as you push up; breathe out as you raise the arm.', 'About 1.2 s down, 1 s up, 1 s raise, 1 s lower'],
  rx: ['3', '5-8 each side', '1-0-1-0', '2 times a week', 'Light hex dumbbells; feet wider than the hips. Progress the reps before the load.'],
  phases: [['setup', 'Plank on the dumbbells', 0, 0.8, 'natural', 0.3, 'High plank, hands on hex dumbbell handles under the shoulders, feet wide, body in one line.'],
    ['down', 'Lower the push-up', 0.8, 2.0, 'inhale', 0.7, 'Lower the chest toward the handles, elbows about 45 degrees from the trunk.'],
    ['up', 'Push up', 2.0, 3.0, 'exhale', 0.9, 'Push back up to straight arms, body in one line.'],
    ['rowR', 'Raise right forward', 3.0, 4.0, 'exhale', 0.85, 'Press the left hand down and raise the right dumbbell straight forward to shoulder height.'],
    ['topR', 'Hold', 4.0, 4.3, 'hold', 0.95, 'Arm level in front of the shoulder, hips square to the floor.'],
    ['lowerR', 'Lower right', 4.3, 5.3, 'inhale', 0.6, 'Lower and set the dumbbell down under the shoulder.'],
    ['down2', 'Lower the push-up', 5.3, 6.5, 'inhale', 0.7, 'Second push-up: lower the chest.'],
    ['up2', 'Push up', 6.5, 7.5, 'exhale', 0.9, 'Push back up.'],
    ['rowL', 'Raise left forward', 7.5, 8.5, 'exhale', 0.85, 'Press the right hand down and raise the left dumbbell forward.'],
    ['topL', 'Hold', 8.5, 8.8, 'hold', 0.95, 'Arm level, hips square.'],
    ['lowerL', 'Lower left', 8.8, 9.8, 'inhale', 0.6, 'Lower and set the dumbbell down.'],
    ['reset', 'Reset', 9.8, 10.4, 'natural', 0.3, 'Plank, re-brace.']],
  mistakes: [['Hips rotating toward the raising arm', 'Widen the feet, squeeze the glutes and keep both hips level.'], ['Hips sagging in the push-up', 'Keep shoulders, hips and ankles in one line.'],
    ['Raising above shoulder height', 'Stop with the arm level with the shoulder.'], ['Rushing the raise straight after the push-up', 'Re-brace at the top before lifting a hand.']],
  kin: [['Body line', 'Shoulders, hips and ankles in one line (common coaching)', []], ['Push-up depth', 'Chest to just above the handles, elbows about 45 degrees (clinical opinion)', []],
    ['Shoulder flexion (raising arm)', 'To about shoulder height in front (clinical opinion)', []], ['Tempo', 'Controlled, about 1 s each way (clinical opinion)', []]],
  sources: ['schoenfeld2014'],
  safety: { cautions: ['Use hex dumbbells that cannot roll; wrist or shoulder pain: skip.'], regressions: ['Push-up on the dumbbells without the raise.', 'Plank front raise from the knees.'], progressions: ['Narrower foot stance.', 'Two push-ups per raise.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 40, pitch: 22, label: '3/4' }, side: { yaw: 0, pitch: 10, label: 'Side' } },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 3.0, to: 4.0, label: 'Straight forward' }],
  planted: ['leg_r', 'leg_l', 'hold_r', 'hold_l'], still: ['ankle_r', 'ankle_l'], measure: 'trunkFlexion',
});
{ const j = JSON.stringify(m).split('').join(''); Object.assign(m, JSON.parse(j)); }

const DIAM = +(ENV.DIAM ?? 20),   // hex head across (cm)
      SIZE = [30, DIAM, DIAM], DSZ = { length: SIZE[0], diameter: SIZE[1] };
const HANDLE_Y = DIAM / 2;                             // handle centre with the dumbbell resting on the floor
// The rig hand shape is an open hand (fingertips 18 cm from the wrist): roll the hand 25 deg about the handle (wrist in
// extension, knuckles toward the floor) so the straight fingers stay above the floor beside the handle.
const ROLL = +(process.env.ROLL ?? 25) * L.R.DEG;
const YAW = +(process.env.YAW ?? -15) * L.R.DEG;   // handles angled in the floor plane (biases the wrist deviation range through the push-up)
const thumb = [Math.sin(YAW), 0, -Math.cos(YAW)], palm = V.norm(V.add(V.scale([-Math.cos(YAW), 0, -Math.sin(YAW)], Math.sin(ROLL)), [0, -Math.cos(ROLL), 0]));   // right hand: pronated (palm down, handle across), thumb toward the midline
const WOFF = V.sub(B.wristFromHandle([0, HANDLE_Y, 0], palm, thumb), [0, 0, 0]);   // wrist relative to the handle centre
const HZ = +(process.env.HZ ?? 22);                    // handle centre out from the midline
const P = makePush({ handY: r1(WOFF[1] - 2.6), handZ: r1(HZ + WOFF[2]), ankleZ: +(ENV.AZ ?? 19), flarePole: [-1, 0.2, 0.5] });
// plank with straight arms, shoulders over the hands (hand x iterated until the shoulders sit above the wrists)
let handX = r1(L.fk(P.base).wrist_r.p[0]), plank;
for (let i = 0; i < 6; i++) { plank = P.key(handX, { armD: L.reach(6), u: 0 }).pose; const e = L.fk(plank, P.contacts).shoulder_r.p[0] - handX - +(ENV.SHX ?? 2); if (Math.abs(e) < 0.2) break; handX = r1(handX + e); }
const legs = P.contacts.filter((c) => c.id.startsWith('leg_'));
const qR = HG.handQ(palm, thumb);
const holds = ['r', 'l'].map((s) => Object.assign(L.handContact(s), { id: `hold_${s}`, label: `${s === 'r' ? 'Right' : 'Left'} hand on its dumbbell`, pole: [-1, 0.2, s === 'r' ? 0.5 : -0.5], handRot: HG.qArr(s === 'r' ? qR : HG.mirrorQ(qR)) }));
const contacts = legs.concat(holds);
let base = clone(plank);
base.ik = { leg_r: plank.ik.leg_r, leg_l: plank.ik.leg_l, hold_r: { target: plank.ik.arm_r.target, weight: 1 }, hold_l: { target: plank.ik.arm_l.target, weight: 1 } };
base = HG.fitArm(base, 'r', contacts, 'hold_r'); const fitR = base.__fit; base = HG.fitArm(base, 'l', contacts, 'hold_l'); delete base.__fit;
// raise: from the floor hold, the wrist swings forward on an arc in the sagittal plane (shoulder-centred) to shoulder height
const W0b = L.fk(base, contacts), Sb = W0b.shoulder_r.p, wb = W0b.wrist_r.p;
const A0 = Math.atan2(wb[0] - Sb[0], Sb[1] - wb[1]) / L.R.DEG, LEN0 = V.len(V.sub(wb, Sb)), LEN1 = L.reach(12), ZOFF = wb[2] - Sb[2];
let gr = H.guessOf(base), armErr = 0;
const ez = (f) => f * f * (3 - 2 * f);
const row = (f) => {
  const u = ez(f), a = (A0 + (84 - A0) * u) * L.R.DEG, len = LEN0 + (LEN1 - LEN0) * Math.min(1, f / 0.3);
  const p = clone(base); p.ch.sc_r = { protract: r1(6 + 2 * u), elevate: r1(4 * u) };
  const S = L.fk(p, contacts).shoulder_r.p, lift = 9 * Math.min(1, f / 0.3) * (1 - u);
  const wrist = V.add(S, [Math.sin(a) * len, -Math.cos(a) * len + lift, ZOFF * (1 - u) + 3 * u]);
  const k = Math.min(1, f / 0.45), pm = V.norm(V.add(V.scale(palm, 1 - k), V.scale([-Math.cos(a), -Math.sin(a), 0], k)));
  const q = H.armTo(p, { wrist, palm: pm, thumb: V.norm(V.add(V.scale(thumb, 1 - k), V.scale([0, 0, -1], k))) }, gr);
  armErr = Math.max(armErr, q.__err.wrist); gr = H.guessOf(q);
  return B.wrapPose(q);
};
const FS = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.88, 1], N = FS.length - 1;
const poses = HG.alternate(base, contacts, row, FS);
// push-up keys: the push family key at the same hand x, converted to dumbbell holds
const toHolds = (q0) => { let q = clone(q0); q.ik = { leg_r: q0.ik.leg_r, leg_l: q0.ik.leg_l, hold_r: { target: q0.ik.arm_r.target, weight: 1 }, hold_l: { target: q0.ik.arm_l.target, weight: 1 } };
  q = HG.fitArm(q, 'r', contacts, 'hold_r'); q = HG.fitArm(q, 'l', contacts, 'hold_l'); delete q.__fit; return B.wrapPose(q); };
const cTop = P.chestMinY(L.fk(plank, P.contacts)), CBOT = +(ENV.CBOT ?? 24), PU = [0.25, 0.5, 0.75, 1];
PU.forEach((u, i) => { poses[`P${i + 1}`] = toHolds(P.key(handX, { chestY: cTop + (CBOT - cTop) * ez(u), u }).pose); });
const T = HG.phaseT(m), D = m.timeline.duration;
const pushK = (a, b, c) => { const ks = []; PU.forEach((u, i) => ks.push({ t: +(a + (b - a) * u).toFixed(3), pose: `P${i + 1}` })); [3, 2, 1].forEach((i, j) => ks.push({ t: +(b + (c - b) * (j + 1) / 4).toFixed(3), pose: `P${i}` })); ks.push({ t: c, pose: 'R0' }); return ks; };
const keyframes = [{ t: 0, pose: 'R0' }, { t: T.setup[1], pose: 'R0' }, ...pushK(T.down[0], T.down[1], T.up[1]),
  ...HG.easedKeys('R', FS, T.rowR[0], T.rowR[1]), { t: T.topR[1], pose: `R${N}` }, ...HG.easedKeys('R', FS, T.lowerR[0], T.lowerR[1], true),
  ...pushK(T.down2[0], T.down2[1], T.up2[1]).map((k) => (k.pose === 'R0' ? { t: k.t, pose: 'L0' } : k)),
  ...HG.easedKeys('L', FS, T.rowL[0], T.rowL[1]), { t: T.topL[1], pose: `L${N}` }, ...HG.easedKeys('L', FS, T.lowerL[0], T.lowerL[1], true), { t: D, pose: 'R0' }];
const seen = new Set(); for (let i = keyframes.length - 1; i >= 0; i--) { const t = keyframes[i].t; if (seen.has(t)) keyframes.splice(i, 1); else seen.add(t); } keyframes.sort((x, y) => x.t - y.t);
const props = [B.heldProp('r', 'handle', SIZE), B.heldProp('l', 'handle', SIZE)];
const ex = HG.makeEx(m, { poses, keyframes, props, contacts });
const held = ['r', 'l'].map((side) => ({ side, grip: 'handle', size: DSZ }));
const rep = B.sweep(ex, { held, fixed: ['ankle_r', 'ankle_l'] });
const W0 = L.fk(poses.R0, contacts), W1 = L.fk(poses[`R${N}`], contacts), Wp = L.fk(poses.P4, contacts), st = P.stats(plank);
const line = r1(180 - V.angle(V.sub(W0.neck_c7.p, W0.pelvis.p), V.sub(W0.ankle_l.p, W0.pelvis.p)));
const abd = (W) => Math.round(V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), [0, -1, 0]));
const flex = (W) => Math.round(V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), [0, -1, 0]));
H.kin(ex, {
  'Body line': [`Trunk ${r1(st.bodyAng)}° above the floor, ${line}° off a straight shoulder-hip-ankle line`, 'Held through the push-ups and raises'],
  'Push-up depth': [`Chest ${r1(cTop)} cm above the floor at the top`, `${r1(P.chestMinY(Wp))} cm at the bottom (handles ${HANDLE_Y} cm up), elbows ≈${Math.round(180 - V.angle(V.sub(Wp.shoulder_r.p, Wp.elbow_r.p), V.sub(Wp.wrist_r.p, Wp.elbow_r.p)))}° flexed`],
  'Shoulder flexion': [`Arm ≈${flex(W0)}° from vertical, dumbbell on the floor`, `≈${flex(W1)}° from vertical at the top (arm forward, level with the shoulder)`],
  Tempo: ['Plank 0.8 s', 'Push-up 1.2 s down, 1 s up; raise 1 s up, 0.3 s hold, 1 s down per side'],
});
const ex2 = H.assemble(m, { contacts, poses, keyframes, props });
ex2.exercise = ex.exercise;
H.finish(ex2, m, { pad: 3, extra: Object.assign(rep, { armErr: r1(armErr), A0: r1(A0) }), fails: rep.dbFloor < -0.5 || rep.dbBody < -0.5 || armErr > 1.5 || rep.slide > 0.05 ? ['dumbbell clearance or arm solve'] : [] });
