// Dumbbell RDL Death March: walking single-leg
// Romanian deadlifts with a dumbbell in each hand. From a split stance (right foot in front), hinge on the front leg as
// the back leg lifts and reaches back in line with the trunk; stand tall on the right leg, swing the left leg through and
// step forward onto it; hinge on the left leg as the right leg reaches back; stand, step through with the right. Two
// steps forward per loop (the loop restarts at the start mark, as the walking lunge). Bilateral (one clip).
// Hinge keys: the library's single-leg dumbbell RDL (src/exercises/single-leg-dumbbell-romanian-deadlift.json, balanced
// over the standing mid-foot at every key), with a dumbbell in each hand (its arms already hang symmetrically); the left
// stance keys are the mirror image (r/l channels swapped, spine and neck rotation and lateral flexion negated, root and
// IK targets mirrored in z) moved one step forward. The split-stance landing keys are new (both feet planted, the root
// height solved so both legs reach; the back foot on its ball, heel up).
const B = require('./families/b8-20');
const { L, H, D } = B;
const { V, R, rig, r1, clone } = L;
const b = B.base('single-leg-dumbbell-romanian-deadlift');

const m = B.meta({
  id: 'dumbbell-rdl-death-march', name: 'Dumbbell RDL Death March', url: '',
  aliases: ['Walking single-leg RDL', 'Dumbbell walking Romanian deadlift', 'Single-leg RDL walk'],
  bodyPart: 'Hips (glutes, hamstrings)', secondary: ['Core (balance)', 'Lower back'], equipment: ['Dumbbell (two)'], difficulty: 'Advanced',
  mechanics: 'Compound (single-leg hip hinge with walking steps)', plane: 'Sagittal', laterality: 'Bilateral, alternating', side: 'bilateral',
  muscles: { target: ['glute_max*', 'hamstrings*'], synergist: ['glute_med*', 'adductors*', 'spinal_extensors*'], stabilizer: ['core', 'obliques*', 'calves*', 'forearm_flexors*'], lengthened: ['hamstrings*'] },
  notes: { glute_max: 'Extends the standing hip out of each hinge (McAllister 2014).', hamstrings: 'Lengthen under load in the hinge and extend the hip (McAllister 2014).',
    glute_med: 'Keeps the pelvis level on one leg (Mo 2023 on single-leg loading).', core: 'Holds the trunk square through the hinge and the steps (clinical opinion).' },
  breathing: ['Breathe in on the way down, out as you stand.', 'About 1.5 s down, 1.3 s up, 1.2 s step'],
  rx: ['3', '6-8 steps each leg', '2-0-1-0', '2 times a week', 'Heavier dumbbells, or a longer pause at the bottom.'],
  phases: [['setup', 'Split stance', 0, 0.6, 'natural', 0.15, 'Stand with the right foot a step in front, a dumbbell in each hand.'],
    ['lowerR', 'Hinge on the right leg', 0.6, 2.3, 'inhale', 0.75, 'Hinge on the front leg; the back leg lifts and reaches back in line with the trunk.'],
    ['riseR', 'Stand and step', 2.3, 4.6, 'exhale', 0.6, 'Drive the hip forward to stand tall on the right leg, swing the left leg through and step forward.'],
    ['lowerL', 'Hinge on the left leg', 4.6, 6.3, 'inhale', 0.75, 'Hinge on the left leg as the right leg reaches back.'],
    ['riseL', 'Stand and step', 6.3, 8.6, 'exhale', 0.6, 'Stand tall on the left leg, swing the right leg through and step forward.'],
    ['reset', 'Split stance', 8.6, 9.0, 'natural', 0.15, 'Right foot in front again; keep walking.']],
  mistakes: [['Rounding the back', 'Keep the chest long; hinge only as far as the back stays flat.'], ['Opening the hip of the back leg', 'Keep the pelvis square, back toes pointing down.'], ['Rushing the steps', 'Stand tall and balanced before each step.'], ['Dumbbells drifting forward', 'Let them hang straight down by the standing shin.']],
  kin: [['Hip flexion', 'Standing hip to about 80-100 degrees in each hinge (McAllister 2014)', ['mcallister2014']], ['Free leg', 'In line with the trunk at the bottom (common coaching)', []], ['Step', 'About 60 cm per step (clinical opinion)', []], ['Tempo', 'About 1.5 s down, 1.3 s up, 1 s step (clinical opinion)', []]],
  sources: ['mcallister2014', 'mo2023'],
  safety: { cautions: ['Balance: walk along a wall or a rail the first times.', 'Clear the walking path.'], regressions: ['Single-leg RDL in place.', 'Back toes touching down between reps.'], progressions: ['Heavier dumbbells.', 'Pause at the bottom.'] },
  camera: 'side', cameraOver: { side: { yaw: 0, pitch: 6, label: 'Side' }, threeQuarter: { yaw: 50, pitch: 14, label: '3/4' } },
  guides: [], planted: ['leg_r', 'leg_l', 'ball_r', 'ball_l'], still: [], measure: 'hipFlexion',
});

const S = +(process.env.STEP ?? 60);
const swapRL = (k) => k.replace(/_r$/, '__L').replace(/_l$/, '_r').replace(/__L$/, '_l');
function mirror(p) {
  const q = { root: clone(p.root), ch: {} };
  for (const [j, v] of Object.entries(p.ch)) q.ch[swapRL(j)] = clone(v);
  for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) if (q.ch[j]) { q.ch[j].rot = r1(-(q.ch[j].rot || 0)); q.ch[j].latFlex = r1(-(q.ch[j].latFlex || 0)); }
  for (const j of ['neck_c7', 'head_c1']) if (q.ch[j]) q.ch[j].rot = r1(-(q.ch[j].rot || 0));
  q.root.pos = [q.root.pos[0], q.root.pos[1], r1(-q.root.pos[2])];
  if (q.root.rot.yaw) q.root.rot.yaw = -q.root.rot.yaw; if (q.root.rot.roll) q.root.rot.roll = -q.root.rot.roll;
  if (p.ik) { q.ik = {}; for (const [k, v] of Object.entries(p.ik)) q.ik[swapRL(k)] = { target: [v.target[0], v.target[1], r1(-v.target[2])], weight: v.weight }; }
  return q;
}
const shift = (p, dx) => { const q = clone(p); q.root.pos[0] = r1(q.root.pos[0] + dx); if (q.ik) for (const k in q.ik) q.ik[k].target[0] = r1(q.ik[k].target[0] + dx); return q; };
// split stance, right foot in front at x = 0, left at -S: root midway, height solved so both ankles reach their targets
function split() {
  const p = clone(b.poses.h0);
  // back foot on its ball, heel up (the lunge family's ball contact: ankle 7.8 cm forward of and 18.3 cm above the flat-foot spot)
  p.ik = { leg_r: { target: [0, L.ANKLE_H, 9], weight: 1 }, ball_r: { target: [0, L.ANKLE_H, 9], weight: 0 }, leg_l: { target: [r1(-S + 7.8), 18.3, -9], weight: 0 }, ball_l: { target: [r1(-S + 7.8), 18.3, -9], weight: 1 } };
  p.root.pos = [r1(-S / 2 + 4), 85, 0]; p.root.rot = { pitch: 0 };
  Object.assign(p.ch, { hip_r: { flex: 25, abd: 0, rot: -6 }, knee_r: { flex: 10 }, hip_l: { flex: -15, abd: 0, rot: -6 }, knee_l: { flex: 8 }, ankle_r: { dorsi: 0 }, ankle_l: { dorsi: 10 } });
  const reachErr = (q) => { const W = L.fk(q, b.contacts); return Math.max(V.len(V.sub(W.ankle_r.p, q.ik.leg_r.target)), V.len(V.sub(W.ankle_l.p, q.ik.ball_l.target))); };
  let lo = 70, hi = 92; for (let i = 0; i < 30; i++) { const mid = (lo + hi) / 2, q = clone(p); q.root.pos[1] = mid; if (reachErr(q) < 0.02) lo = mid; else hi = mid; }
  p.root.pos[1] = r1(lo - 1.5);
  return p;
}
const two = (p) => { const q = clone(p); for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) q.ch[`${j}_r`] = clone(q.ch[`${j}_l`]); return q; };
const poses = {};
const R0 = (k) => two(b.poses[k]);
poses.land0 = two(split());
for (const k of ['h2', 'h4', 'h6', 'h7', 'h5', 'h3', 'h1', 'h0']) poses[`R_${k}`] = R0(k);
// swing the free left leg through: hip and knee flex, root drifting forward over the right foot
const swing = (f) => { const p = R0('h0'); p.ch.hip_l = { flex: r1(12 + 30 * Math.sin(Math.PI * f) + 10 * f), abd: 0, rot: 0 }; p.ch.knee_l = { flex: r1(65 + 10 * Math.sin(Math.PI * f) - 50 * f) }; p.ch.ankle_l = { dorsi: r1(-25 + 25 * f) }; p.root.pos[0] = r1(p.root.pos[0] + 8 * f); p.root.pos[1] = r1(p.root.pos[1] - 0.6 * f); p.ik.leg_l = { target: [r1(-26 + (S + 26) * f), r1(23 - 12 * f), -9], weight: 0 }; p.ik.ball_l = clone(p.ik.leg_l); return p; };
// arms hang at the sides for the step (dumbbells beside the thighs, handles front to back) so the swinging thigh passes
// inside them
const side = (p, f = 1) => { for (const sd of ['r', 'l']) { const sh = p.ch[`shoulder_${sd}`]; p.ch[`shoulder_${sd}`] = { plane: r1(sh.plane + (12 - sh.plane) * f), elev: r1(sh.elev + (16 - sh.elev) * f), axial: r1(sh.axial * (1 - f)) }; p.ch[`wrist_${sd}`] = Object.assign({}, p.ch[`wrist_${sd}`], { pron: r1(p.ch[`wrist_${sd}`].pron + (88 - p.ch[`wrist_${sd}`].pron) * f) }); } return p; };
poses.R_sw1 = side(swing(0.45)); poses.R_sw2 = side(swing(0.85));
side(poses.land0);
// the standing foot's ball contact waits at its heel-up spot (weight 0) so the hand-over to the back-foot ball at the
// next landing only changes weights (no toe dip)
for (const k of Object.keys(poses)) if (/^R_/.test(k)) poses[k].ik.ball_r = { target: [7.8, 18.3, 9], weight: 0 };
// leg channels fitted so the free (IK weight 0) leg puts its ankle at a point, with the foot pitched toes-down by toeDn
function fitLeg(p, sd, pt, toeDn = 30) {
  const q = clone(p); for (const k of [`leg_${sd}`, `ball_${sd}`]) q.ik[k] = Object.assign({}, q.ik[k], { weight: 0 });
  const paths = [`ch.hip_${sd}.flex`, `ch.knee_${sd}.flex`, `ch.ankle_${sd}.dorsi`];
  const toeAng = (W) => Math.atan2(W[`ankle_${sd}`].p[1] - W[`toe_${sd}`].p[1], W[`toe_${sd}`].p[0] - W[`ankle_${sd}`].p[0]) / R.DEG;
  return L.solvePose(q, paths, [(W) => V.sub(W[`ankle_${sd}`].p, pt).map((v) => v * 3), (W) => [(toeAng(W) - toeDn) * 0.1], (W, x) => [Math.max(0, -x.ch[`knee_${sd}`].flex) * 3, Math.max(0, x.ch[`ankle_${sd}`].dorsi - 28) * 3, Math.max(0, -45 - x.ch[`ankle_${sd}`].dorsi) * 3]], { contacts: b.contacts }).pose;
}
// back foot leaving the floor: the left leg fitted (IK off) to a point just above and behind its ball spot
{ const W = L.fk(poses.land0, b.contacts); poses.R_off = fitLeg(poses.land0, 'l', V.add(W.ankle_l.p, [-5, 7, 0]), 50); poses.land0 = (() => { const q = fitLeg(poses.land0, 'l', W.ankle_l.p, 45); q.ik = clone(poses.land0.ik); return q; })(); }
poses.land1 = shift(mirror(poses.land0), S); poses.L_off = shift(mirror(poses.R_off), S);
for (const k of ['h2', 'h4', 'h6', 'h7', 'h5', 'h3', 'h1', 'h0']) poses[`L_${k}`] = shift(mirror(poses[`R_${k}`]), S);
poses.L_sw1 = shift(mirror(poses.R_sw1), S); poses.L_sw2 = shift(mirror(poses.R_sw2), S);
poses.land2 = shift(poses.land0, 2 * S);
const seq = [[0, 'land0'], [0.6, 'land0'], [0.8, 'R_off'], [1.05, 'R_h2'], [1.4, 'R_h4'], [1.8, 'R_h6'], [2.1, 'R_h7'], [2.3, 'R_h7'], [2.65, 'R_h5'], [2.95, 'R_h3'], [3.3, 'R_h1'], [3.6, 'R_h0'], [3.95, 'R_sw1'], [4.3, 'R_sw2'], [4.6, 'land1'],
  [4.8, 'L_off'], [5.05, 'L_h2'], [5.4, 'L_h4'], [5.8, 'L_h6'], [6.1, 'L_h7'], [6.3, 'L_h7'], [6.65, 'L_h5'], [6.95, 'L_h3'], [7.3, 'L_h1'], [7.6, 'L_h0'], [7.95, 'L_sw1'], [8.3, 'L_sw2'], [8.6, 'land2'], [9.0, 'land2']];
const props = [...clone(b.props), { id: 'dbR', kind: 'dumbbell', size: [30, 12, 12], attach: { joint: 'wrist_r', grip: 'handle' } }];
const ex = H.assemble(m, { contacts: clone(b.contacts), poses, keyframes: seq.map(([t, pose]) => ({ t, pose })), props });
const body = [B.dbBody(ex, 'r'), B.dbBody(ex, 'l')].sort((x, y) => x.d - y.d)[0];
const tl = R.buildTimeline(ex); let dbFloor = 1e9; for (let i = 0; i <= 400; i++) { const W = R.evalPose(rig, tl.pose((i / 400) * ex.timeline.duration), ex.contacts); dbFloor = Math.min(dbFloor, D.dumbbellMinY(W, 'r'), D.dumbbellMinY(W, 'l')); }
H.kin(ex, {
  'Hip flexion': [`≈${Math.round(b.poses.h0.ch.hip_r.flex)}° standing`, `≈${Math.round(b.poses.h7.ch.hip_r.flex)}° at the bottom of each hinge`],
  'Free leg': ['Back foot lifts from the split stance', 'In line with the trunk at the bottom, then swings through to step'],
  Step: [`${S} cm`, `Two steps (${2 * S} cm) per loop`],
  Tempo: ['0.6 s split stance', '1.5 s down, 0.2 s bottom, 1.3 s up, 1 s step, each leg'],
});
H.finish(ex, m, { pad: 4, extra: { body, dbFloor: r1(dbFloor), land: poses.land0.root.pos }, fails: [body.d < -0.5 ? `dumbbell into the body ${JSON.stringify(body)}` : null, dbFloor < 0 ? 'dumbbell floor' : null].filter(Boolean) });
