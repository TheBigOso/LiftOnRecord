// Dumbbell Lateral Raise Plank: high plank with each hand gripping a hex
// dumbbell resting on the floor under the shoulder, feet wider than the hips. Lift the right dumbbell and raise it straight
// out to the side to shoulder height (arm long, palm turning down) while the left hand presses its dumbbell into the floor,
// lower it back down, re-brace, then the left. The plank is held still; each hand is planted while its dumbbell is on the
// floor. Alternating (bilateral loop). Plank, contacts and alternation from author-dumbbell-renegade-row.js; the raise arm is
// solved with the b7-15 armTo.
const L = require('./lib');
const { V, r1, clone } = L;
const { makePush } = require('./families/push');
const B = require('./families/b3-back');
const HG = require('./families/b4-hinges');
const DBH = require('./families/dumbbell');
const H = require('./families/b7-15');
const ENV = {};

const m = H.meta({
  id: 'dumbbell-lateral-raise-plank', name: 'Dumbbell Lateral Raise Plank', url: '',
  aliases: ['Plank lateral raise', 'Plank dumbbell T-raise', 'High plank with lateral raise'],
  bodyPart: 'Waist (core, anti-rotation)', secondary: ['Shoulders (side and rear deltoid)', 'Chest and triceps (support arm)'], equipment: ['Dumbbell (two, hex)'], difficulty: 'Advanced',
  mechanics: 'Compound (isometric plank with a lateral raise)', plane: 'Frontal', laterality: 'Alternating', side: 'bilateral',
  muscles: { target: ['core', 'obliques*', 'lat_deltoid*'], synergist: ['post_deltoid*', 'upper_traps*', 'rhomboids_midtrap*', 'infraspinatus*'], stabilizer: ['pec*', 'ant_deltoid*', 'triceps*', 'serratus*', 'quads*', 'glute_max*', 'glute_med*'] },
  notes: { core: 'Resists the trunk rotating and the hips dropping while one arm is off the floor (clinical opinion; Schoenfeld 2014 on plank variations).', obliques: 'Anti-rotation work (clinical opinion).',
    lat_deltoid: 'Abducts the raising arm (Coratella 2020 on lateral raises).', post_deltoid: 'Helps raise the arm out to the side from the plank (clinical opinion).', serratus: 'Keeps the support shoulder blade on the ribs (clinical opinion).' },
  breathing: ['Breathe out as you raise, in as you lower; keep the brace.', 'About 1 s up, 1 s down per side'],
  rx: ['3', '6-10 each side', '1-1-1-0', '2 times a week', 'Light dumbbell for the raise; progress the hold time and a narrower stance first. Hex dumbbells only.'],
  phases: [['setup', 'Plank on the dumbbells', 0, 0.8, 'natural', 0.3, 'High plank, hands on the dumbbell handles under the shoulders, feet wide, body in one line.'],
    ['rowR', 'Raise right out to the side', 0.8, 1.8, 'exhale', 0.85, 'Press the left hand down and raise the right dumbbell out to the side to shoulder height.'],
    ['topR', 'Hold', 1.8, 2.1, 'hold', 0.95, 'Arm out level with the shoulder, hips square to the floor.'],
    ['lowerR', 'Lower right', 2.1, 3.1, 'inhale', 0.6, 'Lower and set the dumbbell down under the shoulder.'],
    ['switch', 'Re-brace', 3.1, 3.6, 'natural', 0.35, 'Both hands down, re-brace.'],
    ['rowL', 'Raise left out to the side', 3.6, 4.6, 'exhale', 0.85, 'Press the right hand down and raise the left dumbbell out to the side.'],
    ['topL', 'Hold', 4.6, 4.9, 'hold', 0.95, 'Arm level, hips square.'],
    ['lowerL', 'Lower left', 4.9, 5.9, 'inhale', 0.6, 'Lower and set the dumbbell down.'],
    ['reset', 'Reset', 5.9, 7.0, 'natural', 0.3, 'Plank, re-brace.']],
  mistakes: [['Hips rotating open toward the raising arm', 'Widen the feet, squeeze the glutes and keep both hips level.'], ['Hips sagging or piking', 'Keep shoulders, hips and ankles in one line.'],
    ['Raising above shoulder height', 'Stop with the arm level with the shoulder.'], ['Support shoulder collapsing', 'Push the floor away with the support hand.']],
  kin: [['Body line', 'Shoulders, hips and ankles in one line (common coaching)', []], ['Shoulder abduction (raising arm)', 'To about shoulder height (Coratella 2020 lateral raise)', ['coratella2020']],
    ['Foot width', 'Wider than the hips to resist rotation (common coaching)', []], ['Tempo', 'About 1 s up and 1 s down per side (clinical opinion)', []]],
  sources: ['coratella2020', 'schoenfeld2014'],
  safety: { cautions: ['Use hex dumbbells that cannot roll; wrist or shoulder pain: skip.'], regressions: ['Plank with alternating arm reach (no dumbbell).', 'Plank shoulder taps.'], progressions: ['Heavier dumbbell.', 'Narrower foot stance.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 40, pitch: 22, label: '3/4' }, front: { yaw: 90, pitch: 14, label: 'Front' } },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 1.8, label: 'Out to the side' }],
  planted: ['leg_r', 'leg_l', 'hold_r', 'hold_l'], still: ['ankle_r', 'ankle_l', 'pelvis'], measure: 'trunkFlexion',
});

const DIAM = +(ENV.DIAM ?? 20),   // hex head across (cm)
      SIZE = [30, DIAM, DIAM], DSZ = { length: SIZE[0], diameter: SIZE[1] };
const HANDLE_Y = DIAM / 2;                             // handle centre with the dumbbell resting on the floor
// The rig hand shape is an open hand (fingertips 18 cm from the wrist): roll the hand 25 deg about the handle (wrist in
// extension, knuckles toward the floor) so the straight fingers stay above the floor beside the handle.
const ROLL = +(ENV.ROLL ?? -25) * L.R.DEG;
const palm = [0, Math.sin(ROLL), -Math.cos(ROLL)], thumb = [1, 0, 0];   // right hand: palm toward the midline, thumb toward the head
const WOFF = V.sub(B.wristFromHandle([0, HANDLE_Y, 0], palm, thumb), [0, 0, 0]);   // wrist relative to the handle centre
const HZ = +(ENV.HZ ?? 17);                    // handle centre out from the midline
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
// raise: from the floor hold, the wrist swings out on an arc in the frontal plane (shoulder-centred) to shoulder height
const W0b = L.fk(base, contacts), Sb = W0b.shoulder_r.p, wb = W0b.wrist_r.p;
const A0 = Math.atan2(wb[2] - Sb[2], Sb[1] - wb[1]) / L.R.DEG, LEN0 = V.len(V.sub(wb, Sb)), LEN1 = L.reach(14);
let gr = H.guessOf(base), armErr = 0;
const ez = (f) => f * f * (3 - 2 * f);
const row = (f) => {
  const u = ez(f), a = (A0 + (86 - A0) * u) * L.R.DEG, len = LEN0 + (LEN1 - LEN0) * Math.min(1, f / 0.3);
  const p = clone(base); p.ch.sc_r = { protract: r1(6 - 10 * u), elevate: r1(2 * u) };
  const S = L.fk(p, contacts).shoulder_r.p, lift = 9 * Math.min(1, f / 0.3) * (1 - u);
  const wrist = V.add(S, [0, -Math.cos(a) * len + lift, Math.sin(a) * len]);
  const pr = V.norm([0, -Math.sin(a), -Math.cos(a)]), k = Math.min(1, f / 0.45), pm = V.norm(V.add(V.scale(palm, 1 - k), V.scale(pr, k)));
  const q = H.armTo(p, { wrist, palm: pm, thumb: [1, 0, 0] }, gr);
  armErr = Math.max(armErr, q.__err.wrist); gr = H.guessOf(q);
  return B.wrapPose(q);
};
const FS = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.88, 1], N = FS.length - 1;
const poses = HG.alternate(base, contacts, row, FS);
const T = HG.phaseT(m), D = m.timeline.duration;
const keyframes = [{ t: 0, pose: 'R0' }, { t: T.setup[1], pose: 'R0' },
  ...HG.easedKeys('R', FS, T.rowR[0], T.rowR[1]), { t: T.topR[1], pose: `R${N}` }, ...HG.easedKeys('R', FS, T.lowerR[0], T.lowerR[1], true),
  { t: T.switch[1], pose: 'L0' }, ...HG.easedKeys('L', FS, T.rowL[0], T.rowL[1]), { t: T.topL[1], pose: `L${N}` }, ...HG.easedKeys('L', FS, T.lowerL[0], T.lowerL[1], true), { t: D, pose: 'R0' }];
const props = [B.heldProp('r', 'handle', SIZE), B.heldProp('l', 'handle', SIZE)];
const ex = HG.makeEx(m, { poses, keyframes, props, contacts });
const held = ['r', 'l'].map((side) => ({ side, grip: 'handle', size: DSZ }));
const rep = B.sweep(ex, { held, fixed: ['ankle_r', 'ankle_l', 'pelvis'] });
const W0 = L.fk(poses.R0, contacts), W1 = L.fk(poses[`R${N}`], contacts), st = P.stats(plank);
const line = r1(180 - V.angle(V.sub(W0.neck_c7.p, W0.pelvis.p), V.sub(W0.ankle_l.p, W0.pelvis.p)));
const abd = (W) => Math.round(V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), [0, -1, 0]));
H.kin(ex, {
  'Body line': [`Trunk ${r1(st.bodyAng)}° above the floor, ${line}° off a straight shoulder-hip-ankle line`, 'Unchanged (plank held still)'],
  'Shoulder abduction': [`Arm ≈${abd(W0)}° from vertical, dumbbell on the floor`, `≈${abd(W1)}° from vertical at the top (arm out level with the shoulder)`],
  'Foot width': [`Ankles ${2 * P.AR[2]} cm apart; dumbbell handles ${2 * HZ} cm apart`, 'Unchanged'],
  Tempo: ['Plank 0.8 s', 'Per side 1 s up, 0.3 s hold, 1 s down, 0.5 s re-brace'],
});
const ex2 = H.assemble(m, { contacts, poses, keyframes, props });
ex2.exercise = ex.exercise;
H.finish(ex2, m, { pad: 3, extra: Object.assign(rep, { armErr: r1(armErr), A0: r1(A0) }), fails: rep.dbFloor < -0.5 || rep.dbBody < -0.5 || armErr > 1.5 ? ['dumbbell clearance or arm solve'] : [] });
