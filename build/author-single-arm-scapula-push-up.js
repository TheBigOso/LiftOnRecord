// Single Arm Scapula Push up:
// a scapular push-up on one arm. High plank on the right hand (arm straight, hand under the shoulder),
// the left arm laid along the side of the body, feet apart. With the elbow kept straight only the right shoulder blade
// moves: the chest sinks toward the floor as the blade draws in toward the spine (retraction), then the hand pushes the
// floor away so the blade spreads around the ribs (protraction) and the upper body rises. High-plank frame from
// author-plank-arm-lifts.js; the free left arm by the side as in author-one-arm-front-plank.js (channels mirrored); each
// key sets the right scapula channels and solves the root height and pitch so the straight right arm keeps its length to
// the planted hand. Authored with the right arm working; the player mirrors.
const L = require('./lib');
const { V, Q, clone } = L;
const P = require('./families/prone');
const H = require('./families/hips');
const S = require('./families/b6-18');
const B = require('./families/b7-30');
const M = require('./families/b8-54');
const ID = 'single-arm-scapula-push-up';

const meta = M.meta({
  id: ID, name: 'Single Arm Scapula Push up', url: '',
  aliases: ['One-arm scapular push-up', 'Single-arm push-up plus', 'One-arm serratus push-up'], bodyPart: 'Back', secondary: ['Shoulders', 'Waist'], side: 'right',
  difficulty: 'Advanced', mechanics: 'Isolation (scapular protraction and retraction, closed chain)', plane: 'Sagittal', laterality: 'Unilateral (one supporting arm; switch sides)',
  muscles: { target: ['serratus_r', 'rhomboids_midtrap_r'], synergist: ['pec_r', 'upper_traps_r', 'ant_deltoid_r'], stabilizer: ['core', 'obliques*', 'triceps_r', 'glute_max*', 'quads*', 'glute_med*'] },
  notes: { serratus_r: 'Prime mover of the push phase: protracts the shoulder blade around the rib cage (the push-up plus targets serratus anterior, Ludewig 2004).', rhomboids_midtrap_r: 'Control the sink: draw the shoulder blade toward the spine.', pec_r: 'Pectoralis minor helps protract the shoulder blade.', triceps_r: 'Keeps the elbow straight throughout.', core: 'Holds the plank line on one arm.', obliques: 'Resist the trunk rotating toward the free side.' },
  breathing: ['Breathe in as the chest sinks, breathe out as you push the floor away.', 'About 1.2 s down, short hold, about 1.2 s up'],
  rx: ['2-3', '6-10 per side', '1.2-0.3-1.2-0.3', '2-3 times a week', 'Longer hold at the top, then fewer points of support'],
  phases: [
    ['setup', 'One-arm plank', 0, 0.8, 'natural', 0.5, 'High plank on the right hand, arm straight under the shoulder; left arm along the side; feet wide; body in one line.'],
    ['sink', 'Sink', 0.8, 2.0, 'inhale', 0.7, 'Keep the elbow straight and let the chest sink as the shoulder blade draws in toward the spine.'],
    ['bottom', 'Hold', 2.0, 2.3, 'hold', 0.7, 'Short hold; body still in one line.'],
    ['push', 'Push', 2.3, 3.5, 'exhale', 1, 'Push the floor away so the shoulder blade spreads around the ribs and the upper back rises.'],
    ['top', 'Top', 3.5, 4.1, 'natural', 0.8, 'Hold the spread for a moment, then repeat.'],
  ],
  mistakes: [['Bending the elbow', 'The arm stays straight; only the shoulder blade moves.'], ['Hips twisting or sagging', 'Feet wide, glutes and abs braced.'], ['Shrugging toward the ear', 'Keep the shoulder away from the ear as it moves.'], ['Rushing', 'Slow, full sink and full push.']],
  kin: [['Scapular travel', 'From retracted to protracted with the elbow straight; the push-up plus phase targets serratus anterior (Ludewig 2004)', ['ludewig2004']], ['Elbow flexion', 'Straight throughout (clinical opinion)', []], ['Body line', 'Held straight on three support points (clinical opinion)', []], ['Tempo', 'About 1.2 s each way (clinical opinion)', []]],
  sources: ['ludewig2004'],
  safety: { cautions: ['Wrist pain: make a fist or use a push-up handle.', 'Shoulder pain on the supporting side: stop and regress.'], modify: ['Feet wider for more balance.'], regressions: ['Two-hand scapular push-up (push-up plus).', 'Kneeling scapular push-up.'], progressions: ['Feet closer together.', 'Pause 2 s at the top.'] },
  cameraOver: { threeQuarter: { yaw: 50, pitch: 22, label: '3/4' } }, planted: ['arm_r', 'leg_r', 'leg_l'], still: [],
  props: [{ id: 'mat', kind: 'mat', center: [3, 0, 0], size: [190, 0.6, 62] }],
});


// High plank with feet planted too
const PL = P.plank();
const raw = clone(PL.pose); P.head(raw, -14);

const W0r = L.fk(raw, PL.contacts);
const contacts = [
  Object.assign(clone(PL.contacts[0]), { pole: [-0.8, 0.1, 0.4], handRot: P.qArr(Q.norm(Q.mul(Q.axis([0, 1, 0], -20), PL.contacts[0].handRot))) }), Object.assign(clone(PL.contacts[1]), { pole: [-0.8, 0.1, -0.4] }),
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
if (0) for (const f of KEYS) console.log('key', f, H.bottomOf(L.fk(ARM[f]), 'hand_r').toFixed(1), L.fk(ARM[f]).wrist_r.p.map(Math.round).join(','), JSON.stringify(ARM[f].ch.shoulder_r), ARM[f].ch.elbow_r.flex);
const errs = [+V.len(V.sub(L.fk(holdArm).wrist_r.p, HOLD_T)).toFixed(1)];
const CLR = require('./families/b7-25').armClear;
// free arm on the LEFT: the right-arm channels copied (rig channels are side-symmetric)
const free = clone(plank0); for (const j of ['shoulder', 'elbow', 'wrist']) free.ch[`${j}_l`] = clone(ARM[1].ch[`${j}_r`]); free.ik.arm_l.weight = 0;
const WRp = plank0.ik.arm_r.target, Wf = L.fk(free), D0 = V.len(V.sub(Wf.shoulder_r.p, WRp)), pitch0 = free.root.rot.pitch, Sf = Wf.shoulder_r.p;
const LH = { r: V.len(V.sub(Wf.hip_r.p, free.ik.leg_r.target)), l: V.len(V.sub(Wf.hip_l.p, free.ik.leg_l.target)) };
function scKey(protract) {
  const q = clone(free); q.ch.sc_r = { protract, elevate: plank0.ch.sc_r.elevate || 0 };
  const sol = L.solvePose(q, ['root.pos.0', 'root.pos.1', 'root.pos.2', 'root.rot.pitch'], [(W) => [(V.len(V.sub(W.shoulder_r.p, WRp)) - D0 + 0.1) * 4, (W.shoulder_r.p[0] - Sf[0]) * 0.5, (W.shoulder_r.p[2] - Sf[2]) * 0.5, ...['r', 'l'].map((sd) => (V.len(V.sub(W[`hip_${sd}`].p, free.ik[`leg_${sd}`].target)) - LH[sd]) * 3)], (W, p) => [(p.root.rot.pitch - pitch0) * 2]], { iters: 300 });
  return P.fitAll(sol.pose, contacts);
}
const SC = { sink: -12, mid: plank0.ch.sc_r.protract, push: 18 };
const lerp = (a, b, f) => S.r3(a + (b - a) * f);
const poses = { mid: scKey(SC.mid), sink: scKey(SC.sink), push: scKey(SC.push) };
for (let i = 1; i < 4; i++) poses[`s${i}`] = scKey(lerp(SC.mid, SC.sink, B.ease(i / 4)));
for (let i = 1; i < 6; i++) poses[`u${i}`] = scKey(lerp(SC.sink, SC.push, B.ease(i / 6)));
for (let i = 1; i < 3; i++) poses[`r${i}`] = scKey(lerp(SC.push, SC.mid, B.ease(i / 3)));

const keyframes = [[0, 'mid'], [0.8, 'mid'], [1.1, 's1'], [1.4, 's2'], [1.7, 's3'], [2.0, 'sink'], [2.3, 'sink'], [2.5, 'u1'], [2.7, 'u2'], [2.9, 'u3'], [3.1, 'u4'], [3.3, 'u5'], [3.5, 'push'], [3.7, 'push'], [3.85, 'r1'], [4.0, 'r2'], [4.1, 'mid']].map(([t, pose]) => ({ t, pose }));
const ex = H.module_(meta, contacts, poses, keyframes);
const Ws = L.fk(poses.sink, contacts), Wp = L.fk(poses.push, contacts);
const set = H.setKin(ex);
set('Scapular travel', 'setup', `Drawn in (protraction channel ${SC.sink})`); set('Scapular travel', 'peak', `Spread around the ribs (protraction ${SC.push}); upper back (C7) +${S.r3(Wp.neck_c7.p[1] - Ws.neck_c7.p[1]).toFixed(1)} cm`);
set('Elbow flexion', 'setup', `${S.deg(poses.sink.ch.elbow_r.flex)}`); set('Elbow flexion', 'peak', `${S.deg(poses.push.ch.elbow_r.flex)} (straight)`);
set('Body line', 'setup', `${S.deg(S.bodyLine(L.fk(poses.mid, contacts)))} off straight`); set('Body line', 'peak', 'Held');
set('Tempo', 'setup', '0.8 s hold'); set('Tempo', 'peak', '1.2 s sink, 0.3 s hold, 1.2 s push, 0.6 s top');
let clr = 1e9;
B.setMeasure(ex, 'trunkFlexion', 2);
let limbMin = 1e9;
const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'], planted: ['arm_r', 'leg_r', 'leg_l'], probe: (W) => { limbMin = Math.min(limbMin, H.bottomOf(W, 'hand_l')); clr = Math.min(clr, CLR(W, ['l'])); } });
console.log(JSON.stringify(rep).slice(0, 400));console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ slide: rep.slide, floor: rep.floor, limbMin: +limbMin.toFixed(2), errs, clr: +clr.toFixed(2), elbows: [poses.sink.ch.elbow_r.flex, poses.push.ch.elbow_r.flex], c7: [Ws.neck_c7.p[1].toFixed(1), Wp.neck_c7.p[1].toFixed(1)], jump: B.jumps(ex), lim: B.limits(poses) })}`);
B.fail(ID, [rep.slide > 0.05 && 'slide', rep.floor < -0.5 && 'floor', limbMin < -0.5 && 'lifted limb through the floor', B.limits(poses).length && 'limits']);
