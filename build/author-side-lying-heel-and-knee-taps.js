// Side Lying Heel and Knee Taps:
// lying on the left side on a mat, legs long and stacked, head on the outstretched left arm, right hand planted in front
// of the chest. The top leg lifts (hip abduction), swings forward and taps the heel lightly on the mat in front of the
// bottom leg, lifts back up, then bends and taps the knee down in front of the hips, and lifts back to the start before
// lowering. Authored on the right (top) leg; the pelvis stays stacked and still. Base solve: b7-29 sideBase.
const F = require('./families/b7-29');
const { L, V, r1, clone, H } = F;

const meta = F.meta({
  id: 'side-lying-heel-and-knee-taps', name: 'Side Lying Heel and Knee Taps', url: '',
  aliases: ['Side-lying leg taps', 'Side-lying heel tap and knee tap', 'Side-lying abduction taps'],
  bodyPart: 'Hips (gluteus medius)', secondary: ['Hip flexors', 'Core'], equipment: ['Body weight', 'Exercise mat'],
  difficulty: 'Beginner', mechanics: 'Isolation (hip abduction with flexion)', plane: 'Multiplanar', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['glute_med_r'], synergist: ['hip_flexors_r', 'glute_max_r'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'quads_r'] },
  notes: { glute_med_r: 'Holds the top leg up between the taps; side-lying abduction ranks among the best gluteus medius drills (Distefano 2009; Boren 2011).', hip_flexors_r: 'Swing the leg forward to each tap (clinical opinion).', glute_max_r: 'Upper fibres help hold the abducted leg (clinical opinion).', core: 'Keeps the pelvis stacked as the leg moves forward.', obliques_r: 'Stop the pelvis rolling forward with the taps.', obliques_l: 'Hold the side of the trunk long on the mat.', quads_r: 'Keep the knee straight for the heel tap.' },
  breathing: ['Breathe steadily; out on each lift back to the top.', 'About 1 s per movement'],
  rx: ['2-3', '6-10 rounds per side', 'about 1 s per movement', '2-3 times a week', 'Hold the top position 2 s between taps, then light ankle weights'],
  phases: [['setup', 'Stacked', 0, 0.6, 'natural', 0.15, 'Lie on your left side, legs long and stacked, right hand on the floor in front of the chest.'],
    ['lift', 'Lift', 0.6, 1.5, 'exhale', 0.8, 'Lift the top leg about 30 degrees, toes forward.'],
    ['heel', 'Heel tap', 1.5, 2.9, 'inhale', 0.7, 'Swing the straight leg forward and tap the heel lightly on the mat in front of you; lift back up.'],
    ['knee', 'Knee tap', 2.9, 4.6, 'exhale', 0.8, 'Bend the knee, bring it forward and dip it down toward the mat in front of the hips; straighten back to the top.'],
    ['lower', 'Lower', 4.6, 5.4, 'inhale', 0.3, 'Lower the leg back onto the bottom leg.'],
    ['reset', 'Reset', 5.4, 6.0, 'natural', 0.15, 'Stay stacked and repeat; switch sides after the set.']],
  mistakes: [['Rolling the pelvis forward with the taps', 'Keep the hips stacked; move only the leg.'], ['Dropping the leg onto the mat', 'Taps are light touches; the leg stays loaded.'], ['Bending the knee for the heel tap', 'Keep the leg straight for the heel tap.']],
  kin: [['Hip abduction', 'Top leg about 30 degrees up between taps (clinical opinion; side-lying abduction, Distefano 2009)', ['distefano2009']], ['Heel tap', 'Straight leg forward about 30-40 degrees, heel to the mat (clinical opinion)'], ['Knee tap', 'Hip and knee bent, knee dips down toward the mat in front of the hips (clinical opinion)'], ['Tempo', 'About 1 s per movement (clinical opinion)']],
  sources: ['distefano2009', 'boren2011'],
  safety: { modify: ['A folded towel under the head.'], regressions: ['Heel taps only.', 'Smaller lift.'], progressions: ['Light ankle weight.', 'Pause 2 s at the top of each lift.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 30, pitch: 22, label: '3/4' } }, planted: ['arm_r'], still: ['pelvis'], props: [F.MAT(0, 190, 90)],
});

const S = F.sideBase({ hf: 4, kf: 5 });
const rest = S.stackedStraight(S.base);
const leg = (flex, abd, knee, dorsi) => { const p = clone(rest); p.ch.hip_r = { flex: r1(flex), abd: r1(abd), rot: 0 }; p.ch.knee_r = { flex: knee }; p.ch.ankle_r = { dorsi }; return p; };
// abduction (deg) at which the lowest of `ids` sits `clr` cm above the mat
function tapAbd(flex, knee, dorsi, ids, clr = 0.4) {
  let a = -25, b = 40;
  for (let i = 0; i < 40; i++) { const m = (a + b) / 2, W = L.fk(leg(flex, m, knee, dorsi)); if (Math.min(...ids.map((id) => H.bottomOf(W, id))) < clr) a = m; else b = m; }
  return r1(b);
}
const LIFT = leg(0, 30, 3, -15);
const HEEL_F = 35, KNEE_F = 70, KNEE_K = 95;
const heelAbd = tapAbd(HEEL_F, 3, 5, ['foot_r', 'calf_r', 'shank_r']);
const kneeAbd = -24; // the rig's hip adduction limit (-25) stops the knee about 7 cm above the mat
const HEEL = leg(HEEL_F, heelAbd, 3, 5), KNEE = leg(KNEE_F, kneeAbd, KNEE_K, -10);
const via = (a, b, f, add = 0) => { const p = F.lerpLeg(a, b, 'r', f); p.ch.hip_r.abd = r1(p.ch.hip_r.abd + add); return p; };
const P = { rest, r50: via(rest, LIFT, 0.5), lift: LIFT, h50: via(LIFT, HEEL, 0.5, 6), heel: HEEL, heelUp: leg(HEEL_F, heelAbd + 1.5, 3, 5), k30: via(LIFT, KNEE, 0.35, 6), k70: via(LIFT, KNEE, 0.7, 4), knee: KNEE, kneeUp: leg(KNEE_F, kneeAbd + 2, KNEE_K, -10) };
const poses = {}; for (const [k, p] of Object.entries(P)) poses[k] = S.hand(p);
const keyframes = F.keys([['rest', 0], ['rest', 0.6], ['r50', 1.0], ['lift', 1.5], ['h50', 1.85], ['heel', 2.15], ['heelUp', 2.3], ['h50', 2.6], ['lift', 2.9], ['k30', 3.2], ['k70', 3.5], ['knee', 3.75], ['kneeUp', 3.9], ['k70', 4.15], ['k30', 4.35], ['lift', 4.6], ['r50', 5.0], ['rest', 5.4], ['rest', 6.0]]);
const ex = H.module_(meta, S.contacts, poses, keyframes);
const rep = F.CA.scan(ex, { gap: (W) => F.legGap(W).d });
const Wh = L.fk(poses.heel, S.contacts), Wk = L.fk(poses.knee, S.contacts), Wl = L.fk(poses.lift, S.contacts);
const set = H.setKin(ex);
const legAng = (W) => Math.round(Math.atan2(W.ankle_r.p[1] - W.hip_r.p[1], Math.hypot(W.ankle_r.p[0] - W.hip_r.p[0], W.ankle_r.p[2] - W.hip_r.p[2])) / F.R.DEG - Math.atan2(W.ankle_l.p[1] - W.hip_l.p[1], Math.hypot(W.ankle_l.p[0] - W.hip_l.p[0], W.ankle_l.p[2] - W.hip_l.p[2])) / F.R.DEG);
set('Hip abduction', 'setup', `Legs stacked (top hip ${rest.ch.hip_r.abd}°)`); set('Hip abduction', 'peak', `${LIFT.ch.hip_r.abd}° (leg about ${legAng(Wl)}° above the bottom leg)`);
set('Heel tap', 'setup', 'Leg straight at the top'); set('Heel tap', 'peak', `Hip flexion ${HEEL_F}°, heel ${r1(H.bottomOf(Wh, 'foot_r'))} cm above the mat`);
set('Knee tap', 'setup', 'Leg straight at the top'); set('Knee tap', 'peak', `Hip ${KNEE_F}°, knee ${KNEE_K}°, hip adducted ${-kneeAbd}°: the knee dips to about ${Math.round(Wk.knee_r.p[1] - 5)} cm above the mat in front of the hips`);
set('Tempo', 'setup', 'Stacked 0.6 s'); set('Tempo', 'peak', '0.9 s lift, 1.4 s heel tap, 1.7 s knee tap, 0.8 s lower');
F.finish(ex, rep, { extra: [rep.gap[0] < -0.5 && `legs interpenetrate ${rep.gap[0]}`] });
if (process.env.DBG) for (const [n, p] of Object.entries(poses)) console.log(n, JSON.stringify(F.legGap(L.fk(p, S.contacts))), JSON.stringify(p.ch.hip_r), p.ch.knee_r.flex, r1(L.shapeMinY(L.fk(p, S.contacts)).y));
