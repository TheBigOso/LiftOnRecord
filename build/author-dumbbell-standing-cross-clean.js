// Dumbbell Standing Cross Clean:
// feet hip width (planted), the dumbbell in the right hand. Dip: knees bend, the hips hinge a little
// and the trunk turns left so the dumbbell reaches across to the front of the left thigh, palm facing back. Drive: the legs
// straighten while the dumbbell is pulled up and across the body close to the trunk, the elbow high, the shoulders turning
// back to square; the elbow then turns under and the dumbbell lands in the rack at the front of the right shoulder (palm
// in, knees soft). Return across to the left thigh under control. The left arm hangs relaxed. Authored right (mirrored).
// Bases: b6-07 turnStand (feet planted on fixed targets; pelvis yaw / pitch and spine rotation per key).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const T = require('./families/b6-07');
const B = require('./families/b7-14');
const meta = require('./meta/dumbbell-standing-cross-clean.json');
const ID = meta.exercise.id;

const ST = { stance: 13, toe: 8, kneeSide: 'min' };
const baseOf = (o) => T.turnStand(Object.assign({}, ST, o));
const DIP = baseOf({ knee: +(process.env.KD || 35), yaw: 25, pitch: -38, rot: -30, flex: 8, sc: { protract: 12, elevate: 0 } });
const ctc = DIP.contacts;
const MID = baseOf({ knee: 16, yaw: 6, pitch: -10, rot: -8, flex: 3, sc: { protract: 4, elevate: 6 } });
const TOPB = baseOf({ knee: 5, yaw: 0, pitch: 0, rot: 0, sc: { protract: 0, elevate: 14 } });
const RACK = baseOf({ knee: 14, yaw: 0, pitch: -2, rot: 0, sc: { protract: 6, elevate: 2 } });
const Wd = L.fk(DIP.pose, ctc);
const THIGH_PT = V.add(V.lerp(Wd.hip_l.p, Wd.knee_l.p, +(process.env.KU || 0.5)), [+(process.env.KX || 19), 0, +(process.env.KZ || 2)]);
const toward = (S, p, flex) => V.add(S, V.scale(V.norm(V.sub(p, S)), Math.min(V.len(V.sub(p, S)), L.reach(flex))));
const keys = [
  { name: 'd0', base: DIP.pose, wrist: (S) => toward(S, THIGH_PT, 8), palm: [-1, 0.2, 0.1], hint: [-0.3, 0, 1] },
  { name: 'm1', base: MID.pose, wrist: (S) => V.add(S, [+(process.env.MX || 32), +(process.env.MY || -30), +(process.env.MZ || -12)]), palm: [-0.8, 0.3, -0.3], hint: [-0.2, 0.3, 1], guess: null },
  { name: 'hp', base: TOPB.pose, ua: B.dirOf(15, 78), fa: V.norm([0.6, -0.3, -0.75]), palm: [-0.6, 0.3, 0.3] },
  { name: 'rk', base: RACK.pose, ua: B.dirOf(40, 40), fa: V.norm([0.5, 1, 0]), palm: [0, 0, -1], guess: { plane: 40, elev: 40, axial: -20, flex: 125, pron: 90 } },
];
const { poses, err } = B.chain(DIP.pose, ctc, keys, { mirror: false, guess: { plane: 70, elev: 40, axial: -40, flex: 10, pron: 150 } });
const kf = B.seqFrames(meta, [['setup', []], ['pull', ['m1', 'hp', 'rk']], ['rack', []], ['lower', ['m1', 'd0']], ['reset', []]], 'd0');
const ex = H.module_(meta, ctc, poses, kf);
ex.props = [B.dbProp('r')];
const W0 = L.fk(poses.d0, ctc), Wr = L.fk(poses.rk, ctc);
const turn = (W) => { const sl = V.sub(W.shoulder_r.p, W.shoulder_l.p); return Math.atan2(sl[0], sl[2]) / B.D2R; };
B.kin(ex, {
  'Knee flexion': [`${B.deg(H.kneeOf(W0, 'r'))} in the dip`, `${B.deg(H.kneeOf(L.fk(poses.hp, ctc), 'r'))} at the top of the drive, ${B.deg(H.kneeOf(Wr, 'r'))} in the rack`],
  'Trunk rotation': [`Shoulders turned ${B.deg(turn(W0))} toward the left leg`, `Square (${B.deg(turn(Wr))}) in the rack`],
  'Elbow flexion': [B.deg(B.elbowAng(W0)), `${B.deg(B.elbowAng(Wr))} in the rack`],
  'Dumbbell path': ['In front of the left thigh, palm back', 'At the front of the right shoulder, palm in'],
  Tempo: ['Settle 0.6 s in the dip', '0.8 s drive and pull, 0.6 s in the rack, 1.6 s back down'],
});
B.fitMeasure(ex);
B.finish(ID, ex, { held: [{ side: 'r', grip: 'handle', size: [32, 12] }], log: { err } });
