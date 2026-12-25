// Hand Opposite Knee Crunch:
// supine on a mat, knees bent about 90 degrees with the feet flat (planted), arms long on the mat by the sides.
// Curl the head and shoulders up and turn the upper trunk so the straight right arm reaches across to touch the outside
// of the left knee; lower with control, then reach the left hand to the right knee. The low back and pelvis stay down;
// the resting arm stays on the mat. Bilateral, alternating (the left rep is the mirror of the right). Lying base and
// planted feet as author-twisting-crunch.js (core-a / b4-core2); the straight-arm reach by b7-38 armTo.
const L = require('./lib');
const { V, r1, clone } = L;
const CA = require('./families/core-a');
const CB = require('./families/core-b');
const M = require('./families/b4-core2');
const F38 = require('./families/b7-38');
const H = require('./families/b8-59');

const m = H.meta({
  id: 'hand-opposite-knee-crunch', name: 'Hand Opposite Knee Crunch', url: '',
  aliases: ['Cross-body reach crunch', 'Hand to opposite knee curl-up', 'Diagonal reach crunch'],
  bodyPart: 'Waist (obliques, abdominals)', secondary: [], equipment: ['Body weight', 'Mat'], difficulty: 'Beginner',
  mechanics: 'Trunk flexion with rotation (diagonal curl-up)', plane: 'Multiplanar', laterality: 'Bilateral, alternating sides', side: 'bilateral',
  muscles: { target: ['obliques*', 'core'], synergist: ['ant_deltoid*', 'serratus*'], stabilizer: ['hip_flexors*'] },
  notes: { obliques: 'The diagonal reach turns the curling trunk toward the opposite knee: twisting curl-ups load the obliques more than straight curl-ups (Escamilla 2006).', core: 'Rectus abdominis curls the upper trunk (Escamilla 2006).', ant_deltoid: 'Holds the reaching arm forward.' },
  breathing: ['Breathe out as you reach across, breathe in as you lower.', 'About 1 s up, short pause, 1.2 s down per side'],
  rx: ['2-3', '10-15 per side', 'Controlled', '2-3 times a week', 'Pause at the touch, then hold a light weight in the reaching hand'],
  phases: [['setup', 'Lying, knees bent', 0, 0.6, 'natural', 0.2, 'Lie on your back, knees bent, feet flat, arms long by your sides.'],
    ['upR', 'Reach right hand to left knee', 0.6, 1.6, 'exhale', 1, 'Curl up and reach the right hand across to the outside of the left knee.'],
    ['downR', 'Lower', 1.6, 2.9, 'inhale', 0.35, 'Lower the shoulders and bring the arm back to your side.'],
    ['upL', 'Reach left hand to right knee', 2.9, 3.9, 'exhale', 1, 'Curl up and reach the left hand across to the outside of the right knee.'],
    ['downL', 'Lower', 3.9, 5.2, 'inhale', 0.35, 'Lower with control; keep alternating.']],
  mistakes: [['Reaching with the arm only', 'Lift and turn the shoulder blade off the mat; the trunk does the work.'], ['Feet lifting', 'Keep the feet flat and the pelvis down.'], ['Jerking up', 'Curl up smoothly and pause at the touch.']],
  kin: [['Upper trunk curl', 'Shoulder blades off the mat (Escamilla 2006)', ['escamilla2006']], ['Trunk rotation', 'Upper trunk turns toward the opposite knee (Escamilla 2006)', ['escamilla2006']], ['Reach', 'Hand to the outside of the opposite knee (common coaching)', []], ['Tempo', 'Controlled (clinical opinion)', []]],
  sources: ['escamilla2006'],
  safety: { cautions: ['Neck strain: keep the chin a fist from the chest.'], modify: ['Reach toward the knee without touching it.'], regressions: ['Crunch with the arms reaching forward.'], progressions: ['Light weight in the reaching hand.', 'Pause 2 s at the touch.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 40, pitch: 18, label: '3/4' } },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 1.6, label: 'Hand to the opposite knee' }],
  planted: ['leg_r', 'leg_l'], still: ['pelvis', 'knee_r', 'knee_l', 'ankle_r', 'ankle_l'], measure: 'kneeFlexion',
});
const lie0 = M.lie({ kneeFlex: 90, headRest: 'floor' });
const FT = CA.plantFeet(lie0, 90);
const lie = FT.pose, NECK0 = r1(lie.ch.neck_c7.flex + lie.ch.head_c1.flex);
const SPLIT = { spine_l5: 0.08, spine_t12: 0.46, spine_t6: 0.46 };
// arms long by the sides on the mat (wrists beside the hips)
// right-arm solve with a straight elbow (lib armToTarget: shoulder channels only, target scaled to the arm's reach)
// (ISB equivalence (plane, -elev, axial) = (plane + 180, elev, axial + 180) keeps the elevation positive)
const straight = (p, tgt, g) => { const q = L.armToTarget(p, tgt, { flex: 4, wrist: { pron: 0, flex: 0, dev: 0 }, axial: 0, axialW: 0.01, guess: g }); const sh = q.ch.shoulder_r;
  if (sh.elev < 0) q.ch.shoulder_r = { plane: r1(L.wrap(sh.plane + 180)), elev: r1(-sh.elev), axial: r1(L.wrap(sh.axial + 180)) }; return q; };
const gOf = (p) => [p.ch.shoulder_r.plane, p.ch.shoulder_r.elev, p.ch.shoulder_r.axial];
const sideTgt = (W, s) => { const S = W[`shoulder_${s}`].p, sg = s === 'r' ? 1 : -1; return [S[0] + 40, 7, S[2] + sg * 15]; };
let gR = [20, 15, 0], gLm = [20, 15, 0];
// k: curl (added flexion), rot (+ turns the chest toward the left knee for the right-hand reach), reach 0..1
function key(k) {
  let p = CA.spine(clone(lie), lie, { l5: k.l5, t12: k.t12, t6: k.t6 });
  for (const j of Object.keys(SPLIT)) Object.assign(p.ch[j], { rot: r1(-(k.rot || 0) * SPLIT[j]), latFlex: r1(-(k.lat || 0) * (j === 'spine_l5' ? 0 : 0.5)) });
  CB.neck(p, k.neck == null ? NECK0 : k.neck, -(k.rot || 0) * 0.35);
  // resting left arm: solved as a right arm on the mirrored pose, copied back
  const mp = CB.mirror(p), Wm = L.fk(mp), tm = sideTgt(Wm, 'r'); tm[1] = Math.max(7, Wm.shoulder_r.p[1] - 40);
  const qm = straight(mp, tm, gLm); gLm = gOf(qm);
  for (const j of ['shoulder', 'elbow', 'wrist']) p.ch[`${j}_l`] = clone(qm.ch[`${j}_r`]);
  const W = L.fk(p, FT.contacts), S = W.shoulder_r.p;
  const knee = V.add(W.knee_l.p, [-3, 3, -8]);   // outside of the left knee
  const aim = V.lerp(sideTgt(W, 'r'), knee, k.reach);
  p = straight(p, aim, gR); gR = gOf(p);
  const d = Math.min(V.len(V.sub(aim, S)), L.reach(4));
  p.__miss = V.len(V.sub(L.fk(p, FT.contacts).wrist_r.p, V.add(S, V.scale(V.norm(V.sub(aim, S)), d))));
  return p;
}
const pr = {
  lie: key({ l5: 0, t12: 0, t6: 0, neck: null, reach: 0 }),
  u1: key({ l5: 1, t12: 9, t6: 11, rot: 12, neck: 20, reach: 0.45 }),
  up: key({ l5: 2.5, t12: 21, t6: 18, rot: 26, lat: 4, neck: 28, reach: 1 }),
  hold: key({ l5: 3, t12: 22, t6: 18.5, rot: 27, lat: 4.5, neck: 28, reach: 1 }),
  d1: key({ l5: 0.5, t12: 5, t6: 6, rot: 6, neck: 14, reach: 0.3 }),
};
const miss = pr.hold.__miss;
for (const p of Object.values(pr)) delete p.__miss;
const poses = Object.assign({}, pr);
for (const n of ['u1', 'up', 'hold', 'd1']) { const q = CB.mirror(pr[n]); delete q.__cost; q.ik = clone(pr.lie.ik); poses[`${n}L`] = q; }
const keyframes = H.kfs([['lie', 0], ['lie', 0.6], ['u1', 1.0], ['up', 1.45], ['hold', 1.7], ['d1', 2.4], ['lie', 2.9], ['u1L', 3.3], ['upL', 3.75], ['holdL', 4.0], ['d1L', 4.7], ['lie', 5.2]]);
const ex = H.assemble(m, { contacts: FT.contacts, poses, keyframes, props: [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [190, 0.6, 66] }] });
const Wl = L.fk(lie, FT.contacts), Wt = L.fk(poses.hold, FT.contacts);
const hk = V.len(V.sub(Wt.handtip_r.p, Wt.knee_l.p));
H.kin(ex, {
  'Upper trunk curl': ['Upper back on the mat', `C7 up ${r1(Wt.neck_c7.p[1] - Wl.neck_c7.p[1])} cm`],
  'Trunk rotation': ['Square to the ceiling', `≈27° toward the opposite knee (mostly thoracic)`],
  Reach: ['Arms long by the sides', `Right fingertips ${Math.round(hk)} cm from the left knee joint (outside of the knee)`],
  Tempo: ['Set 0.6 s', 'About 1 s up, 0.25 s pause, 1.2 s down per side'],
});
H.finish(ex, m, { pad: 4, extra: { miss: r1(miss), handKnee: r1(hk) } });
if (process.env.DBG) { for (const [n, p] of Object.entries(poses)) console.log(n, JSON.stringify(F38.armOf(p, 'r')), JSON.stringify(F38.armOf(p, 'l')), L.shapeMinY(L.fk(p, FT.contacts))); }
