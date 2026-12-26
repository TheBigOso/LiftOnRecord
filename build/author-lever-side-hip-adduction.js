// Machine Side Hip Adduction: standing hip (multi-hip)
// machine. Standing tall on the left leg (planted contact), hands on the hips, the right hip lined up with the machine's
// fore-aft axle. A lever arm hangs from the axle with a pad on the inside of the right thigh above the knee (prop kind
// 'lever_machine', lever.js axis 'z' with the prop turned 90 degrees (rotY) so its lever swings in the athlete's frontal
// plane; only the right lever of a split pair is drawn). The nearly straight leg (hip flexed about 12 degrees, so it
// passes in front of the stance leg) sweeps in from about 30 degrees of abduction to the midline against the pad, pauses
// and returns slowly. Authored on the right. Body helper build/families/gear-g3attach.js standLeg (as in
// author-cable-hip-adduction.js); lever math build/families/gear-lever.js.
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const GL = require('./families/gear-lever');
const G = require('./families/gear-g3attach');
const G3 = require('./families/gear-g3m');

const meta = G.meta({
  id: 'lever-side-hip-adduction', name: 'Machine Side Hip Adduction', url: '',
  aliases: ['Standing machine hip adduction', 'Multi-hip machine adduction', 'Standing lever inner thigh sweep'], bodyPart: 'Hips (adductors)', secondary: ['Core'], equipment: ['Standing hip machine (lever arm with a thigh pad, pivot in line with the hip)'],
  mechanics: 'Isolation (hip adduction)', plane: 'Frontal', side: 'right', cam: 'front',
  muscles: { target: ['adductors_r'], synergist: ['hip_flexors_r'], stabilizer: ['glute_med_l', 'core', 'obliques_r', 'calves_l'], lengthened: ['glute_med_r'] },
  notes: { adductors_r: 'Adductor longus, brevis, magnus and gracilis pull the leg in across the body (clinical opinion).', hip_flexors_r: 'Assist as the leg passes in front of the stance leg (clinical opinion).', glute_med_l: 'Holds the pelvis level on the stance leg (Boren 2011).', core: 'Keeps the trunk tall (clinical opinion).', obliques_r: 'Keep the trunk from leaning toward the working side (clinical opinion).', calves_l: 'Balance (clinical opinion).', glute_med_r: 'Lengthens as the leg crosses the midline (clinical opinion).' },
  breathing: { pattern: 'Exhale as the leg sweeps in, inhale as it returns.', cadence: 'About 1.2 s in, 0.5 s hold, 1.8 s out' },
  rx: { reps: '10-15 per side', tempo: '1-0.5-2-0', progression: 'Add a plate on the stack once 15 controlled reps are easy' },
  phases: [
    { id: 'setup', label: 'Stand tall, pad set', end: 0.8, cue: 'Stand tall on the left leg beside the machine, hip in line with its pivot, hands on the hips; the pad sits on the inside of the right thigh above the knee, leg out to the side.', w: 0.12 },
    { id: 'in', label: 'Sweep across', end: 2.0, breath: 'exhale', cue: 'Breathe out and press the long right leg in against the pad toward the midline, just in front of the stance leg.', w: 1 },
    { id: 'hold', label: 'Pause', end: 2.5, cue: 'Pause with the toes forward and the pelvis level.', w: 1 },
    { id: 'out', label: 'Return with control', end: 4.3, breath: 'inhale', cue: 'Breathe in and let the pad take the leg back out slowly.', w: 0.18 },
    { id: 'reset', label: 'Reset', end: 5.0, cue: 'Stop at about 30 degrees out; repeat, then switch legs.', w: 0.12 },
  ],
  mistakes: [['Leaning the trunk', 'Stay tall; the hip moves, not the trunk.'], ['Swinging the leg through', 'Slow in, pause, slower out.'], ['Hip not lined up with the pivot', 'Stand so the working hip sits in line with the machine axle.'], ['Turning the toes out', 'Keep the toes forward.']],
  kin: [['Hip adduction', 'From about 30 degrees of abduction to the midline (clinical opinion)', []], ['Pelvis and trunk', 'Pelvis level, trunk tall (clinical opinion)', ['boren2011']], ['Lever', 'The pad swings about an axle in line with the hip joint, so it stays on the thigh (machine design)', []], ['Tempo', 'Controlled, slower out (clinical opinion)', []]],
  safety: { cautions: ['Set the pad height so it sits above the knee, not on the joint.', 'Groin strain history: start light and keep the range small.'], modify: ['Poor balance: hold the machine handle with the free hand.'], regressions: ['Seated machine hip adduction.', 'Side-lying hip adduction.'], progressions: ['Heavier stack.', 'Longer pause.'] },
  act: { adductors_r: [0.15, 0.72], hip_flexors_r: [0.06, 0.25], glute_med_l: [0.25, 0.42], core: [0.12, 0.28], obliques_r: [0.1, 0.25], calves_l: [0.2, 0.26] },
  props: [],
  guides: [{ id: 'footPath', kind: 'path', joint: 'ankle_r', from: 0.8, to: 2.0, label: 'Leg sweeps in' }],
  checks: { stillJoints: ['ankle_l', 'toe_l'], plantedContacts: ['leg_l'] },
});

const TS = +(process.env.TS ?? 1);
const ID = 'lever-side-hip-adduction', ABD0 = 30, ABD1 = -2, FLEX = 12, T = 0.8, PAD = 5;
const S = G.standLeg({ leg: (f) => ({ hip: { flex: FLEX, abd: ABD0 + (ABD1 - ABD0) * f, rot: 0 }, knee: 6, ankle: 4 }), lift: null, lean: () => 1 });
const { poses, keyframes } = G.rep(S.poseAt);
const ex = H.module_(meta, S.contacts, poses, keyframes);
const W0 = L.fk(poses.rest, S.contacts), Wt = L.fk(poses.top, S.contacts);
// pad on the inside of the thigh at T of the way to the knee: offset from the limb line in the frontal plane
const hip = W0.hip_r.p, kn = W0.knee_r.p, ap = V.add(hip, V.scale(V.sub(kn, hip), T));
const dyz = V.norm([0, kn[1] - hip[1], kn[2] - hip[2]]), inward = [0, dyz[2], -dyz[1]].map((v) => -v); // toward the midline, square to the thigh
const inw = inward[2] < 0 ? inward : inward.map((v) => -v);
const depth = 20 - Math.min(...['thigh_r', 'quad_r'].map((id) => EQ.pointShape(W0, V.add(ap, V.scale(inw, 20)), id)));
const offAbs = r1(depth + PAD / 2 + 0.4);
const CEN = [r1(hip[0] + 30), 0, r1(hip[2])]; // machine centre in front of the hip (the frame stands in front)
const base = (o) => GL.machine('leg_press', Object.assign({ rotY: 90, center: CEN, arms: 'split', only: 'r', endKind: 'pad', endSize: [PAD, 22, 14], endRot: [0, 0, 0], seat: null, back: null, pads: [], load: 'stack', stack: null }, o));
const M0 = base({ pivot: [0, 100, 0], end: [0, 50, 0] });
const loc = (p) => M0.toLocal(p);
// follow offset sign: + is 90 deg counter-clockwise from the limb (hip -> knee) seen from local +Z; pick the inward one
const lh = loc(hip), lk = loc(kn), ld = V.norm([lk[0] - lh[0], lk[1] - lh[1], 0]), lp = [-ld[1], ld[0], 0];
const wp = V.sub(M0.toWorld(lp), M0.toWorld([0, 0, 0]));
const off = V.dot(wp, inw) > 0 ? offAbs : -offAbs;
const follow = { joints: ['hip_r', 'knee_r'], t: T, off };
const endW = V.add(ap, V.scale(inw, offAbs));
// pivot: the circle (local x-y) through the followed thigh point at the start, half-way and the end of the sweep
const Mf = base({ pivot: [0, 100, 0], end: [0, 50, 0], follow });
const tl = (nm) => loc(GL.targetOf(Mf, L.fk(poses[nm], S.contacts), 'arm_r'));
const cc = G3.circle3(tl('rest'), tl('u50'), tl('top'));
const pivL = [r1(cc[0]), r1(cc[1]), 0], endL = tl('rest').map(r1);
const armZ = r1(loc([hip[0] + 14, 0, 0])[2]); // the arm tube runs down in front of the thigh
const tilt = r1((Math.atan2(ld[0], -ld[1]) * 180) / Math.PI); // pad along the thigh at rest (local frame)
const mk = (range) => base({ pivot: pivL, end: endL, armZ, follow, range, endRot: [0, 0, TS * tilt], columns: [[r1(pivL[0] - 30), r1(armZ)]] });
const M1 = mk([-179, 179]), A1 = r1(GL.angleOf(M1, Wt, 'arm_r'));
const M = mk(G3.rangeOf(0, A1, 4));
ex.props = ex.props.concat([M.prop]);
const rep = GL.track(ex, M, { planted: S.planted, partSkip: {} });
G3.gateArms(ID, rep, { maxOffArc: 1.0, ignore: ['arm_l'], ignoreParts: [/^arm_l:/] });
let legGap = 1e9, trunkMax = 0, footMin = 1e9;
H.loopReport(ex, { planted: S.planted, probe: (W) => { footMin = Math.min(footMin, H.bottomOf(W, 'foot_r')); trunkMax = Math.max(trunkMax, G.trunkLean(W)); legGap = Math.min(legGap, EQ.segmentClear(W, W.knee_r.p, W.ankle_r.p, 5, { skip: /^(?!.*_l$).*/, n: 12 }).d); } });
const set = H.setKin(ex);
set('Hip adduction', 'setup', `≈${ABD0}° abduction`); set('Hip adduction', 'peak', `≈${-ABD1}° past the midline (channel); leg ${Math.round(Wt.ankle_r.p[0] - Wt.ankle_l.p[0])} cm in front of the stance ankle`);
set('Pelvis and trunk', 'setup', 'Tall, pelvis level'); set('Pelvis and trunk', 'peak', `≤${Math.round(trunkMax)}° lean`);
set('Lever', 'setup', `Axle in line with the right hip, ${r1(hip[1])} cm high; pad on the inside of the thigh above the knee`); set('Lever', 'peak', `Lever turns ${Math.abs(A1)}°; pad within ${rep.arms.arm_r.offArc} cm of the thigh`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '1.2 s in, 0.5 s hold, 1.8 s out');
ex.checks.measure = { name: 'trunkFlexion', min: 0, max: Math.ceil(trunkMax + 2) };
require('./families/eq-cable').limits(ex.poses);
console.log(`Machine Side Hip Adduction: wrote ${L.write(ex)}\n  pivot ${M.P.pivot} end ${M.P.end} off ${off} A1 ${A1}\n  ${JSON.stringify({ floor: rep.floor, slide: rep.slide, arms: rep.arms, clear: rep.clear })} foot ${footMin.toFixed(2)} trunk ${trunkMax.toFixed(1)} shin-gap ${legGap.toFixed(1)}`);
if (rep.slide > 0.05) { console.error('FAIL: planted foot slides'); process.exitCode = 1; }
if (footMin < 0.5) { console.error('FAIL: moving foot scuffs the floor'); process.exitCode = 1; }
if (legGap < 0.3) { console.error('FAIL: moving shin hits the stance leg'); process.exitCode = 1; }
if (process.env.DBG) for (const k of keyframes) { const W = L.fk(poses[k.pose], S.contacts), t = loc(GL.targetOf(M, W, 'arm_r')); console.log(k.t, k.pose, r1(Math.hypot(t[0] - pivL[0], t[1] - pivL[1])), W.hip_r.p.map(r1).join(','), JSON.stringify(poses[k.pose].root)); }
