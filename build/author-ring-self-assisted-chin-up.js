// Ring Self Assisted Chin-up:
// gymnastic rings set at about chest height when standing. The athlete squats under them, feet flat a little in front of
// the rings, arms straight overhead holding the rings with an underhand grip (palms facing the athlete). Pull up with the
// arms while the legs push just enough to help, until the chin is above the rings, then lower under control back to the
// squat. Same build as author-ring-self-assisted-pull-up.js (hands planted on the rings, feet planted, root solved for a
// shoulder point and lean) with the hand orientation turned to the supinated chin-up grip. Bilateral.
const L = require('./lib');
const { R, V, Q, rig, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const G = require('./families/gear-bars');
const F = require('./families/b7-17');
const X14 = require('./families/b6-14');
const ID = 'ring-self-assisted-chin-up', ENV = (k, d) => +(process.env[k] ?? d);

const meta = F.meta({
  id: ID, name: 'Ring Self Assisted Chin-up', url: '', refTitle: 'Ring Self Assisted Chin-up',
  aliases: ['Foot-assisted ring chin-up', 'Low ring chin-up with leg assist', 'Underhand ring squat pull-up'], bodyPart: 'Back (lats)', secondary: ['Biceps', 'Thighs'], equipment: ['Gymnastic rings', 'Pull-up bar (anchor)'],
  mechanics: 'Compound (underhand pull-up with leg assistance)', plane: 'Sagittal', side: 'bilateral', cam: 'threeQuarter', difficulty: 'Beginner',
  muscles: { target: ['lats*', 'biceps*'], synergist: ['rhomboids_midtrap*', 'post_deltoid*', 'forearm_flexors*', 'pec*', 'quads*', 'glute_max*'], stabilizer: ['core', 'infraspinatus*', 'serratus*', 'calves*'] },
  notes: { lats: 'Pull the upper arms down toward the trunk (Youdas 2010).', biceps: 'Bend the elbows; the underhand grip puts them in a strong line of pull (Youdas 2010).', pec: 'Help draw the arms down.', rhomboids_midtrap: 'Draw the shoulder blades down and together.', post_deltoid: 'Helps pull the arms back.', forearm_flexors: 'Grip the rings.', quads: 'Push through the feet just enough to help.', glute_max: 'Extends the hips as you rise.', core: 'Keeps the trunk steady.', infraspinatus: 'Steadies the shoulder.', serratus: 'Controls the shoulder blades.', calves: 'Steady the feet.' },
  breathing: ['Breathe out as you pull up, breathe in as you lower.', 'About 1.3 s up, 0.4 s hold, 2 s down'],
  rx: { sets: '3', reps: '6-12', tempo: '1-1-2-0', progression: 'Use the legs less each week' },
  phases: [
    { id: 'setup', label: 'Squat under the rings', end: 0.8, cue: 'Squat under the rings, feet flat a little in front of them, arms straight overhead, palms facing you.', w: 0.2 },
    { id: 'pull', label: 'Pull up', end: 2.1, breath: 'exhale', cue: 'Pull with the arms and push lightly with the legs until the chin is above the rings.', w: 1 },
    { id: 'top', label: 'Chin above the rings', end: 2.5, breath: 'hold', cue: 'Elbows down by the ribs, chest up.', w: 0.9 },
    { id: 'lower', label: 'Lower slowly', end: 4.5, breath: 'inhale', cue: 'Lower under control back to the squat with straight arms.', w: 0.45 },
    { id: 'reset', label: 'Reset', end: 5.0, cue: 'Arms straight; repeat.', w: 0.2 },
  ],
  mistakes: [['Doing it all with the legs', 'Let the arms lead; the legs only help.'], ['Shrugging at the top', 'Shoulders down, away from the ears.'], ['Dropping into the bottom', 'Lower slowly to straight arms.'], ['Knees caving in', 'Knees over the toes.']],
  kin: [['Elbow flexion', 'Straight at the bottom, about 130-140 degrees at the top; the chin-up grip raises biceps activity (Youdas 2010)', ['youdas2010']], ['Knee flexion', 'Deep squat at the bottom; the legs straighten as they help (clinical opinion)', []], ['Chin height', 'Chin above the rings at the top (standard technique)', []], ['Straps', 'Straps hang straight down (geometry)', []], ['Tempo', 'About 1.3 s up, 2 s down (clinical opinion)', []]],
  sources: ['youdas2010'],
  safety: { cautions: ['Check the anchor and the straps before each set.', 'Knee pain in the deep squat: set the rings higher (clinical opinion).'], modify: ['Rings a little higher for a shallower squat.'], regressions: ['Ring rows (underhand).'], progressions: ['Feet further forward; less leg help.', 'Full chin-up.'] },
  props: [],
  checks: { stillJoints: ['ankle_r', 'ankle_l'], plantedContacts: ['arm_r', 'arm_l', 'leg_r', 'leg_l'] },
});

const GH = ENV('GH', 140), GZ = 22, ANCHOR_Y = 230, TILT = 6, FOOT_X = ENV('FX', 10), HALF = 13, TOE = 8;
// supinated grip: palms facing back toward the athlete, fingers up over the ring (left built directly, right mirrored)
const D2R = Math.PI / 180;
const XL = [-1, 0, 0], YL = [0, -Math.cos(TILT * D2R), Math.sin(TILT * D2R)], ZL = V.cross(XL, YL);
const rotL = Q.fromBasis(XL, YL, ZL), rotR = Q.mirrorZ(rotL);
const qArr = (q) => q.map((v) => +v.toFixed(6));
const armC = ['r', 'l'].map((s) => Object.assign(L.handContact(s), { pole: [0.7, -0.3, s === 'r' ? 0.6 : -0.6], handRot: qArr(s === 'r' ? rotR : rotL) }));
const legC = ['r', 'l'].map((s) => H.legC(s, { rot: H.footQ(0, s === 'r' ? -TOE : TOE), pole: [1, 0.2, s === 'r' ? 0.35 : -0.35] }));
const contacts = [...armC, ...legC];
const grip = { r: [0, GH, GZ], l: [0, GH, -GZ] };
// wrist target from the grip point: solve once with a probe pose
const probe = (() => { const p = clone(L.POSES.standing().pose); delete p.ik; return p; })();
function wristFor(s) { const c = armC[s === 'r' ? 0 : 1]; let T = grip[s].slice(); for (let i = 0; i < 6; i++) { const p = clone(probe); p.ik = { [c.id]: { target: T, weight: 1 } }; const W = L.fk(p, [c]); T = V.add(T, V.sub(grip[s], EQ.gripPoint(W, s).p)); } return T.map((v) => +v.toFixed(2)); }
const WT = { r: wristFor('r'), l: wristFor('l') };
const FT = { r: [FOOT_X, L.ANKLE_H, HALF], l: [FOOT_X, L.ANKLE_H, -HALF] };
// body key: shoulder point (x, y) and trunk lean (deg, + = top back)
function bodyKey(k) {
  const p = clone(probe);
  ['spine_l5', 'spine_t12', 'spine_t6'].forEach((j) => { p.ch[j] = { rot: 0, latFlex: 0, flex: k.spine ?? 0 }; });
  p.ch.neck_c7 = { rot: 0, flex: k.neck ?? 0 }; p.ch.head_c1 = { rot: 0, flex: k.neck ?? 0 };
  p.ch.sc_r = clone(k.sc); p.ch.sc_l = clone(k.sc);
  p.ch.shoulder_r = { plane: 20, elev: 150, axial: 0 }; p.ch.shoulder_l = clone(p.ch.shoulder_r); p.ch.elbow_r = { flex: 30 }; p.ch.elbow_l = { flex: 30 };
  p.ik = { leg_r: { target: FT.r, weight: 1 }, leg_l: { target: FT.l, weight: 1 } };
  const lean = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]) * Math.sign(W.pelvis.p[0] - W.neck_c7.p[0]);
  const s = L.solvePose(p, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [(W) => [(W.shoulder_r.p[0] - k.sx) * 3, (W.shoulder_r.p[1] - k.sy) * 3, (lean(W) - k.lean) * 0.5]], { iters: 400, contacts: legC });
  let q = s.pose;
  q.ik = { arm_r: { target: WT.r, weight: 1 }, arm_l: { target: WT.l, weight: 1 }, leg_r: { target: FT.r, weight: 1 }, leg_l: { target: FT.l, weight: 1 } };
  for (const sd of ['r', 'l']) { q = H.fitLeg(q, sd, legC[sd === 'r' ? 0 : 1], FT[sd], { rot: -TOE }); q = H.fitArm(q, sd, armC[sd === 'r' ? 0 : 1], WT[sd], [{ [`shoulder_${sd}`]: { plane: 30, elev: 150, axial: 0 }, [`elbow_${sd}`]: { flex: 40 } }, { [`shoulder_${sd}`]: { plane: 40, elev: 100, axial: 30 }, [`elbow_${sd}`]: { flex: 110 } }]); delete q.__cost; }
  return q;
}
// shoulder height for straight arms at the bottom (shoulder below the grip by the arm reach)
const reachB = V.len(V.sub(L.fk(Object.assign(clone(probe), {})).wrist_r.p, L.fk(probe).shoulder_r.p));
const SH_B = r1(WT.r[1] - Math.sqrt(Math.max(0, L.reach(ENV('BF', 14)) ** 2 - (WT.r[2] - 20) ** 2 - 25)));
const KEY = {
  bottom: { sx: -5, sy: SH_B, lean: 8, sc: { protract: 4, elevate: 24 }, spine: 2, neck: 0 },
  m1: { sx: -6, sy: SH_B + 12, lean: 8, sc: { protract: 0, elevate: 10 }, spine: 0, neck: -2 },
  m2: { sx: -8, sy: SH_B + 26, lean: 9, sc: { protract: -8, elevate: 2 }, spine: -2, neck: -3 },
  m3: { sx: -10, sy: SH_B + 38, lean: 10, sc: { protract: -12, elevate: -4 }, spine: -3, neck: -3 },
  top: { sx: ENV('TX', -11), sy: SH_B + ENV('RISE', 42), lean: 10, sc: { protract: -14, elevate: -8 }, spine: -3, neck: -3 },
};
const poses = {}; for (const [n, k] of Object.entries(KEY)) poses[n] = bodyKey(k);
const keyframes = [['bottom', 0], ['bottom', 0.8], ['m1', 1.2], ['m2', 1.55], ['m3', 1.85], ['top', 2.1], ['top', 2.5], ['m3', 2.9], ['m2', 3.4], ['m1', 3.95], ['bottom', 4.5], ['bottom', 5.0]].map(([pose, t]) => ({ t, pose }));
X14.wrapPoses(poses);
const ex = H.module_(meta, contacts, poses, keyframes);
const anchors = { r: [grip.r[0], ANCHOR_Y, GZ], l: [grip.l[0], ANCHOR_Y, -GZ] };
const tl = R.buildTimeline(ex), Ws = []; for (let i = 0; i <= 200; i++) Ws.push(R.evalPose(rig, tl.pose((i / 200) * ex.timeline.duration), contacts));
const tilt = { r: G.ringTiltFit(Ws, 'r', anchors.r), l: G.ringTiltFit(Ws, 'l', anchors.l) };
const PB = EQ.pullupBar({ height: ANCHOR_Y + 1.6, width: 120 });
ex.props = [PB.prop, ...G.ringProps({ anchors, style: 'ring', tilt: { r: tilt.r.tilt, l: tilt.l.tilt } })];
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'] });
let gripErr = 0, clr = 1e9, reachMax = 0; for (const W of Ws) { for (const s of ['r', 'l']) { gripErr = Math.max(gripErr, V.len(V.sub(EQ.gripPoint(W, s).p, grip[s]))); clr = Math.min(clr, G.strapClear(W, s, anchors[s]).d); } }
const Wb = L.fk(poses.bottom, contacts), Wt = L.fk(poses.top, contacts);
const elbow = (W) => Math.round(180 - V.angle(V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p)));
const chin = H.bottomOf(Wt, 'jaw') - GH;
const set = H.setKin(ex);
set('Elbow flexion', 'setup', `≈${elbow(Wb)}° (arms straight overhead)`); set('Elbow flexion', 'peak', `≈${elbow(Wt)}° at the top`);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(Wb, 'r'))}° in the squat`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}° at the top`);
set('Chin height', 'setup', `Chin ${Math.round(GH - H.bottomOf(Wb, 'jaw'))} cm below the rings`); set('Chin height', 'peak', `Chin ${r1(chin)} cm above the rings`);
set('Straps', 'setup', `Rings ${GH} cm up, ${2 * GZ} cm apart; straps ${ANCHOR_Y - GH} cm, hanging straight down`); set('Straps', 'peak', `Grip within ${gripErr.toFixed(2)} cm of the ring; straps ${r1(clr)} cm off the body`);
set('Tempo', 'setup', 'Squat 0.8 s'); set('Tempo', 'peak', '1.3 s up, 0.4 s hold, 2 s down, 0.5 s reset');
const pk = F.fit(ex, 'rootTravel', 3);
console.log(`${ID}: wrote ${L.write(ex)} SH_B ${SH_B} chin ${r1(chin)} elbow ${elbow(Wb)}->${elbow(Wt)} knee ${Math.round(H.kneeOf(Wb, 'r'))}->${Math.round(H.kneeOf(Wt, 'r'))} gripErr ${gripErr.toFixed(2)} strapClr ${r1(clr)} travel ${pk.toFixed(1)}\n  ${JSON.stringify(rep)}`);
const fails = [];
if (rep.slide > 0.05) fails.push(`planted contacts slide ${rep.slide}`);
if (chin < 0) fails.push('chin below the rings');
if (clr < 0) fails.push('strap through the body');
X14.finishChecks(ex, ID, rep);
F.fail(ID, fails);
if (process.env.DBG) { const W = L.fk(poses.top); console.log('top hip', W.hip_r.p.map(r1), 'sh', W.shoulder_r.p.map(r1), 'neck', W.neck_c7.p.map(r1), 'dist', r1(V.len(V.sub(W.hip_r.p, FT.r))), 'leg', r1(V.len(rig.byId.knee_r.offset) + V.len(rig.byId.ankle_r.offset)), 'root', JSON.stringify(poses.top.root)); }
