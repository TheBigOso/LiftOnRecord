// Bodyweight Side Lying Leg Adduction:
// lying on the right side on a mat, head on the outstretched right arm, left hand planted in front of the chest.
// The top (left) leg crosses over with the knee bent and the foot flat on the mat in front of the bottom knee. The bottom
// (right) leg, straight with the toes forward, lifts toward the ceiling by hip adduction, pauses, and lowers slowly.
// Authored on the right (bottom, working) leg: built on the left side with b7-29 sideBase and mirrored (core-b mirror).
const F = require('./families/b7-29');
const { L, V, Q, r1, clone, H } = F;
const CB = require('./families/core-b');

const meta = F.meta({
  id: 'bodyweight-side-lying-leg-adduction', name: 'Bodyweight Side Lying Leg Adduction', url: '',
  aliases: ['Side-lying hip adduction', 'Inner thigh lift', 'Side-lying bottom leg raise'],
  bodyPart: 'Hips (adductors, inner thigh)', secondary: ['Core'], equipment: ['Body weight', 'Exercise mat'],
  difficulty: 'Beginner', mechanics: 'Isolation (hip adduction)', plane: 'Frontal', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['adductors_r'], synergist: ['hip_flexors_r'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'quads_r', 'glute_med_l'] },
  notes: { adductors_r: 'Lift the bottom leg against gravity; side-lying adduction is the standard body-weight adductor drill (clinical opinion).', hip_flexors_r: 'Pectineus and the hip flexors help keep the leg from drifting back (clinical opinion).', core: 'Keeps the pelvis stacked.', obliques_r: 'Hold the side of the trunk long on the mat.', obliques_l: 'Stop the pelvis rolling.', quads_r: 'Keep the knee straight.', glute_med_l: 'The crossed top leg steadies the pelvis through the planted foot (clinical opinion).' },
  breathing: ['Breathe out as the leg lifts, breathe in as it lowers.', 'About 1.2 s up, short pause, 1.8 s down'],
  rx: ['2-3', '12-15 per side', '1-0.5-2 (up, pause, down)', '2-3 times a week', 'Pause 2 s at the top, then a light ankle weight'],
  phases: [['setup', 'Cross over', 0, 0.8, 'natural', 0.15, 'Lie on your right side, head on your arm; cross the top leg over and set that foot flat on the mat in front of the bottom knee.'],
    ['raise', 'Lift', 0.8, 2.0, 'exhale', 1, 'Lift the straight bottom leg toward the ceiling, toes forward.'],
    ['hold', 'Pause', 2.0, 2.5, 'hold', 1, 'Pause at the top; do not roll back.'],
    ['lower', 'Lower', 2.5, 4.3, 'inhale', 0.35, 'Lower slowly until the leg just touches the mat.'],
    ['reset', 'Reset', 4.3, 5.0, 'natural', 0.15, 'Repeat; switch sides after the set.']],
  mistakes: [['Swinging the leg up', 'Lift slowly; the range is small.'], ['Turning the toes up to the ceiling', 'Keep the toes pointing forward.'], ['Rolling the pelvis back', 'Keep the hips stacked over each other.']],
  kin: [['Hip adduction', 'Bottom leg lifts about 15-25 degrees (clinical opinion)'], ['Top leg', 'Crossed over, foot flat in front of the bottom knee (clinical opinion)'], ['Knee', 'Working leg straight (clinical opinion)'], ['Tempo', 'Controlled, about 1 s up and 2 s down (clinical opinion)']],
  sources: [],
  safety: { modify: ['A folded towel under the head.', 'Groin strain history: small range, no load.'], regressions: ['Smaller lift.'], progressions: ['Light ankle weight.', 'Pause 3 s at the top.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 150, pitch: 22, label: '3/4' }, side: { yaw: 180, pitch: 4, label: 'Side' } }, planted: ['arm_l'], still: ['pelvis'], props: [F.MAT(0, 190, 100)],
});

// built on the left side (left leg = working bottom leg, right leg crossed over), then mirrored
const S = F.sideBase({ hf: 4, kf: 4 });
const Wb = S.Wb;
const ANK = [r1(Wb.knee_l.p[0] + 4), L.ANKLE_H, r1(Wb.knee_l.p[2] + 24)];
let top = clone(S.base); top.ch.hip_r = { flex: 80, abd: -15, rot: 20 }; top.ch.knee_r = { flex: 90 }; top.ch.ankle_r = { dorsi: 0 };
const LIM = { 'ch.hip_r.flex': [-20, 140], 'ch.hip_r.abd': [-24, 45], 'ch.hip_r.rot': [-39, 39], 'ch.knee_r.flex': [0, 149], 'ch.ankle_r.dorsi': [-74, 34] };
const limPen = (W, q) => Object.entries(LIM).map(([pth, [a, b]]) => { const v = L.getPath(q, pth); return (Math.max(0, a - v) + Math.max(0, v - b)) * 20; });
// foot flat on the mat in front of the bottom knee: ankle at foot-flat height, toe joint 5 cm below the ankle, sole resting
top = L.solvePose(top, Object.keys(LIM), [(W) => [(W.ankle_r.p[1] - L.ANKLE_H) * 3, (W.ankle_r.p[0] - ANK[0]) * 0.2, (W.ankle_r.p[2] - ANK[2]) * 0.2, (W.toe_r.p[1] - (L.ANKLE_H - 5)) * 2, (H.bottomOf(W, 'foot_r') - 0.3) * 2], limPen, L.obj.reg('ch.hip_r.rot', 0, 0.01)], { iters: 600 }).pose;
const LIFT = -21;
function at(f) { const p = clone(top); p.ch.hip_l = { flex: r1(S.base.ch.hip_l.flex), abd: r1(S.base.ch.hip_l.abd + (LIFT - S.base.ch.hip_l.abd) * f), rot: r1(S.base.ch.hip_l.rot) }; return S.hand(p); }
const G = require('./families/gear-g3attach');
const { poses: P0, keyframes } = G.rep(at);
const poses = {}; for (const [k, p] of Object.entries(P0)) poses[k] = CB.mirror(p);
const contacts = [Object.assign(H.handC('l', [-0.3, 1, -0.6]))];
const ex = H.module_(meta, contacts, poses, keyframes);
const rep = F.CA.scan(ex, { gap: (W) => F.legGap(W).d, foot: (W) => H.bottomOf(W, 'foot_l') });
const Wr = L.fk(poses.rest, contacts), Wt = L.fk(poses.top, contacts);
const legUp = (W) => Math.round(Math.atan2(W.ankle_r.p[1] - W.hip_r.p[1], Math.hypot(W.ankle_r.p[0] - W.hip_r.p[0], W.ankle_r.p[2] - W.hip_r.p[2])) / F.R.DEG);
const set = H.setKin(ex);
set('Hip adduction', 'setup', `Bottom leg on the mat (hip abd ${poses.rest.ch.hip_r.abd}°)`); set('Hip adduction', 'peak', `Hip abd ${poses.top.ch.hip_r.abd}°: leg ${legUp(Wt) - legUp(Wr)}° up, foot ${r1(H.bottomOf(Wt, 'foot_r'))} cm off the mat`);
set('Top leg', 'setup', `Hip ≈${Math.round(top.ch.hip_r.flex)}°, knee ≈${Math.round(H.kneeOf(L.fk(top), 'r'))}°, foot flat in front of the bottom knee`); set('Top leg', 'peak', 'Unchanged');
set('Knee', 'setup', `Straight (≈${Math.round(H.kneeOf(Wr, 'r'))}°)`); set('Knee', 'peak', 'Straight');
set('Tempo', 'setup', 'Rest 0.8 s'); set('Tempo', 'peak', '1.2 s up, 0.5 s pause, 1.8 s down');
F.finish(ex, rep, { extra: [rep.gap[0] < -0.5 && `legs interpenetrate ${rep.gap[0]}`, Math.abs(rep.foot[0] - 0.3) > 0.8 && `top foot not on the mat ${rep.foot}`] });
console.log('  top leg', JSON.stringify([top.ch.hip_r, top.ch.knee_r, top.ch.ankle_r]));
