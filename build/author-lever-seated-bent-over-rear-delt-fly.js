// Machine Seated Bent Over Rear Delt Fly: seated on a
// box with the feet flat and apart (planted leg contacts), trunk bent well forward with a flat back (about 55 degrees from
// upright). A frontal-plane lever machine (prop kind 'lever_machine', params.axis 'x', src/gear/g3-machines-frontal.js):
// each lever turns about a fore-aft axle through its shoulder joint and carries a pad on the outside of the upper arm. From
// the arms hanging below the shoulders, elbows softly bent, the arms sweep out and up to about level with the shoulders,
// pushing the pads, then lower under control. The arms move in the machine's plane: each arm is solved per key on its
// direction rotated about the world fore-aft axis through the shoulder. Bilateral (right arm solved, left mirrored).
// Built like author-lever-standing-lateral-raise.js (gear-g3m frontal helpers); meta from the seated reverse fly.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const C = require('./families/eq-cable');
const CH = require('./families/b3-chest');
const EQ = require('./families/equip');
const GL = require('./families/gear-lever');
const G3 = require('./families/gear-g3m');
const Bp = require('./families/b5-cablepull');
const B7 = require('./families/b7-01');
const E = (k, d) => +(process.env[k] ?? d);
const ID = 'lever-seated-bent-over-rear-delt-fly';
const meta = B7.metaFrom({
  id: ID, name: 'Machine Seated Bent Over Rear Delt Fly', base: 'lever-seated-reverse-fly',
  url: '',
  aliases: ['Seated bent-over machine rear delt raise', 'Bent-over rear delt machine', 'Machine bent-over reverse fly (seated)'],
  cues: ['Sit on the seat with the feet flat and apart, hinge forward with a flat back; arms hanging below the shoulders with the backs of the upper arms against the machine pads, elbows soft.',
    'Breathe out and sweep the arms out and up to about shoulder level, pushing the pads.',
    'Squeeze the rear shoulders and shoulder blades briefly at the top.',
    'Breathe in and lower the arms under control until they hang again.',
    'Brief pause with the arms down, back still flat.'],
  phaseLabels: ['Arms hanging', 'Sweep out and up', 'Squeeze', 'Lower', 'Reset'],
  mistakes: [['Lifting the trunk to swing the pads', 'Keep the hinge angle; only the arms move.'], ['Shrugging toward the ears', 'Keep the shoulders down as the arms rise.'], ['Rounding the back', 'Keep a flat back from the hips.'], ['Dropping the arms fast', 'Lower in about 2 s.']],
  set: {
    'exercise.equipment': ['Rear delt lever machine (frontal-plane levers with upper-arm pads)', 'Box seat'],
    'exercise.muscleNotes.spinal_extensors_r': 'Hold the flat back in the forward bend.', 'exercise.muscleNotes.spinal_extensors_l': 'Hold the flat back in the forward bend.',
    'checks.measure': { name: 'trunkFlexion', min: 45, max: 65 },
    'camera.default': 'threeQuarter', 'camera.presets.threeQuarter': { yaw: 120, pitch: 16, label: '3/4' },
  },
  kin: [
    ['Horizontal abduction', 'From the arms hanging below the shoulders to out in line with the shoulders (clinical opinion)'],
    ['Elbow', 'Held softly bent, about 10-20 degrees (clinical opinion)'],
    ['Trunk', 'Bent forward with a flat back, held still (clinical opinion)'],
    ['Lever', 'Each pad swings about a fore-aft axle through the shoulder joint (machine design)'],
    ['Rear deltoid EMG', 'Posterior deltoid works hardest in horizontal abduction (Franke 2015)', ['franke2015']],
    ['Tempo', 'About 1.3 s up and 2 s down (clinical opinion)'],
  ],
});
const LEAN = E('LEAN', 55), A0 = E('A0', 12), A1d = E('A1', 82), ELB = 14, N = 8, PAD = 5;
const sb = Bp.seatedBox({ feet: 'floor', stance: 22, seatH: 46 });
const base = Bp.leanTo(sb, LEAN);
base.ch.neck_c7 = { rot: 0, flex: -18 }; base.ch.head_c1 = { rot: 0, flex: -14 };
base.ch.sc_r = { protract: 4, elevate: 0 }; base.ch.sc_l = clone(base.ch.sc_r);
const contacts = sb.contacts;
const W0 = L.fk(base, contacts), S = W0.shoulder_r.p;
const dirAt = (a) => [0, -Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)];
const palmAt = (a) => [0, -Math.sin(a * Math.PI / 180), -Math.cos(a * Math.PI / 180)];
let g = { plane: 85, elev: 60, axial: 0, pron: 90, flex: ELB };
const at = (a) => {
  const d = dirAt(a), El = V.add(S, V.scale(d, L.UA)), G = V.add(S, V.scale(d, L.reach(ELB) + 7));
  const q = C.armR(base, contacts, { flex: ELB, elbow: El, wElbow: 3, grip: G, wGrip: 1, palm: palmAt(a), wPalm: 1, guess: g, axialRef: g.axial, wAxial: 0.01 });
  g = C.guessOf(q); return C.mirrorArm(C.strip(q));
};
const keysUp = []; for (let i = 0; i <= N; i++) keysUp.push(at(A0 + (A1d - A0) * i / N));
const Wd = L.fk(keysUp[0], contacts);
const T = 0.86, ap = V.add(S, V.scale(V.sub(Wd.elbow_r.p, S), T)), ad = V.norm(V.sub(Wd.elbow_r.p, S)), out = V.norm([0, ad[2], -ad[1]]);
const rr = 20 - Math.min(...['upperarm_r', 'biceps_r', 'deltoid_r'].map((id) => EQ.pointShape(Wd, V.add(ap, V.scale(out, 20)), id)));
const off = r1(rr + PAD / 2 + 0.3 + E('XOFF', 0));
const end = G3.frTargetOf(G3.fmachine({ pivot: [r1(S[0] - 14), r1(S[1]), r1(S[2])], end: V.add(ap, V.scale(out, off)).map(r1), endKind: 'pad', endSize: [10, 14, PAD], follow: { joints: ['shoulder_r', 'elbow_r'], t: T, off: E('OFFS', 1) * off }, range: [-179, 179], pads: [], frame: {} }), Wd, 'r').map(r1); // the machine's own follow point at the hang
const tilt = r1((Math.atan2(ad[2], -ad[1]) * 180) / Math.PI);
const mk = (range) => G3.fmachine({ pivot: [r1(S[0] - 14), r1(S[1]), r1(S[2])], end, endKind: 'pad', endSize: [10, 14, PAD], endRot: [-tilt, 0, 0], follow: { joints: ['shoulder_r', 'elbow_r'], t: T, off: E('OFFS', 1) * off }, range, pads: [], frame: { x: r1(S[0] + 55) } });
const M1 = mk([-179, 179]), Aend = r1(G3.frAngleOf(M1, L.fk(keysUp[N], contacts), 'r'));
const M = mk(G3.rangeOf(0, Aend, 4));
const path = keysUp.slice().reverse().map((pose, i) => ({ f: i / N, pose })); // f = 0 arms up (turnaround) .. 1 hanging
const { poses, keyframes } = CH.repKeys(path, CH.phaseT(meta), null);
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [sb.seat, M.prop];
const rep = G3.frTrack(ex, M, { planted: ['leg_r', 'leg_l'] });
GL.gate(ID, rep, { maxOffArc: 0.6 });
C.limits(ex.poses);
const Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bottom, contacts), set = H.setKin(ex), d = G3.deg;
const ang = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), [0, -1, 0]);
set('Horizontal abduction', 'setup', `Arms hanging (${d(ang(Wt))} out from straight down)`); set('Horizontal abduction', 'peak', `${d(ang(Wb))} out from straight down, about level with the shoulders`);
set('Elbow', 'setup', `${d(C.elbowAng(Wt))} (soft bend)`); set('Elbow', 'peak', 'Unchanged');
set('Trunk', 'setup', `${d(V.angle(V.sub(W0.neck_c7.p, W0.pelvis.p), [0, 1, 0]))} forward of upright, back flat`); set('Trunk', 'peak', 'Unchanged');
set('Lever', 'setup', `Axles through the shoulder joints (y ${M.P.pivot[1]}, z ±${M.P.pivot[2]} cm)`); set('Lever', 'peak', `Levers turn ${Math.abs(Aend)}°; pads within ${Math.max(rep.arms.arm_r.offArc, rep.arms.arm_l.offArc)} cm of the arms`);
set('Tempo', 'setup', 'Pause 0.5 s with the arms hanging'); set('Tempo', 'peak', '1.3 s up, 0.5 s squeeze, 2 s down');
G3.fillDash(ex);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  A ${Aend} ${JSON.stringify({ floor: rep.floor, slide: rep.slide, arms: rep.arms, clear: rep.clear })}`);
