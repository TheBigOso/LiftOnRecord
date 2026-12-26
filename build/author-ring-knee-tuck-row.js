// Ring Knee Tuck Row: read here
// as the tuck front-lever row on rings. Hanging from gymnastic rings (neutral grip, palms facing), knees pulled in to the
// chest in a tight tuck, back level with the floor and the face up, arms straight with the rings above the hips. Keeping
// the tuck and the back level, row the rings down to the hips by pulling the elbows back past the trunk, then lower to
// straight arms. Free hanging: hands planted on the rings (arm contacts, fixed targets; the straps hang straight down);
// each key places the root for a shoulder point with the trunk level, and the arm IK bends the elbows. Bilateral.
const L = require('./lib');
const { R, V, Q, rig, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const G = require('./families/gear-bars');
const F = require('./families/b7-17');
const X14 = require('./families/b6-14');
const ID = 'ring-knee-tuck-row', ENV = (k, d) => +(process.env[k] ?? d);

const meta = F.meta({
  id: ID, name: 'Ring Knee Tuck Row', url: '', refTitle: 'Ring Knee Tuck Row',
  aliases: ['Tuck front lever row', 'Ring tuck row', 'Tucked lever pull'], bodyPart: 'Back (lats)', secondary: ['Core', 'Rear shoulders', 'Biceps'], equipment: ['Gymnastic rings', 'Pull-up bar (anchor)'],
  mechanics: 'Compound (shoulder extension and elbow flexion, hanging)', plane: 'Sagittal', side: 'bilateral', cam: 'threeQuarter', difficulty: 'Advanced',
  muscles: { target: ['lats*', 'core'], synergist: ['post_deltoid*', 'rhomboids_midtrap*', 'biceps*', 'forearm_flexors*', 'triceps*'], stabilizer: ['hip_flexors*', 'obliques*', 'serratus*', 'infraspinatus*', 'pec*'] },
  notes: { lats: 'Pull the straight-then-bending arms down to the hips and hold the body level.', core: 'Holds the tuck and the back level (Oliva-Lozano 2020).', post_deltoid: 'Pulls the arms back past the trunk.', rhomboids_midtrap: 'Draw the shoulder blades together at the top.', biceps: 'Bend the elbows.', forearm_flexors: 'Grip the rings.', triceps: 'Long head helps pull the arm down.', hip_flexors: 'Hold the knees to the chest.', obliques: 'Steady the trunk.', serratus: 'Controls the shoulder blades.', infraspinatus: 'Steadies the shoulder.', pec: 'Helps pull the arms down from the rings.' },
  breathing: ['Breathe out as you row the rings to the hips, breathe in as the arms straighten.', 'About 1.2 s pull, 0.4 s hold, 1.8 s lower'],
  rx: { sets: '3-4', reps: '4-8', tempo: '1-1-2-0', progression: 'Open the tuck (advanced tuck), then straddle' },
  phases: [
    { id: 'setup', label: 'Tuck hang, back level', end: 0.7, cue: 'Hang from the rings in a tight tuck, back level with the floor, face up, arms straight.', w: 0.55 },
    { id: 'pull', label: 'Row to the hips', end: 1.9, breath: 'exhale', cue: 'Keep the back level and pull the rings down to the hips, elbows back past the trunk.', w: 1 },
    { id: 'top', label: 'Hold', end: 2.3, breath: 'hold', cue: 'Squeeze the shoulder blades together; stay tucked.', w: 0.95 },
    { id: 'lower', label: 'Lower', end: 4.1, breath: 'inhale', cue: 'Lower slowly to straight arms without dropping the hips.', w: 0.65 },
    { id: 'reset', label: 'Tuck hang', end: 4.6, cue: 'Hold the tuck; repeat.', w: 0.55 },
  ],
  mistakes: [['Hips dropping below the shoulders', 'Keep the back level; tuck tighter if needed.'], ['Bending the arms at the start', 'Begin each rep from straight arms.'], ['Pulling with the chin', 'Keep the neck long; lead with the chest.'], ['Swinging', 'Move slowly and steadily.']],
  kin: [['Trunk', 'Back level with the floor throughout (standard technique)', []], ['Elbow flexion', 'Straight at the start, well bent at the top (clinical opinion)', []], ['Body height', 'The body rises toward the rings as the arms pull', []], ['Straps', 'Straps hang straight down (geometry)', []], ['Tempo', 'About 1 s up, 2 s down (clinical opinion)', []]],
  sources: ['oliva2020'],
  safety: { cautions: ['Check the anchor and the straps before each set.', 'Shoulder or elbow pain: regress to ring rows (clinical opinion).'], modify: ['Hold the tuck without rowing.'], regressions: ['Ring rows; tuck hang holds.'], progressions: ['Advanced tuck (back flat, hips open).', 'Straddle lever rows.'] },
  props: [],
  checks: { stillJoints: [], plantedContacts: ['arm_r', 'arm_l'] },
});

const GH = ENV('GH', 125), GZ = 26, ANCHOR_Y = 262, TILT = 0;
const D2R = Math.PI / 180;
const XL = [0, 0, 1], YL = [Math.sin(TILT * D2R), -Math.cos(TILT * D2R), 0], ZL = V.cross(XL, YL);
const rotL = Q.fromBasis(XL, YL, ZL), rotR = Q.mirrorZ(rotL);
const qArr = (q) => q.map((v) => +v.toFixed(6));
const contacts = ['r', 'l'].map((s) => Object.assign(L.handContact(s), { pole: [-0.4, -1, s === 'r' ? 0.45 : -0.45], handRot: qArr(s === 'r' ? rotR : rotL) }));
const grip = { r: [0, GH, GZ], l: [0, GH, -GZ] };
const probe = (() => { const p = clone(L.POSES.standing().pose); delete p.ik; return p; })();
function wristFor(s) { const c = contacts[s === 'r' ? 0 : 1]; let T = grip[s].slice(); for (let i = 0; i < 6; i++) { const p = clone(probe); p.ik = { [c.id]: { target: T, weight: 1 } }; const W = L.fk(p, [c]); T = V.add(T, V.sub(grip[s], EQ.gripPoint(W, s).p)); } return T.map((v) => +v.toFixed(2)); }
const WT = { r: wristFor('r'), l: wristFor('l') };
// body key: shoulder point relative to the wrist (distance d, angle th above level toward the feet), trunk pitch
function bodyKey(k) {
  const p = clone(probe);
  ['spine_l5', 'spine_t12', 'spine_t6'].forEach((j) => { p.ch[j] = { rot: 0, latFlex: 0, flex: k.spine }; });
  p.ch.neck_c7 = { rot: 0, flex: 8 }; p.ch.head_c1 = { rot: 0, flex: 8 };
  p.ch.sc_r = clone(k.sc); p.ch.sc_l = clone(k.sc);
  for (const s of ['r', 'l']) { p.ch[`hip_${s}`] = { flex: k.hip, abd: 6, rot: 0 }; p.ch[`knee_${s}`] = { flex: 140 }; p.ch[`ankle_${s}`] = { dorsi: -35 }; }
  p.root.rot = { pitch: k.pitch };
  const S = [WT.r[0] - k.d * Math.cos(k.th * D2R), WT.r[1] - k.d * Math.sin(k.th * D2R)];
  const s = L.solvePose(p, ['root.pos.0', 'root.pos.1'], [(W) => [(W.shoulder_r.p[0] - S[0]) * 3, (W.shoulder_r.p[1] - S[1]) * 3]], { iters: 300 });
  let q = s.pose;
  q.ik = { arm_r: { target: WT.r, weight: 1 }, arm_l: { target: WT.l, weight: 1 } };
  for (const sd of ['r', 'l']) { q = H.fitArm(q, sd, contacts[sd === 'r' ? 0 : 1], WT[sd], [{ [`shoulder_${sd}`]: { plane: 60, elev: 60, axial: 0 }, [`elbow_${sd}`]: { flex: 20 } }, { [`shoulder_${sd}`]: { plane: -30, elev: 40, axial: 0 }, [`elbow_${sd}`]: { flex: 100 } }]); delete q.__cost; }
  return q;
}
const DB = L.reach(10) - 1;
const KEY = {
  hang: { d: DB, th: 52, pitch: 90, spine: 8, hip: 118, sc: { protract: 10, elevate: 14 } },
  m1: { d: DB - 7, th: 47, pitch: 90, spine: 8, hip: 118, sc: { protract: 4, elevate: 8 } },
  m2: { d: DB - 16, th: 42, pitch: 90, spine: 7, hip: 118, sc: { protract: -6, elevate: 2 } },
  m3: { d: DB - 24, th: 36, pitch: 90, spine: 6, hip: 118, sc: { protract: -12, elevate: -2 } },
  top: { d: DB - ENV('PULL', 30), th: ENV('THT', 30), pitch: 90, spine: 6, hip: 118, sc: { protract: -16, elevate: -4 } },
};
const poses = {}; for (const [n, k] of Object.entries(KEY)) poses[n] = bodyKey(k);
const keyframes = [['hang', 0], ['hang', 0.7], ['m1', 1.05], ['m2', 1.4], ['m3', 1.65], ['top', 1.9], ['top', 2.3], ['m3', 2.75], ['m2', 3.25], ['m1', 3.7], ['hang', 4.1], ['hang', 4.6]].map(([pose, t]) => ({ t, pose }));
X14.wrapPoses(poses);
const ex = H.module_(meta, contacts, poses, keyframes);
const anchors = { r: [grip.r[0], ANCHOR_Y, GZ], l: [grip.l[0], ANCHOR_Y, -GZ] };
const tl = R.buildTimeline(ex), Ws = []; for (let i = 0; i <= 200; i++) Ws.push(R.evalPose(rig, tl.pose((i / 200) * ex.timeline.duration), contacts));
const tilt = { r: G.ringTiltFit(Ws, 'r', anchors.r), l: G.ringTiltFit(Ws, 'l', anchors.l) };
const PB = EQ.pullupBar({ height: ANCHOR_Y + 1.6, width: 120 });
ex.props = [PB.prop, ...G.ringProps({ anchors, style: 'ring', tilt: { r: tilt.r.tilt, l: tilt.l.tilt } })];
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l'] });
let gripErr = 0, clr = { d: 1e9 }; for (const W of Ws) for (const s of ['r', 'l']) { gripErr = Math.max(gripErr, V.len(V.sub(EQ.gripPoint(W, s).p, grip[s]))); const c = G.strapClear(W, s, anchors[s]); if (c.d < clr.d) clr = c; }
const Wb = L.fk(poses.hang, contacts), Wt = L.fk(poses.top, contacts);
const elbow = (W) => Math.round(180 - V.angle(V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p)));
const level = (W) => { const d = V.sub(W.neck_c7.p, W.pelvis.p); return Math.round(Math.atan2(d[1], Math.abs(d[0])) / R.DEG); };
const set = H.setKin(ex);
set('Trunk', 'setup', `Pelvis-to-neck line ${level(Wb)}° from level, face up, knees tucked`); set('Trunk', 'peak', `${level(Wt)}° from level at the top`);
set('Elbow flexion', 'setup', `≈${elbow(Wb)}° (arms straight)`); set('Elbow flexion', 'peak', `≈${elbow(Wt)}° with the rings at the hips`);
set('Body height', 'setup', `Lowest point ${r1(L.shapeMinY(Wb).y)} cm off the floor`); set('Body height', 'peak', `Shoulders rise ${r1(Wt.shoulder_r.p[1] - Wb.shoulder_r.p[1])} cm`);
set('Straps', 'setup', `Rings ${GH} cm up, ${2 * GZ} cm apart; straps ${ANCHOR_Y - GH} cm, hanging straight down`); set('Straps', 'peak', `Straps ${r1(clr.d)} cm off the body at the closest`);
set('Tempo', 'setup', 'Hold 0.7 s'); set('Tempo', 'peak', '1.2 s up, 0.4 s hold, 1.8 s down, 0.5 s hold');
const pk = F.fit(ex, 'rootTravel', 3);
console.log(`${ID}: wrote ${L.write(ex)} elbow ${elbow(Wb)}->${elbow(Wt)} level ${level(Wb)}/${level(Wt)} gripErr ${gripErr.toFixed(2)} strap ${r1(clr.d)} ${clr.id} travel ${pk.toFixed(1)}\n  ${JSON.stringify(rep)} sh ${JSON.stringify(poses.top.ch.shoulder_r)}`);
const fails = [];
if (rep.slide > 0.05) fails.push(`hands slide ${rep.slide}`);
if (rep.floor < 3) fails.push('body too low');
if (clr.d < 0) fails.push(`strap through the body (${clr.id})`);
X14.finishChecks(ex, ID, rep);
F.fail(ID, fails);
