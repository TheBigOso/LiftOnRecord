// One Arm Front Plank:
// a high plank held on one hand. From a high plank on the hands (arms straight, hands under the shoulders) the
// right hand comes off the floor and the arm is laid along the side of the body, hand beside the hip, and the plank is held
// on the left hand and both feet for about 4.5 s, then the hand is planted again. Pelvis and trunk stay still and square
// (root fixed). High-plank frame from author-plank-arm-lifts.js; the free arm keyed along a path to the side of the hip with
// lib armToTarget. Authored with the right hand free; the player mirrors.
const L = require('./lib');
const { V, Q, clone } = L;
const P = require('./families/prone');
const H = require('./families/hips');
const S = require('./families/b6-18');
const B = require('./families/b7-30');
const M = require('./families/b8-54');
const ID = 'one-arm-front-plank';

const meta = M.meta({
  id: ID, name: 'One Arm Front Plank', url: '',
  aliases: ['One-arm plank', 'Single-arm high plank hold', 'Three-point plank, arm by the side'], bodyPart: 'Waist', secondary: ['Shoulders', 'Back'], side: 'right',
  difficulty: 'Advanced', mechanics: 'Isometric trunk (anti-extension, anti-rotation, anti-lateral flexion)', plane: 'Multiplanar', laterality: 'Unilateral (one supporting arm; switch sides)',
  muscles: { target: ['core', 'obliques*'], synergist: ['serratus_l', 'triceps_l', 'ant_deltoid_l', 'spinal_extensors*'], stabilizer: ['glute_max*', 'glute_med*', 'quads*', 'pec_l', 'lats_l', 'lat_deltoid_l', 'rhomboids_midtrap_r'] },
  notes: { core: 'Resists sagging and twisting with only three points of support (Ekstrom 2007 for plank variations).', obliques: 'Resist the trunk rotating toward the free side (clinical opinion).', serratus_l: 'Holds the supporting shoulder blade on the ribs.', triceps_l: 'Keeps the supporting arm straight.', ant_deltoid_l: 'Holds the supporting shoulder over the hand.', glute_med: 'Keeps the pelvis level.', rhomboids_midtrap_r: 'Holds the free arm back along the side.' },
  breathing: ['Breathe steadily and shallowly through the hold; do not hold the breath.', 'About 0.5 s to place the hand, a 4.5 s hold, 0.5 s back'],
  rx: ['2-3', '3-5 holds per side', '10-20 s per hold', '2-3 times a week', 'Longer holds, then feet closer together'],
  phases: [
    ['setup', 'High plank', 0, 1.0, 'natural', 0.5, 'High plank: hands under the shoulders, arms straight, feet wider than the hips, body in one line.'],
    ['free', 'Arm to the side', 1.0, 2.5, 'exhale', 0.9, 'Shift a touch onto the left hand and bring the right arm back along the side of the body, hand beside the hip.'],
    ['hold', 'One-arm hold', 2.5, 7.0, 'natural', 1, 'Hold the plank on one hand: hips level and square, push the floor away, breathe.'],
    ['return', 'Hand back down', 7.0, 8.5, 'inhale', 0.7, 'Bring the right hand back under the shoulder and plant it.'],
    ['reset', 'Plank', 8.5, 9.5, 'natural', 0.5, 'Two-hand plank; switch sides next set.'],
  ],
  mistakes: [['Hips rotating toward the free side', 'Widen the feet and squeeze the glutes; keep both hip bones facing the floor.'], ['Hips piking up', 'Keep one line from the head to the heels.'], ['Supporting shoulder sinking', 'Push the floor away with the supporting hand.'], ['Holding the breath', 'Breathe in short, steady breaths.']],
  kin: [['Free arm', 'Arm along the side of the body, hand beside the hip (clinical opinion)', []], ['Body line', 'Held straight on three support points (clinical opinion)', []], ['Pelvis', 'Level and square; plank variations load the abdominals and obliques (Ekstrom 2007)', ['ekstrom2007']], ['Tempo', 'Holds of 10-20 s (clinical opinion)', []]],
  sources: ['ekstrom2007'],
  safety: { cautions: ['Wrist pain: make a fist or use a push-up handle.', 'Shoulder pain on the supporting side: stop and regress.'], modify: ['Feet wider for more balance.'], regressions: ['High plank arm lifts.', 'Plain high plank.'], progressions: ['Feet closer together.', 'Longer holds.'] },
  cameraOver: { threeQuarter: { yaw: 50, pitch: 22, label: '3/4' } }, planted: ['leg_r', 'leg_l'], still: ['pelvis'],
  props: [{ id: 'mat', kind: 'mat', center: [3, 0, 0], size: [190, 0.6, 62] }],
});
meta.checks.plantedContacts = ['leg_r', 'leg_l'];

// High plank with feet planted too
const PL = P.plank();
const raw = clone(PL.pose); P.head(raw, -14);

const W0r = L.fk(raw, PL.contacts);
const contacts = [
  Object.assign(clone(PL.contacts[0]), { pole: [-0.8, 0.1, 0.4] }), Object.assign(clone(PL.contacts[1]), { pole: [-0.8, 0.1, -0.4] }),
  Object.assign(L.legContact('r'), { pole: [0.3, -1, 0.08], handRot: P.qArr(W0r.ankle_r.q) }), Object.assign(L.legContact('l'), { pole: [0.3, -1, -0.08], handRot: P.qArr(W0r.ankle_l.q) }),
];
raw.ik.leg_r = { target: W0r.ankle_r.p.map(S.r3), weight: 1 }; raw.ik.leg_l = { target: W0r.ankle_l.p.map(S.r3), weight: 1 };
const plank0 = P.fitAll(raw, contacts);
for (const s of ['r', 'l']) if (plank0.ch[`wrist_${s}`].pron <= -179.5) plank0.ch[`wrist_${s}`].pron = 180;
const W0 = L.fk(plank0, contacts);
// right arm from the planted hand up and back along the side of the body (hand beside the hip); keys solved in order
const HOLD_T = V.add(W0.hip_r.p, [0, 4, 26]);
const holdArm = L.armToTarget(plank0, HOLD_T, { wrist: { pron: 0, flex: 0, dev: 0 }, axial: 0, axialW: 0.03, guess: [-40, 25, 0], flex: 12 });
const h = holdArm.ch.shoulder_r, w0 = plank0.ch.wrist_r;
// keys by channels: peel (hand lifts, elbow bends), sweep back past the chest, arm by the side, hold
const KEYS = [0.2, 0.5, 0.8, 1];
const CH = {
  0.2: { sh: [plank0.ch.shoulder_r.plane, plank0.ch.shoulder_r.elev - 6, 0], el: 35, wr: [w0.pron * 0.6, w0.flex * 0.4, 0] },
  0.5: { sh: [35, 42, 0], el: 45, wr: [w0.pron * 0.3, 0, 0] },
  0.8: { sh: [-25, 28, 0], el: 25, wr: [0, 0, 0] },
  1: { sh: [h.plane, h.elev, h.axial], el: holdArm.ch.elbow_r.flex, wr: [0, 0, 0] },
};
const TG = { 0.2: [38, 20, 17], 0.5: [20, 32, 34] };
const ARM = {}; let gg = [plank0.ch.shoulder_r.plane, plank0.ch.shoulder_r.elev, 0];
for (const f of [0.2, 0.5]) { const q = L.armToTarget(plank0, TG[f], { wrist: { pron: S.r3(CH[f].wr[0]), flex: S.r3(CH[f].wr[1]), dev: 0 }, axial: 0, axialW: 0.03, guess: gg }); gg = [q.ch.shoulder_r.plane, q.ch.shoulder_r.elev, q.ch.shoulder_r.axial]; CH[f] = { sh: gg, el: q.ch.elbow_r.flex, wr: CH[f].wr }; }
for (const f of KEYS) { const q = clone(plank0), c = CH[f]; q.ch.shoulder_r = { plane: S.r3(c.sh[0]), elev: S.r3(c.sh[1]), axial: S.r3(c.sh[2]) }; q.ch.elbow_r = { flex: S.r3(c.el) }; q.ch.wrist_r = { pron: S.r3(c.wr[0]), flex: S.r3(c.wr[1]), dev: 0 }; ARM[f] = q; }
for (const f of KEYS) console.log('key', f, H.bottomOf(L.fk(ARM[f]), 'hand_r').toFixed(1), L.fk(ARM[f]).wrist_r.p.map(Math.round).join(','), JSON.stringify(ARM[f].ch.shoulder_r), ARM[f].ch.elbow_r.flex);
const errs = [+V.len(V.sub(L.fk(holdArm).wrist_r.p, HOLD_T)).toFixed(1)];
const CLR = require('./families/b7-25').armClear;
function lift(f) { const q = clone(plank0); const a = ARM[f]; for (const j of ['shoulder', 'elbow', 'wrist']) q.ch[`${j}_r`] = clone(a.ch[`${j}_r`]); q.ik.arm_r.weight = 0; return q; }
const poses = { plank: plank0, k1: lift(0.2), k2: lift(0.5), k3: lift(0.8), hold: lift(1) };
const keyframes = [[0, 'plank'], [1.0, 'plank'], [1.35, 'k1'], [1.75, 'k2'], [2.15, 'k3'], [2.5, 'hold'], [7.0, 'hold'], [7.35, 'k3'], [7.75, 'k2'], [8.15, 'k1'], [8.5, 'plank'], [9.5, 'plank']].map(([t, pose]) => ({ t, pose }));
const ex = H.module_(meta, contacts, poses, keyframes);
const Wt = L.fk(poses.hold, contacts);
const set = H.setKin(ex);
set('Free arm', 'setup', 'Hand under the shoulder, arm straight'); set('Free arm', 'peak', `Along the side, hand beside the hip (elbow ${S.deg(poses.hold.ch.elbow_r.flex)})`);
set('Body line', 'setup', `${S.deg(S.bodyLine(W0))} off straight`); set('Body line', 'peak', 'Unchanged (pelvis fixed)');
set('Pelvis', 'setup', 'Level, square to the floor'); set('Pelvis', 'peak', 'Unchanged (no rotation)');
set('Tempo', 'setup', '1 s plank'); set('Tempo', 'peak', '1.5 s to place the hand, 4.5 s hold, 1.5 s back');
let clr = 1e9;
B.setMeasure(ex, 'trunkFlexion', 1);
let limbMin = 1e9;
const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'], probe: (W, pz) => { if (pz.ik.arm_r.weight < 0.999) { limbMin = Math.min(limbMin, H.bottomOf(W, 'hand_r')); clr = Math.min(clr, CLR(W, ['r'])); } } });
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ slide: rep.slide, floor: rep.floor, limbMin: +limbMin.toFixed(2), errs, clr: +clr.toFixed(2), arm: poses.hold.ch.shoulder_r, elbow: poses.hold.ch.elbow_r, wrist: poses.hold.ch.wrist_r, jump: B.jumps(ex), lim: B.limits(poses) })}`);
B.fail(ID, [rep.slide > 0.05 && 'slide', rep.floor < -0.5 && 'floor', limbMin < -0.5 && 'lifted limb through the floor', B.limits(poses).length && 'limits']);
